/** Các khối giao diện dùng lại giữa nhiều trang. */
(function (Minna) {
  'use strict';

  const { escapeHtml: esc } = Minna.core.utils;
  const { vocab, progress, lang } = Minna.core;
  const isZh = lang && lang.getCode() === 'zh';

  /** Bọc từng chữ Hán có trong HANZI_ZH bằng nút bấm mở chi tiết chữ. */
  function clickableHanzi(word) {
    const text = typeof word === 'string' ? word : ((word && (word.kanji || word.reading)) || '');
    if (!isZh || !window.HANZI_ZH) return esc(text);
    return [...text].map((ch) => (window.HANZI_ZH[ch]
      ? `<button type="button" class="hanzi-char-btn" data-hanzi-char="${esc(ch)}" title="Xem chi tiết chữ ${esc(ch)}">${esc(ch)}</button>`
      : esc(ch))).join('');
  }

  let hanziModalPanel = null;
  function openHanziModal(ch) {
    if (!ch || typeof document === 'undefined' || !Minna.ui.KanjiPanel) return;
    let dlg = document.getElementById('hanzi-modal');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'hanzi-modal';
      dlg.className = 'modal';
      dlg.innerHTML = `<div class="modal-box max-w-lg">
        <form method="dialog"><button class="btn btn-sm btn-circle btn-ghost absolute right-2 top-2" aria-label="Đóng">✕</button></form>
        <div id="hanzi-modal-body" class="kp p-0"></div>
      </div>
      <form method="dialog" class="modal-backdrop"><button>close</button></form>`;
      document.body.appendChild(dlg);
      hanziModalPanel = new Minna.ui.KanjiPanel(document.getElementById('hanzi-modal-body'), { title: 'Chi tiết chữ Hán' });
    }
    hanziModalPanel.show({ kanji: ch });
    if (dlg.showModal) dlg.showModal();
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-hanzi-char]');
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      openHanziModal(btn.dataset.hanziChar);
    });
  }

  /** Mặt trước thẻ: kanji to + cách đọc nhỏ (hoặc chỉ kana nếu không có kanji). */
  function japaneseFace(word) {
    if (!word.kanji) return `<div class="big jp">${esc(word.reading)}</div>`;
    return `<div class="big jp">${esc(word.kanji)}</div><div class="kana jp">${esc(word.reading)}</div>`;
  }

  /** Mặt sau thẻ: hình (nếu có và đang bật), kanji nhỏ, cách đọc, và nghĩa (tùy chọn). */
  function answerFace(word, { showMeaning = true, pic = true } = {}) {
    const picHtml = pic ? vocabPic(word, { size: 72 }) : '';
    const kanji = word.kanji ? `<div class="kana jp top">${isZh ? clickableHanzi(word) : esc(word.kanji)}</div>` : '';
    const meaning = showMeaning ? `<div class="vi">${esc(word.meaning)}</div>` : '';
    return `${picHtml}${kanji}<div class="big jp sm">${esc(word.reading)}</div>${meaning}`;
  }

  /**
   * HTML của một thẻ lật.
   * @param {object} o  { id, front, back, tag, hint, flipped, stamped }
   */
  function flashcard({ id, front, back, tag = '', hint = 'Bấm để lật', flipped = false, stamped = false }) {
    const stamp = '<span class="stamp">Đã<br>thuộc</span>';
    const classes = ['card3d', flipped && 'flip', stamped && 'known'].filter(Boolean).join(' ');
    const badge = `<span class="tag badge badge-ghost badge-sm">${esc(tag)}</span>`;
    return `<div class="${classes}" id="${id}" role="button" tabindex="0" aria-label="Thẻ từ, bấm để lật">
      <div class="face front">${stamp}${badge}${front}<span class="hint">${esc(hint)}</span></div>
      <div class="face back">${stamp}${badge}${back}</div>
    </div>`;
  }

  /** Gắn vuốt trái/phải trên màn hình cảm ứng. */
  function onSwipe(el, handler) {
    let startX = null;
    el.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
    el.addEventListener('touchend', (e) => {
      if (startX === null) return;
      const dx = e.changedTouches[0].clientX - startX;
      startX = null;
      if (Math.abs(dx) > 50) {
        e.preventDefault();
        handler(dx < 0 ? 1 : -1);
      }
    });
  }

  /**
   * Ô chọn bài theo cấp độ: tab N5 / N4 / N3 / N2, lưới bài của cấp đang mở, nút chọn cả cấp.
   * @param {number[]} selected  các bài đang chọn
   * @param {'new'|'known'} subtitle  hiện số từ mới còn lại, hoặc số từ đã thuộc
   */
  function lessonChips(selected, subtitle) {
    const level = activeLevel(selected);
    const group = vocab.groups.find((g) => g.key === level) || vocab.groups[0];

    const tabs = vocab.groups.map((g) => {
      const count = g.lessons.filter((l) => selected.includes(l)).length;
      const on = g.key === group.key;
      return `<button role="tab" class="tab gap-1 ${on ? 'tab-active' : ''}" data-level="${g.key}" aria-selected="${on}" title="${esc(g.desc)}">
        ${esc(g.name)}${count ? `<span class="badge badge-primary badge-xs">${count}</span>` : ''}
      </button>`;
    }).join('');

    const chips = group.lessons.map((lesson) => {
      const words = vocab.byLesson[lesson];
      const counts = progress.countByStatus(words);
      const done = subtitle === 'new' ? words.length - counts.new : counts.known;
      const sub = subtitle === 'new'
        ? (counts.new ? `${counts.new} từ mới` : 'đã học hết')
        : `${counts.known}/${words.length}`;
      const on = selected.includes(lesson);
      const name = vocab.label(lesson);
      return `<button class="btn btn-sm ${on ? 'btn-primary' : 'btn-soft'}" data-lesson="${lesson}" aria-pressed="${on}">
        <span>${esc(name)}</span><small>${sub}</small>
        <progress class="progress ${on ? '' : 'progress-success'}" value="${done}" max="${words.length}" aria-hidden="true"></progress>
      </button>`;
    }).join('');

    const picked = [...selected].sort((x, y) => x - y).map(vocab.label);
    const summary = picked.length
      ? `Đang chọn ${picked.length} bài: ${esc(picked.slice(0, 6).join(', '))}${picked.length > 6 ? '…' : ''}`
      : 'Chưa chọn bài nào';

    return `<div class="flex flex-wrap items-center gap-2 mb-2">
        <div role="tablist" class="tabs tabs-box">${tabs}</div>
        <span class="text-sm opacity-70 hidden sm:inline">${esc(group.desc)}</span>
        <span class="flex-1"></span>
        <button class="btn btn-ghost btn-sm" data-pick="all">Chọn cả ${esc(group.name)}</button>
        <button class="btn btn-ghost btn-sm" data-pick="none">Bỏ chọn ${esc(group.name)}</button>
      </div>
      <div class="lesson-grid" role="group" aria-label="Các bài ${esc(group.name)}">${chips}</div>
      <p class="text-sm opacity-70 mt-2">${summary}</p>`;
  }

  /** Cấp độ đang mở: cấp đã lưu, hoặc cấp của bài đầu tiên đang chọn. */
  function activeLevel(selected) {
    const saved = progress.config.lessonLevel;
    if (vocab.groups.some((g) => g.key === saved)) return saved;
    const first = selected.length ? vocab.groupOf(Math.min(...selected)) : null;
    return (first || vocab.groups[0]).key;
  }

  /**
   * Gắn sự kiện cho ô chọn bài.
   * @param {HTMLElement} container
   * @param {string} configKey  learnLessons | quizLessons | cardLessons
   * @param {Function} onChange  gọi lại sau mỗi thay đổi (để vẽ lại trang)
   */
  function bindLessonChips(container, configKey, onChange) {
    container.addEventListener('click', (e) => {
      const tab = e.target.closest('[data-level]');
      const chip = e.target.closest('[data-lesson]');
      const pick = e.target.closest('[data-pick]');
      if (tab) {
        progress.updateConfig({ lessonLevel: tab.dataset.level });
      } else if (chip) {
        progress.toggleLesson(configKey, Number(chip.dataset.lesson));
      } else if (pick) {
        const group = vocab.groups.find((g) => g.key === activeLevel(progress.config[configKey]));
        const rest = progress.config[configKey].filter((l) => !group.lessons.includes(l));
        const next = pick.dataset.pick === 'all' ? [...rest, ...group.lessons] : rest;
        progress.updateConfig({ [configKey]: next.sort((x, y) => x - y) });
      } else {
        return;
      }
      onChange();
    });
  }

  /** Biểu đồ cột HTML đơn giản. data: [[nhãn, giá trị], ...] */
  function barChart(container, data) {
    const max = Math.max(1, ...data.map(([, v]) => v));
    container.innerHTML = data.map(([label, value, tip], i) => `
      <div data-bar="${i}" title="${esc(tip || `${label}: ${value}`)}" data-tip="${esc(tip || `${label}: ${value}`)}" tabindex="0">
        <b>${value || ''}</b><i style="height:${(value / max) * 100}%"></i><span>${esc(label)}</span>
      </div>`).join('');
  }

  const GRADE_BUTTONS = [
    { label: 'Quên', cls: 'btn-error', tip: 'Không nhớ ra' },
    { label: 'Khó', cls: 'btn-warning', tip: 'Nhớ ra nhưng rất vất vả' },
    { label: 'Nhớ', cls: 'btn-success', tip: 'Nhớ ra sau khi nghĩ một chút' },
    { label: 'Rất dễ', cls: 'btn-info', tip: 'Nhớ ngay lập tức' },
  ];

  /**
   * Bốn nút chấm điểm kiểu FSRS (Quên / Khó / Nhớ / Rất dễ, phím 1–4), mỗi nút ghi thời gian ôn tiếp FSRS tính ra.
   * `failed`: thẻ đã quên trong phiên này, lịch không đổi nữa nên không ghi thời gian.
   */
  function gradeButtons(card, { failed = false } = {}) {
    const { srs } = Minna.core;
    const now = Date.now();
    // Thẻ đã chấm "Quên" trong phiên này: mức chấm tiếp theo không còn quyết định lịch nữa.
    // - Từ mới: chấm Khó / Nhớ / Rất dễ đều được lưu như "Khó".
    // - Từ đã học: lịch đã hạ ngay lần quên đầu, giữ nguyên hẹn ôn lại đó.
    const failedText = !failed ? ''
      : card ? `ôn lại sau ${srs.formatInterval(Math.max(0, srs.dueTime(card) - now) / 86400000)}`
        : srs.formatInterval(srs.nextInterval(null, srs.Grade.HARD, now));
    const hint = (g) => {
      if (g === srs.Grade.AGAIN) return card && !failed ? `ôn lại sau ${srs.formatInterval(srs.nextInterval(card, g, now))}` : 'học lại ngay';
      return failed ? failedText : srs.formatInterval(srs.nextInterval(card, g, now));
    };
    const buttons = srs.GRADES.map((g) => {
      const b = GRADE_BUTTONS[g];
      return `<button class="btn ${b.cls} h-auto min-h-14 py-2 px-1 flex-col gap-0" data-grade="${g}" title="${b.tip}">
        <span>${b.label} <kbd class="kbd kbd-xs">${g + 1}</kbd></span><small class="font-normal opacity-80 text-xs">${hint(g)}</small></button>`;
    }).join('');
    const note = failed
      ? `<p class="text-xs opacity-70 text-center mt-2">Bạn vừa quên thẻ này trong phiên nên ${card
        ? 'lịch ôn đã được hạ xuống; chấm mức nào cũng giữ hẹn ôn lại này'
        : `chấm mức nào cũng được tính là "Khó" (ôn lại sau ${failedText})`}.</p>`
      : '';
    return `<div class="grid grid-cols-2 sm:grid-cols-4 gap-2">${buttons}</div>${note}${memoryLine(card)}`;
  }

  /** Một dòng tóm tắt trí nhớ FSRS của thẻ: độ bền, độ khó, khả năng nhớ. */
  function memoryLine(card) {
    const m = Minna.core.srs.memory(card);
    if (!m) return '';
    const fmt = (x) => x.toLocaleString('vi-VN', { maximumFractionDigits: 1 });
    return `<p class="text-xs opacity-70 text-center mt-2" title="Theo thuật toán FSRS">
      Độ bền trí nhớ ${Minna.core.srs.formatInterval(m.s)} · Độ khó ${fmt(m.d)}/10 · Khả năng nhớ lúc này ${Math.round(m.r * 100)}%</p>`;
  }

  /** Khung trống / thông báo lớn ở giữa vùng thẻ. `inner` là HTML đã được thoát. */
  function emptyState(inner) {
    return `<div class="card bg-base-100 border-2 border-dashed border-base-300 w-full max-w-[620px] min-h-56">
      <div class="card-body items-center justify-center text-center">${inner}</div>
    </div>`;
  }

  /** Phím A (không kèm Ctrl/Cmd/Alt) để phát âm. */
  function isSpeakKey(e) {
    return (e.key === 'a' || e.key === 'A') && !e.ctrlKey && !e.metaKey && !e.altKey;
  }

  const TONE_NAMES = { 1: 'Thanh 1 (đỏ)', 2: 'Thanh 2 (cam)', 3: 'Thanh 3 (xanh lá)', 4: 'Thanh 4 (xanh dương)', 5: 'Thanh nhẹ (xám)' };

  /** Tô màu pinyin theo thanh điệu (1 đỏ, 2 cam, 3 xanh lá, 4 xanh dương, 5 xám). */
  function tonedPinyinHtml(py) {
    const { pinyin } = Minna.core;
    const raw = String(py || '').trim();
    if (!raw) return '—';
    if (!pinyin || !pinyin.toneOf) return esc(raw);
    return raw.split(/(\s*[,;/]\s*|\s+)/).map((part) => {
      if (!part || /^[\s,;/]+$/.test(part)) return esc(part);
      const t = pinyin.toneOf(part);
      return `<span class="py-tone py-t${t}" title="${TONE_NAMES[t] || ''}">${esc(part)}</span>`;
    }).join('');
  }

  let currentAudio = null;

  /** Đường dẫn MP3 phát âm từ tiếng Nhật (giọng Microsoft như câu ví dụ) theo WORD_AUDIO, không có thì null. */
  function wordAudioUrl(reading) {
    const text = String(reading || '').replace(/\[[^\]]*\]|[～－]/g, '').trim();
    if (!text) return null;
    return manifestUrl(window.WORD_AUDIO, wordSets, 'ja', text);
  }

  /** Trả về đường dẫn mp3 cho từ: ja theo WORD_AUDIO, zh mp3 người thật theo AUDIO_ZH; không có thì null. */
  function resolveAudioSrc(word) {
    const { lang, pinyin } = Minna.core;
    if (word && lang && lang.getCode() === 'ja') return wordAudioUrl(word.reading);
    if (!word || !lang || lang.getCode() !== 'zh' || !window.AUDIO_ZH) return null;
    const text = String(word.kanji || word.reading || '').replace(/\[[^\]]*\]|[～－]/g, '').trim();
    if (!text) return null;
    const A = window.AUDIO_ZH;
    if (A.words && A.words[text]) return encodeURI(`audio/zh/hsk/cmn-${text}.mp3`);
    if ([...text].length === 1 && A.syllables && pinyin) {
      const py = String(word.reading || (window.HANZI_ZH && window.HANZI_ZH[text] && window.HANZI_ZH[text].py) || '')
        .split(/[,/]/)[0].trim();
      if (py) {
        const parsed = pinyin.parse(py);
        const key = parsed.base ? `${parsed.base}${parsed.tones[0] || 5}` : '';
        if (key && A.syllables[key]) return encodeURI(`audio/zh/syllabs/cmn-${key}.mp3`);
      }
    }
    return null;
  }

  function speakTts(word, slow) {
    if (!word || !('speechSynthesis' in window)) return;
    const { lang } = Minna.core;
    const speechLang = (lang && lang.current().speechLang) || 'ja-JP';
    const raw = lang && lang.getCode() === 'zh'
      ? (word.kanji || word.reading || '')
      : (word.reading || '');
    const text = raw.replace(/\[[^\]]*\]|[～－]/g, '');
    if (!text) return;
    try {
      speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = speechLang;
      utterance.rate = slow ? 0.6 : 0.9;
      speechSynthesis.speak(utterance);
    } catch (err) {
      console.warn('[speak]', err);
    }
  }

  /** Đọc từ: ở zh ưu tiên mp3 người thật (nếu có), không có thì dùng giọng trình duyệt. `opts.slow`: đọc chậm. */
  function speak(word, opts = {}) {
    if (!word) return;
    const slow = Boolean(opts && opts.slow);
    if (currentAudio) {
      try { currentAudio.pause(); currentAudio.currentTime = 0; } catch {}
      currentAudio = null;
    }
    if ('speechSynthesis' in window) {
      try { speechSynthesis.cancel(); } catch {}
    }
    const src = resolveAudioSrc(word);
    if (src && typeof Audio !== 'undefined') {
      try {
        const audio = new Audio(src);
        currentAudio = audio;
        if (slow) { audio.playbackRate = 0.7; audio.preservesPitch = true; }
        let fellBack = false;
        // Chỉ đọc bằng giọng trình duyệt khi file MP3 này vẫn là file đang phát mà lỗi thật.
        // Bấm đọc liên tục sẽ dừng file cũ (AbortError): không được đọc chồng giọng khác lên file mới.
        const fallback = (err) => {
          if (fellBack || currentAudio !== audio) return;
          if (err && err.name === 'AbortError') return;
          fellBack = true;
          currentAudio = null;
          speakTts(word, slow);
        };
        audio.onerror = () => fallback();
        const p = audio.play();
        if (p && p.catch) p.catch(fallback);
        return;
      } catch {}
    }
    speakTts(word, slow);
  }

  /** Trả về đường dẫn MP3 cho 1 câu hội thoại nếu có trong DIALOG_AUDIO, ngược lại trả null. */
  function dialogAudioUrl(langCode, lessonId, lineIdx) {
    const manifest = window.DIALOG_AUDIO;
    if (!manifest || !langCode || lessonId == null || lineIdx == null) return null;
    const byLang = manifest[langCode];
    const arr = byLang && byLang[String(lessonId)];
    if (!Array.isArray(arr) || arr[lineIdx] !== 1) return null;
    return `${manifest.base || ''}${langCode}/${lessonId}-${String(lineIdx).padStart(2, '0')}.mp3`;
  }

  const exSets = {};
  const wordSets = {};
  const gramSets = {};

  /** Băm FNV-1a 32 bit trên mã UTF-16, trả về 8 chữ hex thường. */
  function fnv1a(s) {
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h.toString(16).padStart(8, '0');
  }

  /** Tra đường dẫn MP3 theo manifest (`EXAMPLE_AUDIO` / `GRAMMAR_AUDIO`) bằng `Set` dựng lười. */
  function manifestUrl(manifest, cache, langCode, sentence) {
    if (!manifest || !langCode || !sentence) return null;
    if (!cache[langCode]) {
      const list = manifest[langCode];
      cache[langCode] = Array.isArray(list) ? new Set(list) : new Set();
    }
    const hash = fnv1a(String(sentence));
    if (!cache[langCode].has(hash)) return null;
    return `${manifest.base || ''}${langCode}/${hash}.mp3`;
  }

  /** Trả về đường dẫn MP3 cho câu ví dụ từ vựng nếu có trong EXAMPLE_AUDIO, ngược lại trả null. */
  function exampleAudioUrl(langCode, sentence) {
    return manifestUrl(window.EXAMPLE_AUDIO, exSets, langCode, sentence);
  }

  /** Trả về đường dẫn MP3 cho câu ví dụ ngữ pháp nếu có trong GRAMMAR_AUDIO, ngược lại trả null. */
  function grammarAudioUrl(langCode, sentence) {
    return manifestUrl(window.GRAMMAR_AUDIO, gramSets, langCode, sentence);
  }

  /** Phát MP3 theo `url` (hỗ trợ `opts.slow`); thiếu file hoặc lỗi thì gọi `fallback()` đúng một lần. */
  function speakSentence(url, fallback, opts = {}) {
    const slow = Boolean(opts && opts.slow);
    if (currentAudio) {
      try { currentAudio.pause(); currentAudio.currentTime = 0; } catch {}
      currentAudio = null;
    }
    if ('speechSynthesis' in window) {
      try { speechSynthesis.cancel(); } catch {}
    }
    let fell = false;
    const onceFallback = () => {
      if (fell) return;
      fell = true;
      if (fallback) fallback();
    };
    if (url && typeof Audio !== 'undefined') {
      try {
        const audio = new Audio(url);
        currentAudio = audio;
        if (slow) {
          audio.playbackRate = 0.75;
          if ('preservesPitch' in audio) audio.preservesPitch = true;
        }
        // Chỉ chuyển sang giọng trình duyệt khi file này vẫn đang là file phát (không phải bị câu khác chen ngang).
        const fail = (err) => {
          if (currentAudio !== audio) return;
          if (err && err.name === 'AbortError') return;
          currentAudio = null;
          onceFallback();
        };
        audio.onerror = () => fail();
        const p = audio.play();
        if (p && p.catch) p.catch(fail);
        return;
      } catch {}
    }
    onceFallback();
  }

  /** Đọc câu ví dụ từ vựng: ưu tiên MP3 giọng Microsoft, thiếu file hoặc lỗi thì dùng giọng trình duyệt. */
  function speakExample(langCode, ex) {
    if (!Array.isArray(ex) || !ex[0]) return;
    const kanaOf = Minna.core && Minna.core.utils && Minna.core.utils.kanaOf;
    const url = exampleAudioUrl(langCode, ex[0]);
    speakSentence(url, () => {
      const text = langCode === 'zh' ? ex[0] : (kanaOf && ex[1] ? kanaOf(ex[1]) : ex[0]);
      if (text) speakTts({ kanji: text, reading: text }, false);
    });
  }

  /** Đọc câu ví dụ ngữ pháp: ưu tiên MP3 giọng Microsoft, thiếu file hoặc lỗi thì dùng giọng trình duyệt. */
  function speakGrammar(langCode, sentence, opts = {}) {
    if (!sentence) return;
    const slow = Boolean(opts && opts.slow);
    const url = grammarAudioUrl(langCode, sentence);
    speakSentence(url, () => {
      const clean = langCode === 'zh' ? sentence : String(sentence).replace(/\{[^}]+\}/g, '');
      if (clean) speakTts({ kanji: clean, reading: clean }, slow);
    }, { slow });
  }

  /** Thẻ <img> chung cho hình SVG ở vendor/pics (emoji thiếu thì thử vendor/twemoji rồi ẩn). */
  function picImg(pic, { size, alt = '' } = {}) {
    const pics = Minna.core && Minna.core.pics;
    const src = pics ? pics.url(pic) : '';
    if (!src) return '';
    const name = pics.fileName(pic);
    const isCustom = /^(ve|mb)-[a-z0-9-]+$/.test(String(pic || '').trim());
    const onerr = !isCustom && name
      ? `if(!this.dataset.fb){this.dataset.fb='1';this.src='vendor/twemoji/${esc(name)}.svg'}else{this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='inline'}`
      : `this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='inline'`;
    return `<img src="${esc(src)}" alt="${esc(alt)}" width="${size}" height="${size}" loading="lazy" decoding="async" draggable="false" onerror="${onerr}">`;
  }

  /** Hình minh hoạ cho từ vựng Minna bài 26–30 (tôn trọng công tắc showPics). */
  function vocabPic(word, { size = 72, cls = '' } = {}) {
    if (progress && progress.config && progress.config.showPics === false) return '';
    const pics = Minna.core && Minna.core.pics;
    const pic = pics ? pics.ofWord(word) : '';
    if (!pic) return '';
    const img = picImg(pic, { size });
    if (!img) return '';
    return `<span class="vocab-pic${cls ? ' ' + esc(cls) : ''}" style="width:${size}px;height:${size}px" aria-hidden="true">${img}</span>`;
  }

  /** Ảnh minh hoạ cho từ vựng theo chủ đề: ô màu, hình SVG ở vendor/pics (Fluent Emoji Flat; thiếu thì dùng Twemoji, rồi emoji text) hoặc chữ Nhật trên nền chủ đề. */
  function topicPic(word, { size = 64, bg } = {}) {
    const w = word || {};
    const pic = w.pic || '';
    if (w.picType === 'color' && pic) {
      return `<span class="tp-pic tp-pic-color" style="width:${size}px;height:${size}px;background:${esc(pic)}" aria-hidden="true"></span>`;
    }
    if (w.picType === 'emoji' && pic) {
      const imgSize = Math.round(size * 0.82);
      const img = picImg(pic, { size: imgSize });
      if (img) {
        return `<span class="tp-pic tp-pic-emoji" style="width:${size}px;height:${size}px;font-size:${Math.round(size * 0.72)}px" aria-hidden="true">`
          + img
          + `<span class="tp-emoji-fb" style="display:none">${esc(pic)}</span>`
          + `</span>`;
      }
      return `<span class="tp-pic tp-pic-emoji" style="width:${size}px;height:${size}px;font-size:${Math.round(size * 0.72)}px" aria-hidden="true">${esc(pic)}</span>`;
    }
    const label = w.kanji || w.reading || '';
    const fs = Math.round(size * (label.length <= 2 ? 0.36 : label.length <= 4 ? 0.25 : 0.2));
    const bgStyle = bg ? `background:${esc(bg)};` : '';
    return `<span class="tp-pic tp-pic-word jp" style="width:${size}px;height:${size}px;${bgStyle}font-size:${fs}px" aria-hidden="true">${esc(label)}</span>`;
  }

  Minna.ui.dialogAudioUrl = dialogAudioUrl;
  Minna.ui.exampleAudioUrl = exampleAudioUrl;
  Minna.ui.wordAudioUrl = wordAudioUrl;
  Minna.ui.grammarAudioUrl = grammarAudioUrl;
  Minna.ui.components = { gradeButtons, memoryLine, japaneseFace, answerFace, clickableHanzi, openHanziModal, tonedPinyinHtml, flashcard, onSwipe, lessonChips, bindLessonChips, barChart, emptyState, speak, resolveAudioSrc, wordAudioUrl, dialogAudioUrl, fnv1a, exampleAudioUrl, speakExample, grammarAudioUrl, speakGrammar, isSpeakKey, topicPic, vocabPic };
})(window.Minna);
