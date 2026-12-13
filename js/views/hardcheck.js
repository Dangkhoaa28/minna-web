/**
 * Phiên "Kiểm tra từ khó" (chế độ tiếng Trung):
 * Hỏi đúng vào lỗi hay mắc của từng từ, không gọi progress.grade, không đổi lịch ôn.
 */
(function (Minna) {
  'use strict';

  const { byId, todayKey, escapeHtml: esc } = Minna.core.utils;
  const { progress, vocab } = Minna.core;
  const { speak, tonedPinyinHtml, isSpeakKey } = Minna.ui.components;

  const TONE_VOWELS = {
    a: ['ā', 'á', 'ǎ', 'à'],
    e: ['ē', 'é', 'ě', 'è'],
    i: ['ī', 'í', 'ǐ', 'ì'],
    o: ['ō', 'ó', 'ǒ', 'ò'],
    u: ['ū', 'ú', 'ǔ', 'ù'],
    ü: ['ǖ', 'ǘ', 'ǚ', 'ǜ'],
  };
  const CHAR_TO_BASE = {};
  for (const [base, arr] of Object.entries(TONE_VOWELS)) {
    arr.forEach((ch, idx) => { CHAR_TO_BASE[ch] = [base, idx + 1]; });
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function sampleOthers(excludeId, count, filterFn) {
    const pool = vocab.all.filter((w) => w.id !== excludeId && (!filterFn || filterFn(w)));
    const out = [];
    const used = new Set();
    let guard = 0;
    while (out.length < count && guard < 200 && pool.length) {
      guard += 1;
      const w = pool[Math.floor(Math.random() * pool.length)];
      if (!used.has(w.id)) {
        used.add(w.id);
        out.push(w);
      }
    }
    return out;
  }

  /** Sinh 4 biến thể khác thanh của một pinyin để hỏi lỗi Sai thanh. */
  function makeToneOptions(py) {
    const raw = String(py || '').split(/[,/]/)[0].trim();
    const chars = [...raw];
    let targetIdx = -1;
    let baseVowel = '';
    for (let i = 0; i < chars.length; i++) {
      const low = chars[i].toLowerCase();
      if (CHAR_TO_BASE[low]) {
        targetIdx = i;
        baseVowel = CHAR_TO_BASE[low][0];
        break;
      }
    }
    if (targetIdx < 0) {
      for (let i = 0; i < chars.length; i++) {
        const low = chars[i].toLowerCase();
        if (TONE_VOWELS[low]) {
          targetIdx = i;
          baseVowel = low;
          break;
        }
      }
    }
    if (targetIdx < 0 || !TONE_VOWELS[baseVowel]) {
      const others = sampleOthers('', 3, (w) => w.reading && w.reading !== raw).map((w) => w.reading);
      return shuffle([raw, ...others]).slice(0, 4);
    }
    const set = new Set([raw]);
    for (const v of TONE_VOWELS[baseVowel]) {
      const copy = chars.slice();
      copy[targetIdx] = v;
      set.add(copy.join(''));
    }
    if (set.size < 4) {
      for (const w of sampleOthers('', 5, (x) => x.reading && !set.has(x.reading))) {
        set.add(w.reading);
        if (set.size >= 4) break;
      }
    }
    return shuffle([...set].slice(0, 4));
  }

  function makeCharQuestion(word, confused) {
    const opts = new Set([word.kanji]);
    if (confused && confused !== word.kanji) opts.add(confused);
    for (const w of sampleOthers(word.id, 6, (x) => x.kanji && !opts.has(x.kanji))) {
      opts.add(w.kanji);
      if (opts.size >= 4) break;
    }
    return {
      qType: 'char',
      prompt: 'Chọn chữ Hán đúng:',
      titleHtml: `<div class="text-xl font-bold">${esc(word.meaning)}</div><div class="text-base mt-1">${tonedPinyinHtml ? tonedPinyinHtml(word.reading) : esc(word.reading)}</div>`,
      options: shuffle([...opts]),
      answer: word.kanji,
      say: false,
    };
  }

  function makeToneQuestion(word) {
    const ans = String(word.reading || '').split(/[,/]/)[0].trim();
    return {
      qType: 'tone',
      prompt: 'Nghe và chọn pinyin đúng thanh điệu:',
      titleHtml: `<div class="jp text-4xl font-bold">${esc(word.kanji || word.reading)}</div><button type="button" class="btn btn-sm btn-outline mt-2" data-hc-say>🔊 Nghe lại <kbd class="kbd kbd-xs">A</kbd></button>`,
      options: makeToneOptions(ans),
      answer: ans,
      say: true,
    };
  }

  function makeReadQuestion(word) {
    const ans = word.reading;
    const opts = new Set([ans]);
    for (const w of sampleOthers(word.id, 6, (x) => x.reading && !opts.has(x.reading))) {
      opts.add(w.reading);
      if (opts.size >= 4) break;
    }
    return {
      qType: 'read',
      prompt: 'Chọn cách đọc pinyin đúng:',
      titleHtml: `<div class="jp text-4xl font-bold">${esc(word.kanji || word.reading)}</div><div class="text-sm opacity-75 mt-1">${esc(word.meaning)}</div>`,
      options: shuffle([...opts]),
      answer: ans,
      say: false,
    };
  }

  function makeMeaningQuestion(word) {
    const opts = new Set([word.meaning]);
    for (const w of sampleOthers(word.id, 6, (x) => x.meaning && !opts.has(x.meaning))) {
      opts.add(w.meaning);
      if (opts.size >= 4) break;
    }
    return {
      qType: 'meaning',
      prompt: 'Chọn nghĩa đúng của từ sau:',
      titleHtml: `<div class="jp text-4xl font-bold">${esc(word.kanji || word.reading)}</div><div class="text-base mt-1">${tonedPinyinHtml ? tonedPinyinHtml(word.reading) : esc(word.reading)}</div><button type="button" class="btn btn-sm btn-outline mt-2" data-hc-say>🔊 Nghe <kbd class="kbd kbd-xs">A</kbd></button>`,
      options: shuffle([...opts]),
      answer: word.meaning,
      say: true,
    };
  }

  function buildQuestion(item) {
    const word = vocab.byId[item.id];
    if (!word) return null;
    if (item.kind === 'char' && word.kanji) return { item, word, ...makeCharQuestion(word, item.x) };
    if (item.kind === 'tone') return { item, word, ...makeToneQuestion(word) };
    if (item.kind === 'read') return { item, word, ...makeReadQuestion(word) };
    return { item, word, ...makeMeaningQuestion(word) };
  }

  let hc = null;

  function start(items) {
    const list = (items || []).map(buildQuestion).filter(Boolean);
    if (!list.length) return false;
    hc = {
      queue: shuffle(list),
      total: list.length,
      done: 0,
      right: 0,
      seen: {},
      fixed: [],
      answered: null,
    };
    return true;
  }

  function isActive() {
    return Boolean(hc);
  }

  function clear() {
    hc = null;
  }

  function answer(optIdx) {
    if (!hc || hc.answered || !hc.queue.length) return;
    const q = hc.queue[0];
    const picked = q.options[optIdx];
    const ok = picked === q.answer;
    if (!hc.seen[q.word.id]) {
      hc.seen[q.word.id] = true;
      if (ok) {
        hc.right += 1;
        const res = progress.recordCorrect ? progress.recordCorrect(q.word.id) : { fixed: false };
        if (res && res.fixed) hc.fixed.push(q.word.id);
      } else if (progress.recordMistake) {
        progress.recordMistake(q.word.id, q.item.kind, q.item.x);
      }
    }
    if (ok) hc.done += 1;
    hc.answered = { ok, picked };
    render();
  }

  function next() {
    if (!hc || !hc.answered) return;
    const q = hc.queue.shift();
    if (!hc.answered.ok) hc.queue.push(q);
    hc.answered = null;
    if (!hc.queue.length) {
      const result = { day: todayKey(), right: hc.right, total: hc.total, fixed: hc.fixed.slice() };
      hc = null;
      if (Minna.views.today && Minna.views.today.setHardResult) {
        Minna.views.today.setHardResult(result);
      }
      Minna.router.go('today');
      return;
    }
    render();
    const cur = hc.queue[0];
    if (cur && cur.say) speak(cur.word);
  }

  function render() {
    if (!hc || !hc.queue.length) return;
    const q = hc.queue[0];
    byId('s-title').textContent = 'Kiểm tra từ khó';
    byId('s-count').hidden = false;
    byId('s-count').textContent = `${Math.min(hc.done + 1, hc.total)}/${hc.total}`;
    const kp = byId('s-kp');
    if (kp) kp.hidden = true;

    const optsHtml = q.options.map((opt, i) => {
      let cls = 'btn-outline';
      if (hc.answered) {
        if (opt === q.answer) cls = 'btn-success';
        else if (opt === hc.answered.picked && !hc.answered.ok) cls = 'btn-error';
      }
      const labelHtml = q.qType === 'char'
        ? `<span class="jp text-2xl font-bold">${esc(opt)}</span>`
        : `<span class="font-semibold">${esc(opt)}</span>`;
      return `<button type="button" class="btn ${cls} h-auto min-h-12 py-2.5 px-3 justify-between" data-hc-opt="${i}" ${hc.answered ? 'disabled' : ''}>
        ${labelHtml}
        <kbd class="kbd kbd-xs">${i + 1}</kbd>
      </button>`;
    }).join('');

    byId('s-stage').innerHTML = `
      <div class="guided-stage">
        <div class="card bg-base-100 shadow-md">
          <div class="card-body items-center text-center">
            <p class="text-xs font-semibold uppercase tracking-wide opacity-60">${esc(q.prompt)}</p>
            <div class="my-2">${q.titleHtml}</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full mt-2">${optsHtml}</div>
            ${hc.answered ? `
              <div class="alert ${hc.answered.ok ? 'alert-success' : 'alert-warning'} mt-4 w-full text-left">
                <span>${hc.answered.ok ? '✓ Chính xác!' : `✕ Chưa đúng. Đáp án đúng: <b>${esc(q.answer)}</b>`}</span>
              </div>
              <button type="button" class="btn btn-primary btn-block mt-3" data-hc-next>Tiếp →</button>
            ` : ''}
          </div>
        </div>
      </div>`;
    byId('s-btns').innerHTML = '';
  }

  function onKey(e) {
    if (!hc || !hc.queue.length) return false;
    const q = hc.queue[0];
    if (isSpeakKey(e)) {
      speak(q.word);
      return true;
    }
    if (!hc.answered && ['1', '2', '3', '4'].includes(e.key)) {
      const idx = Number(e.key) - 1;
      if (idx < q.options.length) answer(idx);
      return true;
    }
    if (hc.answered && (e.key === 'Enter' || e.key === 'ArrowRight')) {
      e.preventDefault();
      next();
      return true;
    }
    return true;
  }

  Minna.views.hardcheck = { start, isActive, clear, render, answer, next, onKey, makeToneOptions };
})(window.Minna);
