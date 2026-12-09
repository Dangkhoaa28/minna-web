/** Thẻ "Hiragana · Katakana" trong trang Chữ tiếng Nhật: bảng chữ, ghi chú phát âm và luyện nhận mặt chữ. */
(function (Minna) {
  'use strict';

  const { escapeHtml: esc } = Minna.core.utils;
  const { progress, kana } = Minna.core;
  const { speak } = Minna.ui.components;

  const K = window.KANA_JA || { basic: [], voiced: [], yoon: [], extKata: [], notes: [] };

  let hostEl = null;
  let selectedCell = null; // { h, k, r, tip }
  let quiz = null; // { scope, script, items, i, correct, picked }

  function noteByKey(key) {
    return (K.notes || []).find((n) => n.k === key);
  }

  function cellHtml(c, script, hideRomaji) {
    if (!c) return '<div class="kn-cell is-empty" aria-hidden="true"></div>';
    const [h, k, r, tip] = c;
    const ch = script === 'kata' ? k : script === 'both' ? `${h}<span class="opacity-45 text-base mx-0.5">/</span>${k}` : h;
    const speakText = script === 'kata' ? k : h;
    const isSel = selectedCell && selectedCell.h === h && selectedCell.k === k;
    return `<button type="button" class="kn-cell ${isSel ? 'is-on' : ''}" data-kn-h="${esc(h)}" data-kn-k="${esc(k)}" data-kn-r="${esc(r)}" data-kn-tip="${esc(tip || '')}" data-kn-say="${esc(speakText)}">
      ${tip ? '<span class="kn-dot" title="Có mẹo đọc"></span>' : ''}
      <span class="kn-ch jp">${ch}</span>
      ${hideRomaji ? '' : `<span class="kn-r">${esc(r)}</span>`}
    </button>`;
  }

  function popHtml() {
    if (!selectedCell) return '';
    const { h, k, r, tip } = selectedCell;
    return `<div class="kn-pop mb-4" role="status">
      <div class="flex flex-wrap items-center gap-3">
        <span class="jp text-3xl font-bold">${esc(h)}</span>
        <span class="opacity-40 text-2xl">/</span>
        <span class="jp text-3xl font-bold">${esc(k)}</span>
        <span class="badge badge-primary badge-soft font-bold text-base px-3 py-3">${esc(r)}</span>
        <button type="button" class="btn btn-sm btn-primary min-h-10" data-kn-say-only="${esc(h)}">🔊 Nghe lại</button>
        <button type="button" class="btn btn-ghost btn-sm ml-auto" id="kn-pop-close" aria-label="Đóng">✕</button>
      </div>
      ${tip ? `<p class="text-sm mt-2 opacity-85"><b>Mẹo đọc:</b> ${esc(tip)}</p>` : ''}
    </div>`;
  }

  function renderBrowse() {
    const cfg = progress.config;
    const script = cfg.jaKanaScript || 'both';
    const hideRomaji = cfg.jaKanaHideRomaji === true;
    const done = cfg.jaKanaDone || {};
    const dakutenNote = noteByKey('dakuten');
    const yoonNote = noteByKey('yoon');
    const pronNotes = ['sokuon', 'long', 'n', 'particle'].map(noteByKey).filter(Boolean);

    return `<div class="space-y-6">
      <div class="flex flex-wrap items-center gap-3 bg-base-100 border border-base-300 rounded-box p-3 sm:p-4">
        <div class="join" role="group" aria-label="Chọn bảng chữ">
          ${[['hira', 'Hiragana'], ['kata', 'Katakana'], ['both', 'Cả hai']].map(([val, lbl]) => `
            <button type="button" class="btn btn-sm join-item min-h-10 ${script === val ? 'btn-primary' : 'btn-outline'}" data-kn-script="${val}">
              ${lbl}${val !== 'both' && done[val] ? ' ✓' : ''}
            </button>`).join('')}
        </div>
        <label class="flex items-center gap-2 cursor-pointer text-sm">
          <input type="checkbox" class="toggle toggle-sm toggle-primary" id="kn-hide-r" ${hideRomaji ? 'checked' : ''}>
          <span>Ẩn romaji</span>
        </label>
        <button type="button" class="btn btn-primary btn-sm min-h-10 ml-auto" id="kn-open-quiz">Luyện nhận mặt chữ</button>
      </div>

      ${popHtml()}

      <section>
        <h2 class="text-lg font-bold mb-2">Âm cơ bản (46)</h2>
        <div class="kn-head5 text-xs font-bold opacity-60 mb-1"><span>a</span><span>i</span><span>u</span><span>e</span><span>o</span></div>
        <div class="space-y-1.5">
          ${(K.basic || []).map((row) => `<div class="kn-grid5">${row.cells.map((c) => cellHtml(c, script, hideRomaji)).join('')}</div>`).join('')}
        </div>
      </section>

      <section>
        <h2 class="text-lg font-bold mb-1">Âm có dấu ゛ và ゜ (25)</h2>
        ${dakutenNote ? `<p class="text-sm opacity-75 mb-2">${esc(dakutenNote.d)}</p>` : ''}
        <div class="space-y-1.5">
          ${(K.voiced || []).map((row) => `
            <div class="relative">
              ${row.kind === 'handakuten' ? '<span class="badge badge-xs badge-secondary mb-1">゜</span>' : ''}
              <div class="kn-grid5">${row.cells.map((c) => cellHtml(c, script, hideRomaji)).join('')}</div>
            </div>`).join('')}
        </div>
      </section>

      <section>
        <h2 class="text-lg font-bold mb-1">Âm ghép (33)</h2>
        ${yoonNote ? `<p class="text-sm opacity-75 mb-2">${esc(yoonNote.d)}</p>` : ''}
        <div class="kn-head3 text-xs font-bold opacity-60 mb-1"><span>ゃ (ya)</span><span>ゅ (yu)</span><span>ょ (yo)</span></div>
        <div class="space-y-1.5">
          ${(K.yoon || []).map((row) => `<div class="kn-grid3">${row.cells.map((c) => cellHtml(c, script, hideRomaji)).join('')}</div>`).join('')}
        </div>
      </section>

      ${(script === 'kata' || script === 'both') ? `<section>
        <h2 class="text-lg font-bold mb-1">Katakana mở rộng (15)</h2>
        <p class="text-sm opacity-75 mb-2">Dùng để viết từ mượn tiếng nước ngoài.</p>
        <div class="kn-grid5">
          ${(K.extKata || []).map(([kat, rom]) => `
            <button type="button" class="kn-cell" data-kn-say-only="${esc(kat)}">
              <span class="kn-ch jp">${esc(kat)}</span>
              ${hideRomaji ? '' : `<span class="kn-r">${esc(rom)}</span>`}
            </button>`).join('')}
        </div>
      </section>` : ''}

      <section>
        <h2 class="text-lg font-bold mb-2">Ghi chú phát âm</h2>
        <div class="grid gap-3 md:grid-cols-2">
          ${pronNotes.map((n) => `
            <div class="card bg-base-100 border border-base-300 shadow-xs">
              <div class="card-body p-4 gap-2">
                <h3 class="font-bold text-base">${esc(n.t)}</h3>
                <p class="text-sm opacity-80">${esc(n.d)}</p>
                <div class="flex flex-wrap gap-2 mt-1">
                  ${(n.ex || []).map(([exKana, exRom, exVi]) => `
                    <button type="button" class="btn btn-xs btn-outline h-auto py-1.5 px-2.5 gap-1.5" data-kn-say-only="${esc(exKana.replace(/→/g, ''))}">
                      <span class="jp font-semibold text-sm">${esc(exKana)}</span>
                      <span class="opacity-70">${esc(exRom)}</span>
                      ${exVi ? `<span class="opacity-60">· ${esc(exVi)}</span>` : ''}
                    </button>`).join('')}
                </div>
              </div>
            </div>`).join('')}
        </div>
      </section>
    </div>`;
  }

  function startQuiz(scope = 'basic', script = 'hira') {
    const items = kana.makeQuiz(scope, script, 10);
    quiz = { scope, script, items, i: 0, correct: 0, picked: null };
    renderCurrent();
    const first = items[0];
    if (first && first.type === 'hear') {
      speak({ reading: first.cell[script === 'kata' ? 'k' : 'h'] });
    }
  }

  function renderQuiz() {
    const { scope, script, items, i, correct, picked } = quiz;
    const finished = i >= items.length;
    const scopes = [['basic', 'Cơ bản'], ['voiced', 'Có dấu'], ['yoon', 'Âm ghép'], ['all', 'Tất cả']];
    const scripts = [['hira', 'Hiragana'], ['kata', 'Katakana']];

    const headerBar = `<div class="flex flex-wrap items-center justify-between gap-2 mb-4">
      <button type="button" class="btn btn-sm btn-ghost min-h-10" id="kn-quiz-back">← Về bảng chữ</button>
      <div class="flex flex-wrap items-center gap-2">
        <div class="join">
          ${scripts.map(([v, l]) => `<button type="button" class="btn btn-xs join-item min-h-9 ${script === v ? 'btn-primary' : 'btn-outline'}" data-kn-qscript="${v}">${l}</button>`).join('')}
        </div>
        <div class="join">
          ${scopes.map(([v, l]) => `<button type="button" class="btn btn-xs join-item min-h-9 ${scope === v ? 'btn-primary' : 'btn-outline'}" data-kn-qscope="${v}">${l}</button>`).join('')}
        </div>
      </div>
    </div>`;

    if (finished) {
      const passedBasic = scope === 'basic' && correct >= 8;
      return `${headerBar}
        <div class="card bg-base-100 border border-base-300 shadow-sm max-w-lg mx-auto">
          <div class="card-body items-center text-center gap-3">
            <div class="text-4xl">${correct >= 8 ? '🎉' : '💪'}</div>
            <h2 class="text-2xl font-bold">Đúng ${correct}/${items.length}</h2>
            ${passedBasic ? `<p class="text-sm text-success font-semibold">✓ Đã hoàn thành bảng ${script === 'kata' ? 'Katakana' : 'Hiragana'} cơ bản!</p>` : '<p class="text-sm opacity-75">Đạt từ 8/10 ở phạm vi Cơ bản để đánh dấu hoàn thành bảng chữ.</p>'}
            <div class="flex flex-wrap gap-2 mt-2">
              <button type="button" class="btn btn-outline min-h-11" id="kn-quiz-back2">Về bảng chữ</button>
              <button type="button" class="btn btn-primary min-h-11" id="kn-quiz-retry">Luyện lại</button>
            </div>
          </div>
        </div>`;
    }

    const q = items[i];
    const chKey = script === 'kata' ? 'k' : 'h';
    const promptHtml = q.type === 'see'
      ? `<div class="text-sm opacity-70 mb-2">Chữ này đọc là gì?</div><div class="jp text-6xl font-bold my-2">${esc(q.cell[chKey])}</div>`
      : `<div class="text-sm opacity-70 mb-2">Nghe và chọn chữ đúng</div><button type="button" class="btn btn-primary btn-lg my-3 gap-2" id="kn-q-hear">🔊 Nghe âm</button>`;

    return `${headerBar}
      <div class="card bg-base-100 border border-base-300 shadow-sm max-w-lg mx-auto">
        <div class="card-body gap-4">
          <div class="flex justify-between text-xs font-semibold opacity-70">
            <span>Câu ${i + 1} / ${items.length}</span>
            <span>Đúng ${correct}</span>
          </div>
          <div class="text-center py-2">${promptHtml}</div>
          <div class="grid grid-cols-2 gap-2.5">
            ${q.options.map((opt, oi) => {
              let cls = 'btn-outline';
              if (picked !== null) {
                if (opt.r === q.answer.r) cls = 'btn-success';
                else if (oi === picked) cls = 'btn-error';
              }
              const lbl = q.type === 'see' ? esc(opt.r) : `<span class="jp text-2xl">${esc(opt[chKey])}</span>`;
              return `<button type="button" class="btn ${cls} min-h-14 text-lg" data-kn-opt="${oi}" ${picked !== null ? 'disabled' : ''}>
                <span class="text-xs opacity-50 mr-1">${oi + 1}.</span>${lbl}
              </button>`;
            }).join('')}
          </div>
          ${picked !== null ? `<div class="flex items-center justify-between pt-2 border-t border-base-300">
            <span class="text-sm font-semibold ${q.options[picked].r === q.answer.r ? 'text-success' : 'text-error'}">
              ${q.options[picked].r === q.answer.r ? '✓ Chính xác!' : `✗ Đáp án: ${q.answer[chKey]} (${q.answer.r})`}
            </span>
            <button type="button" class="btn btn-primary min-h-10" id="kn-q-next">${i + 1 < items.length ? 'Câu tiếp →' : 'Xem kết quả →'}</button>
          </div>` : ''}
        </div>
      </div>`;
  }

  function renderCurrent() {
    if (!hostEl) return;
    hostEl.innerHTML = quiz ? renderQuiz() : renderBrowse();
  }

  function bindEvents(el) {
    if (el.dataset.knBound) return;
    el.dataset.knBound = '1';
    el.addEventListener('click', (e) => {
      const scriptBtn = e.target.closest('[data-kn-script]');
      if (scriptBtn) {
        progress.updateConfig({ jaKanaScript: scriptBtn.dataset.knScript }, { sync: false });
        renderCurrent();
        return;
      }
      if (e.target.closest('#kn-open-quiz')) {
        const cur = progress.config.jaKanaScript;
        startQuiz('basic', cur === 'kata' ? 'kata' : 'hira');
        return;
      }
      if (e.target.closest('#kn-pop-close')) {
        selectedCell = null;
        renderCurrent();
        return;
      }
      const sayOnly = e.target.closest('[data-kn-say-only]');
      if (sayOnly) {
        speak({ reading: sayOnly.dataset.knSayOnly });
        return;
      }
      const cellBtn = e.target.closest('[data-kn-h]');
      if (cellBtn) {
        selectedCell = {
          h: cellBtn.dataset.knH,
          k: cellBtn.dataset.knK,
          r: cellBtn.dataset.knR,
          tip: cellBtn.dataset.knTip || '',
        };
        speak({ reading: cellBtn.dataset.knSay });
        renderCurrent();
        return;
      }

      if (!quiz) return;
      if (e.target.closest('#kn-quiz-back') || e.target.closest('#kn-quiz-back2')) {
        quiz = null;
        renderCurrent();
        if (Minna.views.kanji && Minna.views.kanji.render) Minna.views.kanji.render('kana');
        return;
      }
      if (e.target.closest('#kn-quiz-retry')) {
        startQuiz(quiz.scope, quiz.script);
        return;
      }
      const qsBtn = e.target.closest('[data-kn-qscript]');
      if (qsBtn) {
        startQuiz(quiz.scope, qsBtn.dataset.knQscript);
        return;
      }
      const qscBtn = e.target.closest('[data-kn-qscope]');
      if (qscBtn) {
        startQuiz(qscBtn.dataset.knQscope, quiz.script);
        return;
      }
      if (e.target.closest('#kn-q-hear')) {
        const q = quiz.items[quiz.i];
        if (q) speak({ reading: q.cell[quiz.script === 'kata' ? 'k' : 'h'] });
        return;
      }
      const optBtn = e.target.closest('[data-kn-opt]');
      if (optBtn && quiz.picked === null) {
        const oi = Number(optBtn.dataset.knOpt);
        quiz.picked = oi;
        const q = quiz.items[quiz.i];
        if (q.options[oi].r === q.answer.r) quiz.correct += 1;
        if (quiz.i + 1 >= quiz.items.length && quiz.scope === 'basic' && quiz.correct >= 8) {
          const prevDone = progress.config.jaKanaDone || {};
          progress.updateConfig({ jaKanaDone: { ...prevDone, [quiz.script]: true } });
        }
        renderCurrent();
        return;
      }
      if (e.target.closest('#kn-q-next')) {
        quiz.i += 1;
        quiz.picked = null;
        renderCurrent();
        const nextQ = quiz.items[quiz.i];
        if (nextQ && nextQ.type === 'hear') {
          speak({ reading: nextQ.cell[quiz.script === 'kata' ? 'k' : 'h'] });
        }
      }
    });

    el.addEventListener('change', (e) => {
      if (e.target.id === 'kn-hide-r') {
        progress.updateConfig({ jaKanaHideRomaji: e.target.checked }, { sync: false });
        renderCurrent();
      }
    });
  }

  function onKey(e) {
    if (!quiz) return;
    const tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (quiz.i >= quiz.items.length) return;
    const q = quiz.items[quiz.i];
    if (e.code === 'Space' && q.type === 'hear') {
      e.preventDefault();
      speak({ reading: q.cell[quiz.script === 'kata' ? 'k' : 'h'] });
      return;
    }
    if (/^[1-4]$/.test(e.key) && quiz.picked === null) {
      const btn = hostEl && hostEl.querySelector(`[data-kn-opt="${Number(e.key) - 1}"]`);
      if (btn) btn.click();
      return;
    }
    if (e.key === 'Enter' && quiz.picked !== null) {
      e.preventDefault();
      const btn = hostEl && hostEl.querySelector('#kn-q-next');
      if (btn) btn.click();
    }
  }

  function render(el) {
    hostEl = el;
    bindEvents(el);
    renderCurrent();
  }

  Minna.views.kana = { render, onKey };
})(window.Minna);
