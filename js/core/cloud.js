/**
 * Đồng bộ tiến độ với Supabase.
 *
 * - Cấu hình (URL + anon key) lưu trong localStorage, nhập ở trang Thống kê.
 * - Đăng nhập bằng email + mật khẩu (Supabase Auth). Bảng: public.study_progress,
 *   mỗi tài khoản một dòng, bảo vệ bằng Row Level Security (xem supabase/schema.sql).
 * - Mỗi lần đồng bộ: tải bản trên máy chủ → gộp với bản trên máy → ghi lại cả hai.
 *   Nhờ gộp theo từng từ (lấy bản mới hơn) nên học trên nhiều máy không ghi đè nhau.
 */
(function (Minna) {
  'use strict';

  const { storage, lang } = Minna.core;
  const progress = Minna.core.progress;

  const CONFIG_KEY = 'mnn-cloud';
  const AUTH_STORAGE_KEY = 'mnn-sb-auth';
  const TABLE = 'study_progress';
  const PUSH_DELAY_MS = 2000;

  /** Trạng thái hiển thị cho giao diện. */
  const State = Object.freeze({
    OFF: 'off',           // chưa cấu hình
    SIGNED_OUT: 'signedOut',
    SYNCING: 'syncing',
    SYNCED: 'synced',
    ERROR: 'error',
  });

  let client = null;
  let user = null;
  let status = { state: State.OFF, message: 'Chưa kết nối Supabase. Tiến độ chỉ lưu trên máy này.' };
  let pushTimer = null;
  let busy = false;
  let pending = false;
  let applyingRemote = false;
  const listeners = new Set();

  function setStatus(state, message) {
    status = { state, message, at: new Date() };
    listeners.forEach((fn) => fn(status));
  }

  /** Cấu hình người dùng tự nhập (nếu có) được ưu tiên hơn cấu hình mặc định trong js/config.js. */
  function getConfig() {
    const saved = storage.read(CONFIG_KEY, null);
    if (saved && saved.url && saved.anonKey) return saved;
    const preset = (window.MINNA_CONFIG && window.MINNA_CONFIG.supabase) || {};
    return { url: preset.url || '', anonKey: preset.anonKey || '' };
  }

  /** Chấp nhận cả URL dán kèm đuôi /rest/v1/ hay dấu / thừa. */
  function normalizeUrl(url) {
    return url.trim().replace(/\/(rest|auth)\/v1\/?$/, '').replace(/\/+$/, '');
  }

  function isAvailable() {
    return typeof window.supabase !== 'undefined' && typeof window.supabase.createClient === 'function';
  }

  /** Tạo client từ cấu hình đã lưu. Trả về false nếu thiếu cấu hình. */
  function connect() {
    const { url, anonKey } = getConfig();
    client = null;
    user = null;
    if (!url || !anonKey) {
      setStatus(State.OFF, 'Chưa kết nối Supabase. Tiến độ chỉ lưu trên máy này.');
      return false;
    }
    if (!isAvailable()) {
      setStatus(State.ERROR, 'Không tải được thư viện Supabase.');
      return false;
    }
    client = window.supabase.createClient(url, anonKey, {
      auth: { persistSession: true, autoRefreshToken: true, storageKey: AUTH_STORAGE_KEY },
    });
    return true;
  }

  async function saveConfig(url, anonKey) {
    storage.write(CONFIG_KEY, { url: normalizeUrl(url), anonKey: anonKey.trim() });
    if (connect()) await restoreSession();
  }

  function describeError(err) {
    const msg = (err && (err.message || err.error_description)) || String(err);
    if (/Invalid login credentials/i.test(msg)) return 'Sai email hoặc mật khẩu.';
    if (/Email not confirmed/i.test(msg)) return 'Email chưa được xác nhận. Hãy mở thư xác nhận từ Supabase rồi đăng nhập lại.';
    if (/User already registered/i.test(msg)) return 'Email này đã có tài khoản. Hãy bấm Đăng nhập.';
    if (/relation .* does not exist|Could not find the table/i.test(msg)) return 'Chưa có bảng study_progress. Hãy chạy file supabase/schema.sql trong SQL Editor.';
    if (/Failed to fetch|NetworkError/i.test(msg)) return 'Không kết nối được máy chủ. Kiểm tra mạng hoặc URL của project.';
    if (/Invalid API key/i.test(msg)) return 'Anon key không đúng.';
    if (/rate limit/i.test(msg)) return 'Supabase đã gửi quá nhiều email xác nhận trong giờ này. Hãy tạo tài khoản trong Supabase (Authentication → Users → Add user, tick Auto Confirm User) rồi bấm Đăng nhập, hoặc tắt Confirm email trong Authentication → Sign In / Providers.';
    return msg;
  }

  /* ---------- tài khoản ---------- */

  async function restoreSession() {
    if (!client) return;
    const { data } = await client.auth.getSession();
    user = data.session ? data.session.user : null;
    if (user) await sync();
    else setStatus(State.SIGNED_OUT, 'Đã kết nối Supabase. Hãy đăng nhập để đồng bộ.');
  }

  async function signIn(email, password) {
    if (!client) throw new Error('Chưa lưu cấu hình Supabase.');
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error) throw new Error(describeError(error));
    user = data.user;
    await sync();
  }

  /** Tạo tài khoản. Trả về true nếu cần xác nhận email trước khi đăng nhập. */
  async function signUp(email, password) {
    if (!client) throw new Error('Chưa lưu cấu hình Supabase.');
    const { data, error } = await client.auth.signUp({ email, password });
    if (error) throw new Error(describeError(error));
    if (data.session) {
      user = data.user;
      await sync();
      return false;
    }
    setStatus(State.SIGNED_OUT, 'Đã tạo tài khoản. Hãy mở email xác nhận rồi bấm Đăng nhập.');
    return true;
  }

  async function signOut() {
    clearTimeout(pushTimer);
    if (client) await client.auth.signOut();
    user = null;
    setStatus(State.SIGNED_OUT, 'Đã đăng xuất. Tiến độ vẫn được giữ trên máy này.');
  }

  /* ---------- đồng bộ ---------- */

  async function fetchRemote() {
    const { data, error } = await client.from(TABLE).select('data, updated_at').eq('user_id', user.id).maybeSingle();
    if (error) throw error;
    return data ? data.data : null;
  }

  async function writeRemote(payload) {
    const { error } = await client.from(TABLE).upsert({ user_id: user.id, data: payload, updated_at: new Date().toISOString() });
    if (error) throw error;
  }

  function hasValidProgress(obj) {
    return !!obj && (typeof obj.cards === 'object' || typeof obj.w === 'object');
  }

  /** Gộp dữ liệu tải từ máy chủ vào cả hai ngôn ngữ, chịu được payload cũ chưa có trường `zh`. */
  function applyRemotePayload(remote) {
    if (!remote || typeof remote !== 'object') return;
    const code = lang ? lang.getCode() : 'ja';
    const remoteZh = remote.zh && typeof remote.zh === 'object' ? remote.zh : null;
    const { zh: _omit, ...remoteJa } = remote;

    if (code === 'zh') {
      if (hasValidProgress(remoteZh)) progress.mergeState(remoteZh);
      if (hasValidProgress(remoteJa)) {
        const jaKey = lang.PACKAGES.ja.storageKey;
        const localJa = progress.migrate(storage.read(jaKey, null));
        storage.write(jaKey, progress.merge(localJa, progress.migrate(remoteJa)));
      }
      return;
    }

    if (hasValidProgress(remoteJa)) progress.mergeState(remoteJa);
    if (hasValidProgress(remoteZh) && lang) {
      const zhKey = lang.PACKAGES.zh.storageKey;
      const localZh = storage.read(zhKey, null) || progress.emptyState();
      storage.write(zhKey, progress.merge(localZh, progress.migrate(remoteZh)));
    }
  }

  /** Đóng gói dữ liệu cả tiếng Nhật và tiếng Trung (nếu có) để đẩy lên máy chủ. */
  function buildRemotePayload() {
    const code = lang ? lang.getCode() : 'ja';
    const jaState = code === 'ja'
      ? progress.snapshot()
      : (storage.read(lang.PACKAGES.ja.storageKey, null) || progress.emptyState());
    const zhState = code === 'zh'
      ? progress.snapshot()
      : (lang ? storage.read(lang.PACKAGES.zh.storageKey, null) : null);
    return zhState ? { ...jaState, zh: zhState } : jaState;
  }

  /**
   * Đồng bộ hai chiều. Với replace=true thì ghi đè bản trên máy chủ bằng bản trên máy
   * (dùng khi người học chủ động xoá toàn bộ tiến độ).
   */
  async function sync({ replace = false } = {}) {
    if (!client || !user) return;
    clearTimeout(pushTimer);
    if (busy) {
      pending = true;
      return;
    }
    busy = true;
    setStatus(State.SYNCING, 'Đang đồng bộ…');
    try {
      if (!replace) {
        const remote = await fetchRemote();
        if (remote) {
          applyingRemote = true;
          try { applyRemotePayload(remote); } finally { applyingRemote = false; }
        }
      }
      await writeRemote(buildRemotePayload());
      const time = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
      setStatus(State.SYNCED, `Đã đồng bộ với Supabase lúc ${time} (${user.email}).`);
    } catch (err) {
      setStatus(State.ERROR, 'Chưa đồng bộ được: ' + describeError(err) + ' Tiến độ vẫn được lưu trên máy này.');
    } finally {
      busy = false;
    }
    if (pending) {
      pending = false;
      sync();
    }
  }

  /** Mỗi khi tiến độ thay đổi trên máy, hẹn đẩy lên sau vài giây. */
  function schedulePush() {
    if (applyingRemote || !client || !user) return;
    clearTimeout(pushTimer);
    pushTimer = setTimeout(() => sync(), PUSH_DELAY_MS);
  }

  function init() {
    progress.onChange(schedulePush);
    // Quay lại tab sau khi học ở máy khác: tải bản mới nhất về.
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && user) sync();
    });
    if (connect()) restoreSession().catch((err) => setStatus(State.ERROR, describeError(err)));
  }

  Minna.core.cloud = {
    State, init, getConfig, saveConfig, signIn, signUp, signOut, sync,
    applyRemotePayload, buildRemotePayload,
    get status() { return status; },
    get user() { return user; },
    onStatus: (fn) => listeners.add(fn),
  };
})(window.Minna);
