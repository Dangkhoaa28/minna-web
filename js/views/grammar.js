/** Trang "Ngữ pháp": xem mẫu câu theo bài (Minna 1–50) hoặc theo phần (N3, N2), đánh dấu đã thuộc, kiểm tra nhanh. */
(function (Minna) {
  'use strict';

  const { furigana, pinyinRuby, byId, shuffle, escapeHtml: esc } = Minna.core.utils;
  const { progress, grammar, lang, zhseg, vocab } = Minna.core;
  const { speakGrammar } = Minna.ui.components;
  const isZh = lang && lang.getCode() === 'zh';

  const OPTION_COUNT = 4;
  const QUIZ_SIZE = 10;
  let onlyUnknown = false;
  let quiz = null;
  let orderState = null;

  const currentGroup = () => grammar.byGroup[progress.config.grammarGroup]
    || grammar.sets[progress.config.grammarSet]?.[0]
    || Object.values(grammar.sets)[0]?.[0];
  const knownCount = (items) => items.filter((g) => progress.grammarKnown(g.id)).length;

  function exampleBodyHtml(ex) {
    if (isZh && ex.length >= 3) {
      return `<div class="jp text-lg furi">${pinyinRuby(ex[0])}</div><div class="opacity-70 text-sm">${esc(ex[2])}</div>`;
    }
    return `<div class="jp text-lg furi">${furigana(ex[0])}</div><div class="opacity-70 text-sm">${esc(ex[1])}</div>`;
  }

  /* ---------- danh sách ---------- */

  function render(param = '') {
    const activeParam = param || (Minna.router && Minna.router.current === 'grammar' ? Minna.router.param : '');
    const gTabs = byId('g-tabs');
    const lHost = byId('g-listen-host');
    if ((isZh || !isZh) && gTabs) {
      gTabs.hidden = false;
      const onListen = activeParam === 'listen';
      gTabs.querySelectorAll('[data-gtab]').forEach((t) => {
        const on = (t.dataset.gtab === 'listen') === onListen;
        t.classList.toggle('tab-active', on);
        t.setAttribute('aria-selected', String(on));
      });
      if (onListen && lHost) {
        byId('g-browse').hidden = true;
        byId('g-run').hidden = true;
        lHost.hidden = false;
        if (isZh) {
          if (Minna.views.listenZh) Minna.views.listenZh.render(lHost);
        } else if (Minna.views.listenJa) {
          Minna.views.listenJa.render(lHost);
        }
        return;
      }
      if (isZh && Minna.views.listenZh) Minna.views.listenZh.stop();
      else if (!isZh && Minna.views.listenJa) Minna.views.listenJa.stop();
      if (lHost) lHost.hidden = true;
      byId('g-browse').hidden = !!quiz;
    }
    if (quiz) return;
    if (isZh) {
      const targetLesson = (activeParam && /^\d+$/.test(activeParam))
        ? Number(activeParam)
        : (Minna.core.learnflow && !activeParam && !progress.config._gramManual ? Minna.core.learnflow.currentLesson() : null);
      if (targetLesson && targetLesson < 4000) {
        const lv = Math.floor(targetLesson / 1000);
        const num = targetLesson % 1000;
        const targetSet = `hsk${lv}`;
        const gKey = `hsk${lv}-${num}`;
        if (grammar.byGroup[gKey] && (progress.config.grammarSet !== targetSet || progress.config.grammarGroup !== gKey)) {
          progress.updateConfig({ grammarSet: targetSet, grammarGroup: gKey }, { sync: false });
        }
      }
    } else {
      const targetLesson = (activeParam && /^\d+$/.test(activeParam))
        ? Number(activeParam)
        : (Minna.core.learnflow && !activeParam && !progress.config._gramManual ? Minna.core.learnflow.currentLesson() : null);
      let gKey = grammar.byGroup[activeParam] ? activeParam : '';
      if (!gKey && targetLesson) {
        gKey = targetLesson <= 50 ? `m${targetLesson}` : targetLesson < 200 ? `n3-${targetLesson - 100}` : `n2-${targetLesson - 200}`;
      }
      if (gKey && grammar.byGroup[gKey]) {
        const tSet = grammar.byGroup[gKey].set;
        if (progress.config.grammarSet !== tSet || progress.config.grammarGroup !== gKey) {
          progress.updateConfig({ grammarSet: tSet, grammarGroup: gKey }, { sync: false });
        }
      }
    }
    const group = currentGroup();
    const furiOn = progress.config.furigana !== false;
    document.body.classList.toggle('furi-off', !furiOn);
    renderZhBrowse(group);
  }

  function lessonMainLabel(group) {
    if (!isZh) return group.label;
    const [setKey, numStr] = group.key.split('-');
    const offset = setKey === 'hsk1' ? 1000 : setKey === 'hsk2' ? 2000 : 3000;
    const lessonId = offset + Number(numStr || 1);
    if (vocab && vocab.lessonLabel) return vocab.lessonLabel(lessonId).main;
    return group.label;
  }

  function markKw(text, kw) {
    let out = esc(text || '');
    if (!Array.isArray(kw) || !kw.length) return out;
    const sorted = [...new Set(kw.filter(Boolean))].sort((a, b) => b.length - a.length);
    const re = new RegExp(sorted.map((k) => esc(k).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');
    return out.replace(re, (m) => `<b class="gz-kw">${m}</b>`);
  }

  function formulaHtml(item) {
    const d = item.detail;
    if (!d || !Array.isArray(d.f) || !d.f.length) {
      return item.form ? `<p class="jp text-base font-medium">${esc(item.form)}</p>` : '<p class="text-sm opacity-60">Chưa có công thức.</p>';
    }
    const parts = d.f.map(([label, role, ex]) => `
      <div class="gz-part ${esc(role || 's')}">
        <span class="gz-part-lbl">${esc(label)}</span>
        ${ex ? `<small class="jp">${esc(ex)}</small>` : ''}
      </div>`).join('<span class="gz-plus" aria-hidden="true">+</span>');
    return `<div class="gz-formula">${parts}</div>`;
  }

  function formsHtml(item) {
    const d = item.detail;
    if (!d || !Array.isArray(d.forms)) return '';
    const labels = ['Khẳng định', 'Phủ định', 'Câu hỏi'];
    const rows = d.forms.map((f, i) => {
      if (!f) return '';
      return `<button type="button" class="gz-form-row" data-gz-say="${esc(f[0])}">
        <span class="gz-form-lbl">${labels[i]}</span>
        <span class="gz-form-body">
          <span class="jp text-base sm:text-lg font-medium${isZh ? '' : ' furi'}">${isZh ? markKw(f[0], d.kw) : furigana(f[0])}</span>
          <small class="text-sm opacity-75 block">${esc(f[1])}</small>
        </span>
        <span class="gz-form-play" aria-hidden="true">🔊</span>
      </button>`;
    }).filter(Boolean).join('');
    if (!rows) return '';
    return `<div class="gz-box">
      <div class="gz-box-hd">3 DẠNG CÂU</div>
      <div class="gz-forms">${rows}</div>
    </div>`;
  }

  /** Phần giải thích chi tiết (tiếng Nhật): các mục d và bảng chia tb. */
  function detailHtml(item) {
    const d = item.detail;
    if (!d || (!Array.isArray(d.d) && !Array.isArray(d.tb))) return '';
    const secs = (d.d || []).map(([title, body]) => `
      <div class="gz-dt-sec">
        <h3 class="gz-dt-hd">${esc(title)}</h3>
        <p class="text-base leading-relaxed">${esc(body)}</p>
      </div>`).join('');
    const tb = Array.isArray(d.tb) && d.tb.length > 1 ? `<div class="overflow-x-auto mt-3">
        <table class="table table-sm gz-dt-table">
          <thead><tr>${d.tb[0].map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead>
          <tbody>${d.tb.slice(1).map((row) => `<tr>${row.map((c, i) => `<td class="${i ? 'jp' : 'font-medium'}">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody>
        </table>
      </div>` : '';
    return `<div class="gz-box">
      <div class="gz-box-hd">GIẢI THÍCH CHI TIẾT</div>
      <div class="space-y-3">${secs}</div>
      ${tb}
    </div>`;
  }

  function errHtml(item) {
    const d = item.detail;
    if (!d || !Array.isArray(d.err) || !d.err.length) return '';
    return `<div class="gz-box">
      <div class="gz-box-hd">LỖI HAY GẶP</div>
      <div class="space-y-2.5">
        ${d.err.map(([wrong, right, reason]) => `
          <div class="gz-err-item">
            <div class="gz-err-pair">
              <span class="gz-err-bad jp">✗ ${esc(wrong)}</span>
              <span class="gz-err-ok jp">✓ ${esc(right)}</span>
            </div>
            <p class="text-sm opacity-80 mt-1.5">${esc(reason)}</p>
          </div>`).join('')}
      </div>
    </div>`;
  }

  function initOrderState(item, idx = 0) {
    const d = item && item.detail;
    const ords = (d && d.ord) || [];
    const safeIdx = ords.length ? ((idx % ords.length) + ords.length) % ords.length : 0;
    const ord = ords[safeIdx];
    if (!ord) {
      orderState = null;
      return;
    }
    const tiles = ord[2].map((t, i) => ({ t, i }));
    const pool = shuffle(tiles);
    if (pool.length > 1 && pool.every((x, i) => x.i === i)) {
      [pool[0], pool[1]] = [pool[1], pool[0]];
    }
    orderState = { itemId: item.id, idx: safeIdx, pool, picked: [], result: null };
  }

  function orderHtml(item) {
    const d = item.detail;
    if (!d || !Array.isArray(d.ord) || !d.ord.length) return '';
    if (!orderState || orderState.itemId !== item.id) initOrderState(item, 0);
    const ord = d.ord[orderState.idx];
    const remaining = orderState.pool.filter((t) => !orderState.picked.some((p) => p.i === t.i));
    const statusCls = orderState.result === 'ok' ? 'is-ok' : orderState.result === 'bad' ? 'is-bad' : '';
    return `<div class="gz-box gz-order ${statusCls}">
      <div class="gz-box-hd">LUYỆN NHANH: XẾP THÀNH CÂU ĐÚNG</div>
      <p class="text-sm font-medium mb-2">"${esc(ord[0])}"</p>
      <div class="gz-slots" aria-label="Câu đang xếp">
        ${orderState.picked.length
          ? orderState.picked.map((t, pos) => `<button type="button" class="gz-tile is-picked jp" data-gz-back="${pos}">${esc(t.t)}</button>`).join('')
          : '<span class="text-xs opacity-50">Bấm các chữ bên dưới để xếp câu...</span>'}
      </div>
      <div class="gz-pool">
        ${remaining.map((t) => `<button type="button" class="gz-tile jp" data-gz-tile="${t.i}">${esc(t.t)}</button>`).join('')}
      </div>
      ${orderState.result === 'ok' ? `<p class="text-sm text-success font-semibold mt-2">✓ Chính xác! <span class="jp ml-1">${esc(ord[1])}</span></p>` : ''}
      ${orderState.result === 'bad' ? `<p class="text-sm text-error font-semibold mt-2">✗ Chưa đúng. Đáp án: <span class="jp ml-1">${esc(ord[1])}</span></p>` : ''}
      <div class="flex flex-wrap items-center gap-2 mt-3">
        <button type="button" class="btn btn-primary btn-sm min-h-10" data-gz-check ${orderState.picked.length ? '' : 'disabled'}>Kiểm tra</button>
        ${orderState.result === 'bad' ? '<button type="button" class="btn btn-outline btn-sm min-h-10" data-gz-redo>Làm lại</button>' : ''}
        ${d.ord.length > 1 ? '<button type="button" class="btn btn-ghost btn-sm min-h-10" data-gz-other>Câu khác</button>' : ''}
      </div>
    </div>`;
  }

  function speakGrammarSentence(rawText, slow = false) {
    speakGrammar(lang ? lang.getCode() : (isZh ? 'zh' : 'ja'), rawText, { slow });
  }

  function patternHtml(item, group) {
    const d = item.detail;
    const idx = group.items.indexOf(item);
    const known = progress.grammarKnown(item.id);
    const examples = grammar.examplesOf ? grammar.examplesOf(item) : (item.examples || []);
    const nb = grammar.neighbors ? grammar.neighbors(item.id) : { prev: null, next: null };
    const hasTwoColTop = Boolean((d && Array.isArray(d.forms) && d.forms.some(Boolean)) || item.note);
    const hasRightBottom = Boolean((d && Array.isArray(d.err) && d.err.length) || (d && Array.isArray(d.ord) && d.ord.length));

    return `<div class="card bg-base-100 shadow-sm border border-base-300 gz-card">
      <div class="card-body p-4 sm:p-6 gap-5">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span class="badge badge-soft badge-primary font-semibold mb-1.5">${esc(group.label)} · Mẫu ${idx + 1}/${group.items.length}</span>
            <h2 class="text-2xl sm:text-3xl font-bold jp">${esc(item.pattern)}</h2>
            <p class="opacity-80 mt-0.5">${esc(item.meaning)}</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            ${!isZh ? `<label class="flex items-center gap-1.5 text-xs cursor-pointer"><input type="checkbox" class="toggle toggle-xs toggle-primary" id="gz-furi" ${progress.config.furigana !== false ? 'checked' : ''}> Furigana</label>` : ''}
            <button type="button" class="btn btn-sm min-h-10 ${known ? 'btn-success' : 'btn-outline btn-success'}" data-gz-known="${esc(item.id)}">
              ${known ? '✓ Đã thuộc' : '✓ Đánh dấu đã thuộc'}
            </button>
          </div>
        </div>

        <div>
          <div class="gz-box-hd">CÔNG THỨC</div>
          ${formulaHtml(item)}
        </div>

        ${hasTwoColTop ? `<div class="gz-grid2">
          ${formsHtml(item)}
          ${item.note ? `<div class="gz-box">
            <div class="gz-box-hd">${d && Array.isArray(d.d) ? 'TÓM TẮT' : 'GIẢI THÍCH'}</div>
            <p class="text-base leading-relaxed">${esc(item.note)}</p>
          </div>` : ''}
        </div>` : ''}

        ${detailHtml(item)}

        <div class="${hasRightBottom ? 'gz-grid2' : ''}">
          <div class="gz-box">
            <div class="gz-box-hd">VÍ DỤ (BẤM ĐỂ NGHE)</div>
            <div class="space-y-3">
              ${examples.map((ex) => `
                <div class="gz-ex">
                  <div class="flex items-center gap-1 shrink-0">
                    <button type="button" class="btn btn-circle btn-xs btn-soft btn-primary min-w-8 min-h-8" data-gz-say="${esc(ex[0])}" aria-label="Nghe câu">▶</button>
                    <button type="button" class="btn btn-circle btn-xs btn-ghost min-w-8 min-h-8" data-gz-say="${esc(ex[0])}" data-slow="1" aria-label="Nghe chậm" title="Nghe chậm">🐢</button>
                  </div>
                  <button type="button" class="text-left flex-1 min-w-0 cursor-pointer" data-gz-say="${esc(ex[0])}">
                    ${isZh
                      ? `<div class="jp text-lg font-medium">${markKw(ex[0], d && d.kw)}</div>
                         ${ex[1] ? `<div class="text-sm text-primary/85 mt-0.5">${esc(ex[1])}</div>` : ''}
                         ${ex[2] ? `<div class="text-sm opacity-75">${esc(ex[2])}</div>` : ''}`
                      : `<div class="jp text-lg font-medium furi">${furigana(ex[0])}</div>
                         ${ex[1] ? `<div class="text-sm opacity-75 mt-0.5">${esc(ex[1])}</div>` : ''}`}
                  </button>
                </div>`).join('')}
            </div>
          </div>
          ${hasRightBottom ? `<div class="space-y-4">
            ${errHtml(item)}
            ${orderHtml(item)}
          </div>` : ''}
        </div>

        <div class="gz-foot">
          ${nb.prev
            ? `<button type="button" class="btn btn-ghost btn-sm min-h-10" data-gz-prev="${esc(nb.prev.id)}">← Mẫu trước: <span class="jp">${esc(nb.prev.pattern)}</span></button>`
            : '<span></span>'}
          ${nb.next
            ? `<button type="button" class="btn btn-ghost btn-sm min-h-10" data-gz-next="${esc(nb.next.id)}">Mẫu sau: <span class="jp">${esc(nb.next.pattern)}</span> →</button>`
            : '<span></span>'}
        </div>
      </div>
    </div>`;
  }

  function renderZhBrowse(group) {
    if (byId('g-ja')) byId('g-ja').hidden = true;
    const gz = byId('gz');
    if (!gz) return;
    gz.hidden = false;

    const set = group.set;
    const setCount = (k) => (grammar.sets[k] || []).reduce((s, g) => s + g.items.length, 0);
    const setsList = isZh
      ? [
        { key: 'hsk1', label: 'HSK 1 · 31 mẫu' },
        { key: 'hsk2', label: 'HSK 2 · 15' },
        { key: 'hsk3', label: 'HSK 3 · 20' },
      ]
      : [
        { key: 'minna1', label: `Minna 1–25 · ${setCount('minna1')} mẫu` },
        { key: 'minna', label: `Minna 26–50 · ${setCount('minna')}` },
        { key: 'n3', label: `N3 · ${setCount('n3')}` },
        { key: 'n2', label: `N2 · ${setCount('n2')}` },
      ];
    let activeItem = grammar.byId[progress.config.grammarItem];
    if (!activeItem || activeItem.group !== group.key) {
      activeItem = group.items.find((it) => !progress.grammarKnown(it.id)) || group.items[0];
      if (activeItem) progress.updateConfig({ grammarItem: activeItem.id }, { sync: false });
    }

    const lvNum = set === 'hsk1' ? 1 : set === 'hsk2' ? 2 : 3;
    const setTitle = isZh ? `CÁC BÀI HSK ${lvNum}` : `CÁC BÀI ${(setsList.find((s) => s.key === set)?.label || '').split(' · ')[0]}`;
    const lessons = grammar.sets[set] || [];

    const levelsHtml = `<div class="gz-levels" id="gz-levels" role="tablist" aria-label="Chọn cấp độ">
      ${setsList.map((s) => `<button type="button" role="tab" class="gz-lv ${s.key === set ? 'is-on' : ''}" data-gz-level="${s.key}" aria-selected="${s.key === set}">${s.label}</button>`).join('')}
    </div>`;

    const sideHtml = `<aside class="gz-side" id="gz-side">
      <div class="gz-side-hd">${esc(setTitle)}</div>
      <div class="gz-lessons">
        ${lessons.map((g) => {
          const isOpen = g.key === group.key;
          const kCount = knownCount(g.items);
          const shortLbl = lessonMainLabel(g).replace(/^HSK\s*\d+\s*·\s*/, '');
          return `<div class="gz-lesson ${isOpen ? 'is-open' : ''}">
            <button type="button" class="gz-lesson-btn" data-gz-lesson="${esc(g.key)}" aria-expanded="${isOpen}">
              <span class="flex items-center justify-between gap-2 w-full">
                <span class="font-semibold text-sm jp truncate">${esc(shortLbl)}</span>
                <span class="text-xs opacity-65 shrink-0">${kCount}/${g.items.length}</span>
              </span>
            </button>
            ${isOpen ? `<div class="gz-items">
              ${g.items.map((it) => {
                const isKnown = progress.grammarKnown(it.id);
                const isCur = activeItem && it.id === activeItem.id;
                return `<button type="button" class="gz-item ${isCur ? 'is-on' : ''}" data-gz-item="${esc(it.id)}">
                  <span class="gz-dot ${isKnown ? 'is-ok' : ''}" aria-hidden="true"></span>
                  <span class="jp truncate">${esc(it.pattern)}</span>
                </button>`;
              }).join('')}
              <button type="button" class="btn btn-outline btn-xs w-full mt-2 min-h-9" data-gz-quiz="${esc(g.key)}">Kiểm tra bài này</button>
            </div>` : ''}
          </div>`;
        }).join('')}
      </div>
    </aside>`;

    const mainHtml = `<div class="gz-main" id="gz-main">${activeItem ? patternHtml(activeItem, group) : ''}</div>`;

    gz.innerHTML = `${levelsHtml}<div class="gz-wrap">${sideHtml}${mainHtml}</div>`;
  }

  function selectZhItem(id) {
    const item = grammar.byId[id];
    if (!item) return;
    const g = grammar.byGroup[item.group];
    if (!g) return;
    if (Minna.router && Minna.router.param) history.replaceState(null, '', '#grammar');
    orderState = null;
    progress.updateConfig({ grammarSet: g.set, grammarGroup: g.key, grammarItem: id, _gramManual: true }, { sync: false });
    render();
  }

  function itemHtml(g) {
    const known = progress.grammarKnown(g.id);
    const examples = g.examples.map((ex, i) => `
      <li class="flex gap-2 items-start">
        <button class="btn btn-ghost btn-xs btn-square" data-say="${esc(g.id)}" data-ex="${i}" aria-label="Nghe câu ví dụ">🔊</button>
        <div>${exampleBodyHtml(ex)}</div>
      </li>`).join('');
    return `<details class="collapse collapse-arrow bg-base-100 shadow-sm border border-base-300 gram-item">
      <summary class="collapse-title">
        <span class="flex flex-wrap items-center gap-2">
          <span class="jp text-xl font-bold">${esc(g.pattern)}</span>
          ${known ? '<span class="badge badge-success badge-sm">Đã thuộc</span>' : ''}
        </span>
        <span class="block opacity-80 mt-1">${esc(g.meaning)}</span>
      </summary>
      <div class="collapse-content">
        ${g.form ? `<p class="mb-2"><span class="badge badge-ghost badge-sm mr-1">Cách ghép</span><span class="jp">${esc(g.form)}</span></p>` : ''}
        ${g.note ? `<div class="alert text-sm mb-3"><span>${esc(g.note)}</span></div>` : ''}
        <ul class="space-y-2 mb-3">${examples}</ul>
        <button class="btn btn-sm ${known ? 'btn-ghost' : 'btn-success'}" data-mark="${esc(g.id)}">${known ? 'Bỏ đánh dấu đã thuộc' : 'Đánh dấu đã thuộc ✓'}</button>
      </div>
    </details>`;
  }

  /* ---------- kiểm tra ---------- */

  function makeQuestion(item, pool) {
    const used = new Set([item.meaning]);
    const distractors = [];
    for (const other of shuffle(pool.slice())) {
      if (distractors.length >= OPTION_COUNT - 1) break;
      if (!used.has(other.meaning)) {
        used.add(other.meaning);
        distractors.push(other.meaning);
      }
    }
    return { id: item.id, options: shuffle([item.meaning, ...distractors]), picked: null };
  }

  function startQuiz() {
    const group = currentGroup();
    // Nhiễu lấy trong cùng nhóm trước, thiếu thì lấy cả bộ.
    const setItems = grammar.sets[group.set].flatMap((g) => g.items);
    const items = shuffle(group.items.slice()).slice(0, QUIZ_SIZE);
    quiz = {
      questions: items.map((it) => makeQuestion(it, group.items.length >= OPTION_COUNT * 2 ? group.items : setItems)),
      index: 0,
      finished: false,
    };
    byId('g-browse').hidden = true;
    byId('g-run').hidden = false;
    showQuestion();
  }

  function showQuestion() {
    const q = quiz.questions[quiz.index];
    const item = grammar.byId[q.id];
    const total = quiz.questions.length;
    byId('g-run').innerHTML = `
      <div class="flex items-center gap-3 mb-3">
        <progress class="progress progress-primary flex-1" value="${quiz.index}" max="${total}"></progress>
        <span class="text-sm opacity-70">${quiz.index + 1}/${total}</span>
      </div>
      <div class="card bg-base-100 shadow-md mb-4">
        <div class="card-body items-center text-center">
          <span class="badge badge-ghost badge-sm">${esc(grammar.byGroup[item.group].label)}</span>
          <div class="jp text-3xl font-bold my-2">${esc(item.pattern)}</div>
          <p class="opacity-70 text-sm">Mẫu ngữ pháp này nghĩa là gì?</p>
        </div>
      </div>
      <div class="qopts">
        ${q.options.map((opt, i) => `<button class="btn btn-outline" data-option="${i}"><kbd class="kbd kbd-sm">${i + 1}</kbd><span>${esc(opt)}</span></button>`).join('')}
      </div>
      <div id="g-explain" class="mt-4"></div>
      <div class="flex justify-between mt-4">
        <button class="btn btn-ghost" data-action="quit">Dừng kiểm tra</button>
        <button class="btn btn-primary" data-action="next" hidden>Câu tiếp (Enter) →</button>
      </div>`;
  }

  function pick(optionIndex) {
    const q = quiz.questions[quiz.index];
    if (q.picked !== null || !q.options[optionIndex]) return;
    q.picked = q.options[optionIndex];
    const item = grammar.byId[q.id];
    const correct = q.picked === item.meaning;
    progress.recordGrammarAnswer(q.id, correct);

    const run = byId('g-run');
    run.querySelectorAll('[data-option]').forEach((btn, i) => {
      btn.disabled = true;
      if (q.options[i] === item.meaning) btn.classList.replace('btn-outline', 'btn-success');
      else if (i === optionIndex) btn.classList.replace('btn-outline', 'btn-error');
    });
    const ex = item.examples[0];
    byId('g-explain').innerHTML = `<div class="alert ${correct ? 'alert-success' : 'alert-error'} alert-soft">
      <div>
        <div class="font-semibold">${correct ? 'Đúng rồi!' : 'Chưa đúng.'} ${esc(item.pattern)}: ${esc(item.meaning)}</div>
        ${ex ? `<div class="mt-1">${exampleBodyHtml(ex)}</div>` : ''}
      </div>
    </div>`;
    run.querySelector('[data-action=next]').hidden = false;
  }

  function next() {
    if (!quiz || quiz.finished) return;
    const q = quiz.questions[quiz.index];
    if (q.picked === null) return;
    quiz.index += 1;
    if (quiz.index >= quiz.questions.length) showResult();
    else showQuestion();
  }

  function showResult() {
    quiz.finished = true;
    const total = quiz.questions.length;
    const wrong = quiz.questions.filter((q) => q.picked !== grammar.byId[q.id].meaning);
    const score = total - wrong.length;
    const pct = Math.round((score / total) * 100);
    byId('g-run').innerHTML = `
      <div class="card bg-base-100 shadow-md">
        <div class="card-body items-center text-center">
          <div class="radial-progress text-primary" style="--value:${pct};--size:7rem" role="progressbar" aria-valuenow="${pct}">${score}/${total}</div>
          <h2 class="card-title mt-2">${pct >= 80 ? 'Giỏi lắm!' : pct >= 50 ? 'Khá tốt, ôn thêm chút nữa nhé.' : 'Cần ôn lại nhóm này.'}</h2>
          ${wrong.length ? `<ul class="text-left w-full mt-2 space-y-1">${wrong.map((q) => {
            const it = grammar.byId[q.id];
            return `<li><span class="jp font-semibold">${esc(it.pattern)}</span>: ${esc(it.meaning)}</li>`;
          }).join('')}</ul>` : ''}
          <div class="card-actions mt-3">
            <button class="btn btn-ghost" data-action="quit">Về danh sách</button>
            <button class="btn btn-primary" data-action="again">Kiểm tra lại</button>
          </div>
        </div>
      </div>`;
  }

  function quit() {
    quiz = null;
    byId('g-run').hidden = true;
    byId('g-run').innerHTML = '';
    byId('g-browse').hidden = false;
    render();
  }

  /* ---------- sự kiện ---------- */

  function init() {
    if (isZh) {
      byId('g-set').innerHTML = [
        '<button role="tab" class="tab" data-set="hsk1">HSK 1</button>',
        '<button role="tab" class="tab" data-set="hsk2">HSK 2</button>',
        '<button role="tab" class="tab" data-set="hsk3">HSK 3</button>',
        '<button role="tab" class="tab opacity-40" disabled title="Sắp ra mắt">HSK 4–9</button>',
      ].join('');
      const furiLabel = byId('g-furi').closest('label');
      if (furiLabel && furiLabel.lastChild) furiLabel.lastChild.textContent = ' Hiện pinyin trong câu ví dụ';
    }
    byId('g-furi').addEventListener('change', (e) => { progress.updateConfig({ furigana: e.target.checked }); render(); });
    byId('g-set').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-set]');
      if (!btn || !grammar.sets[btn.dataset.set]?.length) return;
      const first = grammar.sets[btn.dataset.set][0];
      if (isZh && Minna.router && Minna.router.param) history.replaceState(null, '', '#grammar');
      progress.updateConfig({ grammarSet: btn.dataset.set, grammarGroup: first.key, ...(isZh ? { _gramManual: true } : {}) }, { sync: false });
      render();
    });
    byId('g-chips').addEventListener('click', (e) => {
      const chip = e.target.closest('[data-group]');
      if (!chip) return;
      if (isZh && Minna.router && Minna.router.param) history.replaceState(null, '', '#grammar');
      progress.updateConfig({ grammarGroup: chip.dataset.group, ...(isZh ? { _gramManual: true } : {}) }, { sync: false });
      render();
    });
    byId('g-onlyU').addEventListener('change', (e) => { onlyUnknown = e.target.checked; render(); });
    byId('g-quiz').addEventListener('click', startQuiz);
    byId('g-list').addEventListener('click', (e) => {
      const mark = e.target.closest('[data-mark]');
      if (mark) {
        const id = mark.dataset.mark;
        progress.setGrammarKnown(id, !progress.grammarKnown(id));
        render();
        return;
      }
      const say = e.target.closest('[data-say]');
      if (say) {
        const ex = grammar.byId[say.dataset.say].examples[Number(say.dataset.ex)];
        if (ex) speakGrammar(lang ? lang.getCode() : 'ja', ex[0]);
      }
    });
    byId('g-run').addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      if (btn.dataset.option !== undefined) return pick(Number(btn.dataset.option));
      const action = btn.dataset.action;
      if (action === 'next') next();
      else if (action === 'quit') quit();
      else if (action === 'again') startQuiz();
    });

    const gz = byId('gz');
    if (gz) {
      gz.addEventListener('click', (e) => {
        const lvBtn = e.target.closest('[data-gz-level]');
        if (lvBtn) {
          const setKey = lvBtn.dataset.gzLevel;
          const first = grammar.sets[setKey]?.[0];
          if (!first) return;
          const firstItem = first.items.find((it) => !progress.grammarKnown(it.id)) || first.items[0];
          if (Minna.router && Minna.router.param) history.replaceState(null, '', '#grammar');
          orderState = null;
          progress.updateConfig({ grammarSet: setKey, grammarGroup: first.key, grammarItem: firstItem ? firstItem.id : '', _gramManual: true }, { sync: false });
          render();
          return;
        }
        const lesBtn = e.target.closest('[data-gz-lesson]');
        if (lesBtn) {
          const g = grammar.byGroup[lesBtn.dataset.gzLesson];
          if (!g) return;
          const nextItem = g.items.find((it) => !progress.grammarKnown(it.id)) || g.items[0];
          if (nextItem) selectZhItem(nextItem.id);
          return;
        }
        const itemBtn = e.target.closest('[data-gz-item]');
        if (itemBtn) { selectZhItem(itemBtn.dataset.gzItem); return; }
        const knownBtn = e.target.closest('[data-gz-known]');
        if (knownBtn) {
          const id = knownBtn.dataset.gzKnown;
          progress.setGrammarKnown(id, !progress.grammarKnown(id));
          render();
          return;
        }
        const quizBtn = e.target.closest('[data-gz-quiz]');
        if (quizBtn) { startQuiz(); return; }
        const sayBtn = e.target.closest('[data-gz-say]');
        if (sayBtn) {
          speakGrammarSentence(sayBtn.dataset.gzSay, !!sayBtn.dataset.slow);
          return;
        }
        const prevBtn = e.target.closest('[data-gz-prev]');
        if (prevBtn) { selectZhItem(prevBtn.dataset.gzPrev); return; }
        const nextBtn = e.target.closest('[data-gz-next]');
        if (nextBtn) { selectZhItem(nextBtn.dataset.gzNext); return; }

        if (!orderState) return;
        const item = grammar.byId[orderState.itemId];
        const ords = item && item.detail && item.detail.ord;
        if (!ords || !ords.length) return;
        const tileBtn = e.target.closest('[data-gz-tile]');
        if (tileBtn) {
          const tileIdx = Number(tileBtn.dataset.gzTile);
          const tile = orderState.pool.find((t) => t.i === tileIdx);
          if (tile && !orderState.picked.some((p) => p.i === tile.i)) {
            orderState.picked.push(tile);
            orderState.result = null;
            render();
          }
          return;
        }
        const backBtn = e.target.closest('[data-gz-back]');
        if (backBtn) {
          orderState.picked.splice(Number(backBtn.dataset.gzBack), 1);
          orderState.result = null;
          render();
          return;
        }
        if (e.target.closest('[data-gz-check]')) {
          const ord = ords[orderState.idx];
          const ok = zhseg ? zhseg.checkOrder(orderState.picked, ord) : false;
          orderState.result = ok ? 'ok' : 'bad';
          if (ok) speakGrammar(lang ? lang.getCode() : 'zh', ord[1]);
          render();
          return;
        }
        if (e.target.closest('[data-gz-redo]')) {
          orderState.picked = [];
          orderState.result = null;
          render();
          return;
        }
        if (e.target.closest('[data-gz-other]')) {
          initOrderState(item, orderState.idx + 1);
          render();
        }
      });
      gz.addEventListener('change', (e) => {
        if (e.target.id === 'gz-furi') {
          progress.updateConfig({ furigana: e.target.checked });
          render();
        }
      });
    }
  }

  function onKey(e) {
    if (!quiz && Minna.router && Minna.router.param === 'listen') {
      if (isZh && Minna.views.listenZh && Minna.views.listenZh.onKey) Minna.views.listenZh.onKey(e);
      else if (!isZh && Minna.views.listenJa && Minna.views.listenJa.onKey) Minna.views.listenJa.onKey(e);
      return;
    }
    if (!quiz && (!Minna.router || Minna.router.param !== 'listen')) {
      const tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        const curId = progress.config.grammarItem;
        const nb = grammar.neighbors && curId ? grammar.neighbors(curId) : null;
        const target = e.key === 'ArrowLeft' ? (nb && nb.prev) : (nb && nb.next);
        if (target) { e.preventDefault(); selectZhItem(target.id); }
      }
      return;
    }
    if (!quiz || quiz.finished) return;
    if (Minna.ui.components.isSpeakKey(e)) {
      const ex = grammar.byId[quiz.questions[quiz.index].id].examples[0];
      if (ex) speakGrammar(lang ? lang.getCode() : 'ja', ex[0]);
      return;
    }
    if (/^[1-4]$/.test(e.key)) pick(Number(e.key) - 1);
    else if (e.key === 'Enter') { e.preventDefault(); next(); }
  }

  Minna.views.grammar = { init, render, onKey };
})(window.Minna);
