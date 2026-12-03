/** Trang "Ngữ pháp": xem mẫu câu theo bài (Minna 1–50) hoặc theo phần (N3, N2), đánh dấu đã thuộc, kiểm tra nhanh. */
(function (Minna) {
  'use strict';

  const { furigana, pinyinRuby, byId, shuffle, escapeHtml: esc } = Minna.core.utils;
  const { progress, grammar, lang } = Minna.core;
  const { speak } = Minna.ui.components;
  const isZh = lang && lang.getCode() === 'zh';

  const OPTION_COUNT = 4;
  const QUIZ_SIZE = 10;
  let onlyUnknown = false;
  let quiz = null;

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
    const gTabs = byId('g-tabs');
    const lHost = byId('g-listen-host');
    const liInner = byId('li-inner');
    const vListen = byId('v-listen');
    if (isZh && gTabs) {
      gTabs.hidden = false;
      const onListen = param === 'listen';
      gTabs.querySelectorAll('[data-gtab]').forEach((t) => {
        const on = (t.dataset.gtab === 'listen') === onListen;
        t.classList.toggle('tab-active', on);
        t.setAttribute('aria-selected', String(on));
      });
      if (onListen && lHost && liInner) {
        byId('g-browse').hidden = true;
        byId('g-run').hidden = true;
        lHost.hidden = false;
        if (liInner.parentElement !== lHost) lHost.appendChild(liInner);
        Minna.views.listen.render();
        return;
      }
      if (lHost) lHost.hidden = true;
      if (liInner && vListen && liInner.parentElement !== vListen) vListen.appendChild(liInner);
      byId('g-browse').hidden = !!quiz;
    }
    if (quiz) return;
    const activeParam = param || (Minna.router && Minna.router.current === 'grammar' ? Minna.router.param : '');
    if (isZh && activeParam && /^\d+$/.test(activeParam)) {
      const cur = Number(activeParam);
      const lv = Math.floor(cur / 1000);
      const num = cur % 1000;
      const gKey = `hsk${lv}-${num}`;
      if (grammar.byGroup[gKey]) {
        progress.updateConfig({ grammarSet: `hsk${lv}`, grammarGroup: gKey });
      }
    } else if (isZh && Minna.core.learnflow && !activeParam) {
      const cur = Minna.core.learnflow.currentLesson();
      if (cur && cur < 4000) {
        const lv = Math.floor(cur / 1000);
        const num = cur % 1000;
        const gKey = `hsk${lv}-${num}`;
        if (grammar.byGroup[gKey] && !progress.config._gramManual) {
          progress.updateConfig({ grammarSet: `hsk${lv}`, grammarGroup: gKey });
        }
      }
    }
    const group = currentGroup();
    const set = group.set;

    const furiOn = progress.config.furigana !== false;
    document.body.classList.toggle('furi-off', !furiOn);
    byId('g-furi').checked = furiOn;

    document.querySelectorAll('#g-set [data-set]').forEach((btn) => {
      const on = btn.dataset.set === set;
      btn.classList.toggle('tab-active', on);
      btn.setAttribute('aria-selected', String(on));
    });

    byId('g-chips').innerHTML = grammar.sets[set].map((g) => {
      const on = g.key === group.key;
      return `<button class="btn btn-sm ${on ? 'btn-primary' : 'btn-soft'}" data-group="${g.key}" aria-pressed="${on}">${esc(g.label.replace(/^N[23] · /, ''))}<small>${knownCount(g.items)}/${g.items.length}</small></button>`;
    }).join('');

    const items = group.items.filter((g) => !onlyUnknown || !progress.grammarKnown(g.id));
    byId('g-count').textContent = `${group.label}: đã thuộc ${knownCount(group.items)}/${group.items.length} mẫu`;
    byId('g-list').innerHTML = items.length
      ? items.map(itemHtml).join('')
      : '<p class="opacity-70 py-6 text-center">Bạn đã thuộc hết các mẫu trong nhóm này.</p>';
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
      progress.updateConfig({ grammarSet: btn.dataset.set, grammarGroup: first.key, ...(isZh ? { _gramManual: true } : {}) });
      render();
    });
    byId('g-chips').addEventListener('click', (e) => {
      const chip = e.target.closest('[data-group]');
      if (!chip) return;
      if (isZh && Minna.router && Minna.router.param) history.replaceState(null, '', '#grammar');
      progress.updateConfig({ grammarGroup: chip.dataset.group, ...(isZh ? { _gramManual: true } : {}) });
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
        if (ex) speak({ kanji: ex[0], reading: ex[0] });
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
  }

  function onKey(e) {
    if (!quiz || quiz.finished) return;
    if (Minna.ui.components.isSpeakKey(e)) {
      const ex = grammar.byId[quiz.questions[quiz.index].id].examples[0];
      if (ex) speak({ kanji: ex[0], reading: ex[0] });
      return;
    }
    if (/^[1-4]$/.test(e.key)) pick(Number(e.key) - 1);
    else if (e.key === 'Enter') { e.preventDefault(); next(); }
  }

  Minna.views.grammar = { init, render, onKey };
})(window.Minna);
