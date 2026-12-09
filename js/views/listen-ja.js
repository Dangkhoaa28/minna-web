/** Trang Nghe hội thoại tiếng Nhật (N5–N2, 3 bước: Nghe hiểu -> Nghe và đọc -> Nghe điền từ). */
(function (Minna) {
  'use strict';

  const { shuffle, escapeHtml: esc, rubyMarked, kanaOf } = Minna.core.utils;
  const { progress, learnflow } = Minna.core;
  const { dialogAudioUrl } = Minna.ui.components || {};

  const DIALOGS = window.JA_DIALOGS || {};
  const LESSON_IDS = Object.keys(DIALOGS).map(Number).sort((a, b) => a - b);
  const hasTts = typeof window.speechSynthesis !== 'undefined';

  let hostEl = null;
  let playToken = 0;
  let activeUtts = [];
  let cachedVoices = [];
  let audioEl = null;
  let pendingResolve = null;

  function getAudio() {
    if (!audioEl && typeof Audio !== 'undefined') {
      audioEl = new Audio();
      audioEl.preload = 'auto';
    }
    return audioEl;
  }

  function clearAudioHandlers(a) {
    if (!a) return;
    a.onended = null;
    a.onerror = null;
  }

  const state = {
    level: null,
    lesson: null,
    step: 1,
    playing: false,
    lineIdx: -1,
    s1: { plays: 0, answers: [null, null], shuffledQ: null },
    s3: { i: 0, picked: null, checked: false, results: [], shuffledOpts: null },
  };

  function levelOf(lesson) {
    const n = Number(lesson || 1);
    if (n <= 25) return 5;
    if (n <= 50) return 4;
    if (n < 200) return 3;
    return 2;
  }

  const lessonsOfLevel = (lv) => LESSON_IDS.filter((id) => levelOf(id) === lv);

  function lessonLabel(id) {
    const n = Number(id);
    if (n <= 50) return `Bài ${n}`;
    if (n < 200) return `N3-${n - 100}`;
    return `N2-${n - 200}`;
  }

  function loadVoices() {
    if (!hasTts || !window.speechSynthesis.getVoices) return [];
    const all = window.speechSynthesis.getVoices() || [];
    cachedVoices = all
      .filter((v) => /^ja/i.test(v.lang))
      .sort((a, b) => (b.lang === 'ja-JP' ? 1 : 0) - (a.lang === 'ja-JP' ? 1 : 0));
    return cachedVoices;
  }

  if (hasTts && window.speechSynthesis.addEventListener) {
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
  }

  function voicesJa() {
    return cachedVoices.length ? cachedVoices : loadVoices();
  }

  function stop() {
    playToken += 1;
    state.playing = false;
    state.lineIdx = -1;
    activeUtts = [];
    if (audioEl) {
      clearAudioHandlers(audioEl);
      try { audioEl.pause(); audioEl.currentTime = 0; } catch {}
    }
    if (pendingResolve) {
      const r = pendingResolve;
      pendingResolve = null;
      r(false);
    }
    if (hasTts && window.speechSynthesis.cancel) window.speechSynthesis.cancel();
    if (hostEl) {
      hostEl.querySelectorAll('.lzh-line.is-playing').forEach((el) => el.classList.remove('is-playing'));
      const status = hostEl.querySelector('#lja-play-status');
      if (status) status.textContent = '';
    }
  }

  if (window.addEventListener) {
    window.addEventListener('hashchange', () => {
      if (!location.hash.startsWith('#grammar/listen') && !location.hash.startsWith('#listen')) stop();
    });
  }

  function sayTts(markedOrText, role, opts = {}) {
    if (!hasTts) return Promise.resolve();
    const myToken = playToken;
    const text = kanaOf ? kanaOf(markedOrText) : String(markedOrText || '');
    if (!text) return Promise.resolve();
    const vs = voicesJa();
    const voice = role === 'B' ? (vs[1] || vs[0] || null) : (vs[0] || null);
    const utt = new SpeechSynthesisUtterance(text);
    utt.lang = (voice && voice.lang) || 'ja-JP';
    if (voice) utt.voice = voice;
    utt.rate = opts.slow ? 0.65 : 0.92;
    utt.pitch = (role === 'B' && !vs[1]) ? 1.25 : (role === 'A' ? 0.95 : 1.0);
    activeUtts.push(utt);
    return new Promise((resolve) => {
      const done = () => {
        activeUtts = activeUtts.filter((u) => u !== utt);
        resolve(myToken === playToken);
      };
      utt.onend = done;
      utt.onerror = done;
      window.speechSynthesis.speak(utt);
    });
  }

  function playMp3(url, opts, fallbackFn) {
    const a = getAudio();
    if (!a) return fallbackFn();
    const myToken = playToken;
    if (pendingResolve) {
      const r = pendingResolve;
      pendingResolve = null;
      r(false);
    }
    clearAudioHandlers(a);
    try { a.pause(); a.currentTime = 0; } catch {}
    a.src = url;
    a.playbackRate = opts.slow ? 0.75 : 1;
    if ('preservesPitch' in a) a.preservesPitch = true;
    return new Promise((resolve) => {
      pendingResolve = resolve;
      const finish = (ok) => {
        if (pendingResolve === resolve) pendingResolve = null;
        clearAudioHandlers(a);
        resolve(ok);
      };
      a.onended = () => finish(myToken === playToken);
      a.onerror = () => {
        clearAudioHandlers(a);
        if (myToken !== playToken) { finish(false); return; }
        if (pendingResolve === resolve) pendingResolve = null;
        fallbackFn().then(resolve);
      };
      const p = a.play();
      if (p && p.catch) {
        p.catch(() => {
          clearAudioHandlers(a);
          if (myToken !== playToken) { finish(false); return; }
          if (pendingResolve === resolve) pendingResolve = null;
          fallbackFn().then(resolve);
        });
      }
    });
  }

  function sayLine(markedOrText, role, opts = {}) {
    const url = (opts.lineIdx != null && dialogAudioUrl)
      ? dialogAudioUrl('ja', state.lesson, opts.lineIdx)
      : null;
    if (url) return playMp3(url, opts, () => sayTts(markedOrText, role, opts));
    return sayTts(markedOrText, role, opts);
  }

  function sleep(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }

  async function playAll(d, opts = {}) {
    stop();
    const myToken = playToken;
    state.playing = true;
    renderCurrent();
    for (let i = 0; i < d.lines.length; i++) {
      if (myToken !== playToken) return false;
      state.lineIdx = i;
      updatePlayingLine(i, d.lines.length);
      const line = d.lines[i];
      const ok = await sayLine(line[2] || line[1], line[0], { ...opts, lineIdx: i });
      if (!ok || myToken !== playToken) return false;
      if (i < d.lines.length - 1) {
        await sleep(350);
        if (myToken !== playToken) return false;
      }
    }
    state.playing = false;
    state.lineIdx = -1;
    if (opts.onFinish) opts.onFinish();
    renderCurrent();
    return true;
  }

  function updatePlayingLine(idx, total) {
    if (!hostEl) return;
    const status = hostEl.querySelector('#lja-play-status');
    if (status) status.textContent = idx >= 0 ? `Câu ${idx + 1} / ${total}` : '';
    hostEl.querySelectorAll('.lzh-line[data-lja-line]').forEach((el) => {
      const on = Number(el.dataset.ljaLine) === idx;
      el.classList.toggle('is-playing', on);
      if (on && el.scrollIntoView) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
  }

  function defaultLesson() {
    const cfgL = progress.config.jaListenLesson;
    if (cfgL && DIALOGS[cfgL]) return cfgL;
    const cur = learnflow && learnflow.currentLesson ? learnflow.currentLesson() : 1;
    if (cur && DIALOGS[cur]) return cur;
    const lv = progress.config.jaListenLevel;
    if (lv && lessonsOfLevel(lv).length) return lessonsOfLevel(lv)[0];
    return LESSON_IDS[0] || 1;
  }

  function selectLesson(id) {
    if (!DIALOGS[id]) return;
    stop();
    state.lesson = id;
    state.level = levelOf(id);
    state.step = 1;
    state.s1 = { plays: 0, answers: [null, null], shuffledQ: null };
    state.s3 = { i: 0, picked: null, checked: false, results: [], shuffledOpts: null };
    progress.updateConfig({ jaListenLesson: id, jaListenLevel: state.level }, { sync: false });
    renderCurrent();
  }

  function selectLevel(lv) {
    const list = lessonsOfLevel(lv);
    if (!list.length) return;
    stop();
    state.level = lv;
    progress.updateConfig({ jaListenLevel: lv }, { sync: false });
    if (!state.lesson || levelOf(state.lesson) !== lv) {
      selectLesson(list[0]);
      return;
    }
    renderCurrent();
  }

  function isStepDone(lessonId, stepNum) {
    return progress.listenResult(`jad:${lessonId}:${stepNum}`) !== null;
  }

  function isLessonDone(lessonId) {
    return isStepDone(lessonId, 1) && isStepDone(lessonId, 2) && isStepDone(lessonId, 3);
  }

  function prepareS1(d) {
    if (!state.s1.shuffledQ) {
      state.s1.shuffledQ = d.q.map(([qText, opts]) => ({
        q: qText,
        correct: opts[0],
        opts: shuffle(opts.slice()),
      }));
    }
    return state.s1.shuffledQ;
  }

  function prepareS3Opts(d, idx) {
    if (!state.s3.shuffledOpts || state.s3.shuffledOpts.idx !== idx) {
      const [, ans, dist] = d.fill[idx];
      state.s3.shuffledOpts = { idx, ans, opts: shuffle([ans, ...dist]) };
    }
    return state.s3.shuffledOpts;
  }

  function roleLabel(r, key) {
    const pair = r && r[key];
    if (!pair) return key;
    return pair[0] ? `${pair[1]} (${pair[0]})` : pair[1];
  }

  function voiceHintHtml() {
    if (!hasTts) return '';
    if (voicesJa().length > 0) return '';
    return '<p class="text-xs opacity-65">Mẹo: nếu máy chưa có giọng tiếng Nhật (ja-JP), bạn có thể cài thêm Japanese voice trong cài đặt hệ thống hoặc dùng Edge.</p>';
  }

  function sideHtml(curId) {
    const lv = state.level || levelOf(curId);
    const list = lessonsOfLevel(lv);
    const lvCounts = [5, 4, 3, 2].map((n) => [n, lessonsOfLevel(n).length]).filter(([, cnt]) => cnt > 0);
    return `<aside class="lzh-side" id="lja-side">
      <div class="flex flex-wrap gap-1.5 mb-2.5" role="tablist" aria-label="Chọn cấp độ JLPT">
        ${lvCounts.map(([n, cnt]) => `<button type="button" role="tab" class="gz-lv !min-h-9 !px-3 !py-1.5 !text-xs ${n === lv ? 'is-on' : ''}" data-lja-level="${n}" aria-selected="${n === lv}">N${n} · ${cnt} bài</button>`).join('')}
      </div>
      <div class="gz-side-hd">HỘI THOẠI N${lv}</div>
      <div class="lzh-lessons">
        ${list.map((id) => {
          const d = DIALOGS[id];
          const active = id === curId;
          const done = isLessonDone(id);
          return `<button type="button" class="lzh-lesson ${active ? 'is-on' : ''}" data-lja-lesson="${id}">
            <span class="flex items-center justify-between gap-2 w-full">
              <span class="font-semibold text-sm truncate">${lessonLabel(id)} · ${esc(d.t)}</span>
              ${done ? '<span class="badge badge-success badge-xs">✓</span>' : `<span class="text-xs opacity-60 shrink-0">${d.lines.length} câu</span>`}
            </span>
          </button>`;
        }).join('')}
      </div>
    </aside>`;
  }

  function headHtml(d) {
    const steps = [
      [1, 'Nghe hiểu', 'nghe cả đoạn, trả lời 2 câu'],
      [2, 'Nghe và đọc', 'lời thoại, bấm câu để nghe'],
      [3, 'Nghe điền từ', 'nghe câu, chọn từ còn thiếu'],
    ];
    return `<div class="mb-4">
      <div class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h2 class="text-2xl font-bold">${lessonLabel(state.lesson)} · ${esc(d.t)}</h2>
        <span class="text-sm opacity-75">Hội thoại giữa ${esc(roleLabel(d.r, 'A'))} và ${esc(roleLabel(d.r, 'B'))}</span>
      </div>
      <p class="text-sm opacity-75 mt-1">${esc(d.s)}</p>
      <div class="lzh-steps mt-3">
        ${steps.map(([n, title, sub]) => {
          const done = isStepDone(state.lesson, n);
          const on = state.step === n;
          return `<button type="button" class="lzh-step ${on ? 'is-on' : ''} ${done ? 'is-done' : ''}" data-lja-step="${n}">
            <div class="font-bold text-sm">${n}. ${title} ${done ? '✓' : ''}</div>
            <div class="text-xs opacity-70">${sub}</div>
          </button>`;
        }).join('')}
      </div>
    </div>`;
  }

  function step1Html(d) {
    const qs = prepareS1(d);
    const allAnswered = state.s1.answers.every((a) => a !== null);
    const okCount = qs.filter((q, idx) => state.s1.answers[idx] === q.correct).length;
    return `<div class="space-y-4">
      <div class="lzh-player">
        ${hasTts ? `
          <button type="button" class="btn btn-primary min-h-11 gap-2" id="lja-s1-play">
            ${state.playing ? '⏹ Dừng' : '▶ Nghe cả đoạn'}
          </button>
          <button type="button" class="btn btn-outline min-h-11" id="lja-s1-slow">🐢 Chậm</button>
          <span class="text-sm font-semibold text-primary" id="lja-play-status">${state.playing && state.lineIdx >= 0 ? `Câu ${state.lineIdx + 1} / ${d.lines.length}` : ''}</span>
        ` : '<p class="text-sm text-warning font-semibold">Trình duyệt này không đọc được câu.</p>'}
        <span class="text-xs opacity-70 ml-auto">Đã nghe ${state.s1.plays}/3</span>
      </div>
      <p class="text-sm opacity-70">Chưa hiện lời thoại. Nghe tối đa 3 lần rồi mới xem lời thoại.</p>
      ${voiceHintHtml()}

      <div class="space-y-4">
        ${qs.map((q, qi) => {
          const picked = state.s1.answers[qi];
          return `<div class="lzh-qbox">
            <div class="font-semibold mb-2">Câu ${qi + 1}. ${esc(q.q)}</div>
            <div class="space-y-2">
              ${q.opts.map((opt, oi) => {
                let cls = '';
                if (picked !== null) {
                  if (opt === q.correct) cls = 'is-ok';
                  else if (opt === picked) cls = 'is-bad';
                }
                return `<button type="button" class="lzh-opt ${cls}" data-lja-q="${qi}" data-lja-opt="${oi}" ${picked !== null ? 'disabled' : ''}>
                  <span class="badge badge-sm badge-ghost">${oi + 1}</span>
                  <span>${esc(opt)}</span>
                </button>`;
              }).join('')}
            </div>
          </div>`;
        }).join('')}
      </div>

      ${allAnswered ? `<div class="flex flex-wrap items-center justify-between gap-3 p-3 rounded-box bg-base-200 border border-base-300">
        <span class="font-bold text-base">Đúng ${okCount}/2</span>
        <button type="button" class="btn btn-primary min-h-11" data-lja-step="2">Sang bước 2 →</button>
      </div>` : ''}
    </div>`;
  }

  function step2Html(d) {
    const hideFuri = progress.config.jaListenHideFuri === true;
    const hideVi = progress.config.jaListenHideVi === true;
    const done = isStepDone(state.lesson, 2);

    return `<div class="space-y-4 ${hideFuri ? 'furi-off' : ''}">
      <div class="flex flex-wrap items-center gap-2">
        ${hasTts ? `
          <button type="button" class="btn btn-primary btn-sm min-h-10" id="lja-s2-play">${state.playing ? '⏹ Dừng' : '▶ Nghe cả bài'}</button>
          <button type="button" class="btn btn-outline btn-sm min-h-10" id="lja-s2-slow">🐢 Chậm</button>
          <span class="text-sm font-semibold text-primary" id="lja-play-status">${state.playing && state.lineIdx >= 0 ? `Câu ${state.lineIdx + 1} / ${d.lines.length}` : ''}</span>
        ` : '<span class="text-sm text-warning font-semibold">Trình duyệt này không đọc được câu.</span>'}
        <div class="flex flex-wrap items-center gap-3 ml-auto">
          <label class="flex items-center gap-1.5 text-sm cursor-pointer"><input type="checkbox" class="toggle toggle-xs toggle-primary" id="lja-hide-furi" ${hideFuri ? 'checked' : ''}> Ẩn furigana</label>
          <label class="flex items-center gap-1.5 text-sm cursor-pointer"><input type="checkbox" class="toggle toggle-xs toggle-primary" id="lja-hide-vi" ${hideVi ? 'checked' : ''}> Ẩn nghĩa</label>
        </div>
      </div>

      <p class="text-xs opacity-65">Bấm vào từng câu để nghe lại câu đó.</p>

      <div class="space-y-2.5">
        ${d.lines.map(([role, jp, marked, vi], idx) => `
          <div class="lzh-line cursor-pointer ${state.lineIdx === idx ? 'is-playing' : ''}" data-lja-line="${idx}">
            <span class="lzh-role ${role === 'B' ? 'is-b' : 'is-a'}">${role}</span>
            <div class="flex-1 min-w-0">
              <div class="jp text-xl leading-relaxed furi">${rubyMarked ? rubyMarked(marked || jp) : esc(jp)}</div>
              ${!hideVi ? `<div class="text-sm opacity-75 mt-0.5">${esc(vi)}</div>` : ''}
            </div>
            ${hasTts ? `<button type="button" class="btn btn-circle btn-sm btn-ghost shrink-0" data-lja-line="${idx}" aria-label="Nghe câu">▶</button>` : ''}
          </div>`).join('')}
      </div>

      <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-base-300">
        <button type="button" class="btn btn-outline min-h-11" id="lja-s2-done">${done ? '✓ Đã xong bước 2' : 'Xong bước này ✓'}</button>
        <button type="button" class="btn btn-primary min-h-11" data-lja-step="3">Sang bước 3 →</button>
      </div>
    </div>`;
  }

  function step3Html(d) {
    const idx = state.s3.i;
    const finished = idx >= d.lines.length;

    const transcriptHtml = `<div class="space-y-2">
      ${d.lines.map(([role, jp, marked, vi], li) => {
        const res = state.s3.results[li];
        const isDoneLine = li < idx || (li === idx && state.s3.checked);
        const isCur = li === idx && !finished;
        return `<div class="lzh-mini-line ${isCur ? 'is-cur' : ''}">
          <span class="lzh-role ${role === 'B' ? 'is-b' : 'is-a'}">${role}</span>
          <div class="flex-1 min-w-0">
            ${isDoneLine
              ? `<div class="jp text-base font-medium furi">${rubyMarked ? rubyMarked(marked || jp) : esc(jp)}</div><div class="text-xs opacity-65">${esc(vi)}</div>`
              : isCur
                ? `<div class="font-semibold text-sm">Câu ${li + 1} · đang làm</div><div class="text-xs opacity-65">Lời thoại hiện sau khi bạn trả lời</div>`
                : '<div class="text-sm opacity-50">Câu chưa làm</div>'}
          </div>
          ${res === true ? '<span class="text-success font-bold">✓</span>' : res === false ? '<span class="text-error font-bold">✗</span>' : ''}
        </div>`;
      }).join('')}
    </div>`;

    if (finished) {
      const okCount = state.s3.results.filter(Boolean).length;
      const nextId = lessonsOfLevel(state.level || levelOf(state.lesson)).find((id) => id > state.lesson);
      return `<div class="lzh-s3-grid">
        <div>${transcriptHtml}</div>
        <div class="card bg-base-200 border border-base-300">
          <div class="card-body items-center text-center">
            <h3 class="text-2xl font-bold">Đúng ${okCount}/${d.lines.length}</h3>
            <p class="text-sm opacity-75">${okCount === d.lines.length ? 'Tuyệt vời! Bạn đã nghe đúng hết mọi câu.' : 'Bạn có thể làm lại để đạt điểm tối đa.'}</p>
            <div class="flex flex-wrap gap-2 mt-3">
              <button type="button" class="btn btn-outline min-h-11" id="lja-s3-retry">Làm lại</button>
              ${nextId ? `<button type="button" class="btn btn-primary min-h-11" data-lja-lesson="${nextId}">Bài sau →</button>` : ''}
            </div>
          </div>
        </div>
      </div>`;
    }

    const line = d.lines[idx];
    const pack = prepareS3Opts(d, idx);
    const ans = pack.ans;
    const parts = line[1].split(ans);
    const isOk = state.s3.checked && state.s3.picked === ans;
    const blankHtml = state.s3.checked
      ? `<button type="button" class="lzh-blank ${isOk ? 'is-ok' : 'is-bad'} jp" data-lja-sayword="${esc(ans)}" title="Bấm để nghe từ đáp án">${esc(ans)}</button>`
      : `<span class="lzh-blank">${state.s3.picked ? esc(state.s3.picked) : '______'}</span>`;
    const sentHtml = `${esc(parts[0] || '')}${blankHtml}${esc(parts.slice(1).join(ans))}`;

    return `<div class="lzh-s3-grid">
      <div>${transcriptHtml}</div>
      <div class="lzh-qbox space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-xs font-bold uppercase opacity-70">NGHE ĐIỀN TỪ · CÂU ${idx + 1}/${d.lines.length}</span>
          ${hasTts ? `<div class="flex gap-1.5">
            <button type="button" class="btn btn-primary btn-sm min-h-10" id="lja-s3-play">▶ Nghe câu</button>
            <button type="button" class="btn btn-outline btn-sm min-h-10" id="lja-s3-slow">🐢 Chậm</button>
          </div>` : '<span class="text-xs text-warning">Trình duyệt này không đọc được câu</span>'}
        </div>

        <div class="text-center py-3">
          <div class="jp text-2xl sm:text-3xl leading-relaxed">${sentHtml}</div>
          ${state.s3.checked ? `<div class="text-sm text-primary mt-2 furi">${rubyMarked ? rubyMarked(line[2] || line[1]) : esc(line[1])}</div><div class="text-sm opacity-75">${esc(line[3])}</div>` : '<div class="text-xs opacity-65 mt-2">Nghe rồi chọn từ đúng cho chỗ trống</div>'}
        </div>

        <div class="grid grid-cols-2 gap-2.5">
          ${pack.opts.map((opt, oi) => {
            let cls = '';
            if (state.s3.checked) {
              if (opt === ans) cls = 'is-ok';
              else if (opt === state.s3.picked) cls = 'is-bad';
            } else if (opt === state.s3.picked) {
              cls = 'is-sel';
            }
            return `<button type="button" class="lzh-tile jp ${cls}" data-lja-fill="${oi}" ${state.s3.checked ? 'disabled' : ''}>
              <span class="text-xs opacity-50 mr-1">${oi + 1}.</span>${esc(opt)}
            </button>`;
          }).join('')}
        </div>

        <p class="text-xs opacity-70 bg-base-100 border border-base-300 rounded-box p-2.5">
          <b>Mẹo:</b> chưa nghe rõ thì bấm Chậm hoặc nghe lại bao nhiêu lần cũng được.
        </p>

        <div class="flex justify-end">
          ${state.s3.checked
            ? `<button type="button" class="btn btn-primary w-full min-h-11" id="lja-s3-next">${idx + 1 < d.lines.length ? 'Câu tiếp →' : 'Xem kết quả →'}</button>`
            : `<button type="button" class="btn btn-primary w-full min-h-11" id="lja-s3-check" ${state.s3.picked ? '' : 'disabled'}>Kiểm tra</button>`}
        </div>
      </div>
    </div>`;
  }

  function renderCurrent() {
    if (!hostEl) return;
    if (!state.lesson || !DIALOGS[state.lesson]) state.lesson = defaultLesson();
    if (!state.level) state.level = progress.config.jaListenLevel || levelOf(state.lesson);
    const d = DIALOGS[state.lesson];
    if (!d) { hostEl.innerHTML = ''; return; }
    const body = state.step === 1 ? step1Html(d) : state.step === 2 ? step2Html(d) : step3Html(d);
    hostEl.innerHTML = `<div class="lzh-wrap">
      ${sideHtml(state.lesson)}
      <div class="card bg-base-100 shadow-sm border border-base-300 lzh-main">
        <div class="card-body p-4 sm:p-6">
          ${headHtml(d)}
          ${body}
        </div>
      </div>
    </div>`;
  }

  function bindEvents(el) {
    if (el.dataset.ljaBound) return;
    el.dataset.ljaBound = '1';
    el.addEventListener('click', (e) => {
      const lvBtn = e.target.closest('[data-lja-level]');
      if (lvBtn) { selectLevel(Number(lvBtn.dataset.ljaLevel)); return; }

      const lesBtn = e.target.closest('[data-lja-lesson]');
      if (lesBtn) { selectLesson(Number(lesBtn.dataset.ljaLesson)); return; }

      const stepBtn = e.target.closest('[data-lja-step]');
      if (stepBtn) {
        stop();
        state.step = Number(stepBtn.dataset.ljaStep);
        renderCurrent();
        return;
      }

      const d = DIALOGS[state.lesson];
      if (!d) return;

      if (e.target.closest('#lja-s1-play')) {
        if (state.playing) { stop(); renderCurrent(); return; }
        state.s1.plays += 1;
        playAll(d, { slow: false });
        return;
      }
      if (e.target.closest('#lja-s1-slow')) {
        state.s1.plays += 1;
        playAll(d, { slow: true });
        return;
      }
      const qBtn = e.target.closest('[data-lja-q]');
      if (qBtn) {
        const qi = Number(qBtn.dataset.ljaQ);
        const oi = Number(qBtn.dataset.ljaOpt);
        const qs = prepareS1(d);
        if (state.s1.answers[qi] !== null) return;
        state.s1.answers[qi] = qs[qi].opts[oi];
        if (state.s1.answers.every((a) => a !== null)) {
          const okCount = qs.filter((q, idx) => state.s1.answers[idx] === q.correct).length;
          progress.recordListen(`jad:${state.lesson}:1`, okCount === 2);
        }
        renderCurrent();
        return;
      }

      if (e.target.closest('#lja-s2-play')) {
        if (state.playing) { stop(); renderCurrent(); return; }
        playAll(d, {
          slow: false,
          onFinish: () => progress.recordListen(`jad:${state.lesson}:2`, true),
        });
        return;
      }
      if (e.target.closest('#lja-s2-slow')) {
        playAll(d, {
          slow: true,
          onFinish: () => progress.recordListen(`jad:${state.lesson}:2`, true),
        });
        return;
      }
      const lineBtn = e.target.closest('[data-lja-line]');
      if (lineBtn) {
        stop();
        const li = Number(lineBtn.dataset.ljaLine);
        const line = d.lines[li];
        if (line) {
          state.lineIdx = li;
          updatePlayingLine(li, d.lines.length);
          sayLine(line[2] || line[1], line[0], { slow: false, lineIdx: li }).then(() => {
            state.lineIdx = -1;
            updatePlayingLine(-1, d.lines.length);
          });
        }
        return;
      }
      if (e.target.closest('#lja-s2-done')) {
        progress.recordListen(`jad:${state.lesson}:2`, true);
        renderCurrent();
        return;
      }

      const sayWordBtn = e.target.closest('[data-lja-sayword]');
      if (sayWordBtn) {
        sayLine(sayWordBtn.dataset.ljaSayword, 'A', { slow: false });
        return;
      }

      if (e.target.closest('#lja-s3-play')) {
        stop();
        const line = d.lines[state.s3.i];
        if (line) sayLine(line[2] || line[1], line[0], { slow: false, lineIdx: state.s3.i });
        return;
      }
      if (e.target.closest('#lja-s3-slow')) {
        stop();
        const line = d.lines[state.s3.i];
        if (line) sayLine(line[2] || line[1], line[0], { slow: true, lineIdx: state.s3.i });
        return;
      }
      const fillBtn = e.target.closest('[data-lja-fill]');
      if (fillBtn && !state.s3.checked) {
        const pack = prepareS3Opts(d, state.s3.i);
        state.s3.picked = pack.opts[Number(fillBtn.dataset.ljaFill)];
        renderCurrent();
        return;
      }
      if (e.target.closest('#lja-s3-check') && state.s3.picked && !state.s3.checked) {
        const pack = prepareS3Opts(d, state.s3.i);
        const ok = state.s3.picked === pack.ans;
        state.s3.checked = true;
        state.s3.results[state.s3.i] = ok;
        if (!ok) {
          const line = d.lines[state.s3.i];
          if (line) sayLine(line[2] || line[1], line[0], { slow: false, lineIdx: state.s3.i });
        }
        renderCurrent();
        return;
      }
      if (e.target.closest('#lja-s3-next')) {
        state.s3.i += 1;
        state.s3.picked = null;
        state.s3.checked = false;
        state.s3.shuffledOpts = null;
        if (state.s3.i >= d.lines.length) {
          const allOk = state.s3.results.length === d.lines.length && state.s3.results.every(Boolean);
          progress.recordListen(`jad:${state.lesson}:3`, allOk);
        }
        renderCurrent();
        return;
      }
      if (e.target.closest('#lja-s3-retry')) {
        state.s3 = { i: 0, picked: null, checked: false, results: [], shuffledOpts: null };
        renderCurrent();
      }
    });

    el.addEventListener('change', (e) => {
      if (e.target.id === 'lja-hide-furi') {
        progress.updateConfig({ jaListenHideFuri: e.target.checked }, { sync: false });
        renderCurrent();
      } else if (e.target.id === 'lja-hide-vi') {
        progress.updateConfig({ jaListenHideVi: e.target.checked }, { sync: false });
        renderCurrent();
      }
    });
  }

  function onKey(e) {
    const tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    const d = DIALOGS[state.lesson];
    if (!d) return;

    if (e.code === 'Space') {
      e.preventDefault();
      if (state.step === 1) {
        const btn = hostEl && hostEl.querySelector('#lja-s1-play');
        if (btn) btn.click();
      } else if (state.step === 2) {
        const btn = hostEl && hostEl.querySelector('#lja-s2-play');
        if (btn) btn.click();
      } else if (state.step === 3) {
        const btn = hostEl && hostEl.querySelector('#lja-s3-play');
        if (btn) btn.click();
      }
      return;
    }

    if (/^[1-4]$/.test(e.key)) {
      const idx = Number(e.key) - 1;
      if (state.step === 1 && idx < 3) {
        const qi = state.s1.answers[0] === null ? 0 : (state.s1.answers[1] === null ? 1 : -1);
        if (qi >= 0) {
          const btn = hostEl && hostEl.querySelector(`[data-lja-q="${qi}"][data-lja-opt="${idx}"]`);
          if (btn) btn.click();
        }
      } else if (state.step === 3 && !state.s3.checked) {
        const btn = hostEl && hostEl.querySelector(`[data-lja-fill="${idx}"]`);
        if (btn) btn.click();
      }
      return;
    }

    if (e.key === 'Enter' && state.step === 3) {
      e.preventDefault();
      const btn = hostEl && (hostEl.querySelector('#lja-s3-check') || hostEl.querySelector('#lja-s3-next'));
      if (btn && !btn.disabled) btn.click();
    }
  }

  function render(el) {
    hostEl = el;
    bindEvents(el);
    if (progress.config.jaListenLesson && DIALOGS[progress.config.jaListenLesson] && state.lesson !== progress.config.jaListenLesson) {
      state.lesson = progress.config.jaListenLesson;
      state.level = levelOf(state.lesson);
      state.step = 1;
      state.s1 = { plays: 0, answers: [null, null], shuffledQ: null };
      state.s3 = { i: 0, picked: null, checked: false, results: [], shuffledOpts: null };
    }
    renderCurrent();
  }

  Minna.views.listenJa = { render, stop, onKey, levelOf };
})(window.Minna);
