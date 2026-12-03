/** Ô "Đồng bộ Supabase" ở trang Thống kê và dòng trạng thái trên đầu trang. */
(function (Minna) {
  'use strict';

  const { byId } = Minna.core.utils;
  const { cloud } = Minna.core;
  const { State } = cloud;

  let editing = false;

  function render(status = cloud.status) {
    const configured = !!cloud.getConfig().url;
    const signedIn = !!cloud.user;
    byId('cl-status').textContent = status.message;
    byId('sync-badge').textContent = {
      [State.OFF]: 'Đang lưu trên máy này',
      [State.SIGNED_OUT]: 'Supabase: chưa đăng nhập',
      [State.SYNCING]: 'Supabase: đang đồng bộ…',
      [State.SYNCED]: 'Supabase: đã đồng bộ',
      [State.ERROR]: 'Supabase: lỗi đồng bộ',
    }[status.state];
    byId('sync-badge').className = 'badge badge-sm hidden sm:inline-flex lg:hidden 2xl:inline-flex sync ' + ({
      [State.SYNCED]: 'badge-success', [State.ERROR]: 'badge-error', [State.SYNCING]: 'badge-info',
    }[status.state] || 'badge-ghost');
    byId('cl-alert').className = 'alert alert-soft ' + ({
      [State.SYNCED]: 'alert-success', [State.ERROR]: 'alert-error', [State.SYNCING]: 'alert-info', [State.SIGNED_OUT]: 'alert-warning',
    }[status.state] || '');

    byId('cl-config').hidden = configured && !editing;
    byId('cl-auth').hidden = !configured || editing || signedIn;
    byId('cl-account').hidden = !signedIn || editing;
  }

  const message = (text) => { byId('cl-msg').textContent = text; };

  /** Chạy một thao tác bất đồng bộ, khóa nút trong lúc chờ và báo lỗi nếu có. */
  async function run(button, task) {
    button.disabled = true;
    message('');
    try {
      await task();
    } catch (err) {
      message(err.message || String(err));
    } finally {
      button.disabled = false;
      render();
    }
  }

  function init() {
    const cfg = cloud.getConfig();
    byId('cl-url').value = cfg.url || '';
    byId('cl-key').value = cfg.anonKey || '';

    byId('cl-config').addEventListener('submit', (e) => {
      e.preventDefault();
      run(e.submitter || byId('cl-config').querySelector('button'), async () => {
        editing = false;
        await cloud.saveConfig(byId('cl-url').value, byId('cl-key').value);
        message('Đã lưu cấu hình.');
      });
    });

    byId('cl-auth').addEventListener('submit', (e) => {
      e.preventDefault();
      run(e.submitter || byId('cl-auth').querySelector('button'), async () => {
        await cloud.signIn(byId('cl-email').value.trim(), byId('cl-pass').value);
        byId('cl-pass').value = '';
      });
    });

    byId('cl-signup').addEventListener('click', (e) => {
      const form = byId('cl-auth');
      if (!form.reportValidity()) return;
      run(e.currentTarget, async () => {
        const needsConfirm = await cloud.signUp(byId('cl-email').value.trim(), byId('cl-pass').value);
        if (!needsConfirm) byId('cl-pass').value = '';
      });
    });

    byId('cl-sync').addEventListener('click', (e) => run(e.currentTarget, () => cloud.sync()));
    byId('cl-signout').addEventListener('click', (e) => run(e.currentTarget, () => cloud.signOut()));
    byId('cl-edit').addEventListener('click', () => { editing = true; render(); });

    cloud.onStatus((status) => {
      render(status);
      // Dữ liệu vừa tải về có thể làm thay đổi các con số trên trang đang mở.
      if (status.state === State.SYNCED && Minna.router.current !== 'session') Minna.views[Minna.router.current].render(Minna.router.param);
    });
    render();
  }

  Minna.ui.cloudPanel = { init, render };
})(window.Minna);
