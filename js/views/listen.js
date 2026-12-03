/**
 * Trang "Luyện nghe JLPT N5": Mondai 3 (発話表現 – nhìn tranh, chọn câu người có mũi tên nên nói)
 * và Mondai 4 (即時応答 – nghe một câu, chọn câu đáp hợp). Âm thanh đọc bằng giọng tiếng Nhật của trình duyệt.
 */
(function (Minna) {
  'use strict';

  const { byId, shuffle, escapeHtml: esc, pinyinRuby } = Minna.core.utils;
  const { progress, lang } = Minna.core;
  const { sceneSvg } = Minna.ui.listenScenes;

  const isZh = lang && lang.getCode() === 'zh';
  const DATA = isZh ? (window.LISTEN_ZH || { p1: [], p2: [] }) : (window.LISTEN_N5 || { m3: [], m4: [] });
  const SET_SIZE = 10;
  const NUM = isZh ? ['一', '二', '三'] : ['いち', 'に', 'さん'];

  const MONDAI = isZh
    ? {
      p1: {
        name: 'Phần 1', jp: '听句子看图', title: 'Nghe câu chọn đáp án theo tranh',
        instr: '听一句话，看图，从1到3中选择最合适的一项。',
        intro: '第一部分。听句子，看图，从一到三中选择最合适的一项。',
        desc: 'Nhìn tranh minh họa và nghe một câu tiếng Trung, chọn mô tả đúng nhất trong 3 lựa chọn.',
        tips: 'Chú ý động từ chính, địa điểm (商店, 医院, 教室, 家里) và từ khóa thời gian.',
      },
      p2: {
        name: 'Phần 2', jp: '听对话回答', title: 'Nghe hội thoại chọn đáp án',
        instr: '听一段对话和一个问题，从1到3中选择正确答案。',
        intro: '第二部分。听对话和问题，从一到三中选择正确答案。',
        desc: 'Nghe một đoạn hội thoại ngắn giữa A và B cùng câu hỏi cuối đoạn, rồi chọn đáp án đúng.',
        tips: 'Nghe kỹ câu hỏi cuối đoạn: 几点 (mấy giờ), 怎么去 (đi bằng gì), 多少钱 (bao nhiêu tiền), 在哪儿 (ở đâu).',
      },
    }
    : {
      m3: {
        name: 'Mondai 3', jp: '発話表現', title: 'Nói gì trong tình huống này?',
        instr: 'えを みながら しつもんを きいて ください。➡（やじるし）の ひとは なんと いいますか。1から3の なかから、いちばん いい ものを ひとつ えらんで ください。',
        intro: 'もんだい さんでは、えを みながら しつもんを きいて ください。やじるしの ひとは なんと いいますか。いちから さんの なかから、いちばん いい ものを ひとつ えらんで ください。',
        desc: 'Nhìn tranh, nghe mô tả tình huống. Người có mũi tên ➡ nên nói câu nào? Nghe 3 câu và chọn 1. Đề thật có khoảng 5 câu, mỗi câu chỉ nghe một lần, không có chữ trên đề.',
        tips: 'Để ý ai nói với ai (bạn bè hay thầy cô, khách hay người bán) và lúc nào (trước hay sau khi làm). Dễ nhầm: いってきます / いってらっしゃい, おじゃまします / おじゃましました, 貸す / 借りる, 〜ましょうか / 〜て ください.',
      },
      m4: {
        name: 'Mondai 4', jp: '即時応答', title: 'Đáp lại thế nào?',
        instr: 'えなどが ありません。ぶんを きいて、1から3の なかから、いちばん いい ものを ひとつ えらんで ください。',
        intro: 'もんだい よんでは、えなどが ありません。ぶんを きいて、いちから さんの なかから、いちばん いい ものを ひとつ えらんで ください。',
        desc: 'Không có tranh. Nghe một câu ngắn, rồi nghe 3 câu đáp và chọn câu hợp nhất. Đề thật có khoảng 6 câu, rất nhanh, nghe xong phải chọn ngay.',
        tips: 'Nghe kỹ từ để hỏi (いつ, どこ, だれ, なにで, いくら, どのくらい) và thì của động từ (〜ました hay 〜ます). 〜ませんか là lời rủ, 〜ましょうか là lời đề nghị giúp.',
      },
    };

  let mode = isZh ? 'p1' : 'm3';
  let run = null; // { mode, items:[{item, order, picked}], index }
  let voices = [];
  let speaking = 0; // tăng mỗi lần phát để huỷ chuỗi cũ
  const keep = []; // giữ tham chiếu utterance (Chrome có lỗi bỏ sự kiện onend nếu bị thu gom)

  /* ---------- dữ liệu ---------- */

  const RUBY = /([0-9０-９々一-鿿]+)\{([^}]+)\}/g;
  const ruby = (t) => (isZh ? pinyinRuby(t) : esc(t).replace(RUBY, '<ruby>$1<rt>$2</rt></ruby>'));
  const plain = (t) => (isZh ? t : t.replace(RUBY, '$1'));
  const spoken = (t) => (isZh ? t : t.replace(RUBY, '$2').replace(/➡/g, ''));

  function toItem(mondai, row) {
    if (isZh) {
      if (mondai === 'p1') {
        const [id, scene, zh, py, vi, options, note] = row;
        return { id, mondai, scene, ja: zh, py, vi, options, note };
      }
      const [id, zhA, zhB, zhQ, py, vi, options, note] = row;
      return { id, mondai, zhA, zhB, zhQ, ja: `${zhA} / ${zhB} → ${zhQ}`, py, vi, options, note };
    }
    if (mondai === 'm3') {
      const [id, scene, ja, vi, options, note] = row;
      return { id, mondai, scene, ja, vi, options, note };
    }
    const [id, ja, vi, options, note] = row;
    return { id, mondai, ja, vi, options, note };
  }
  const ITEMS = isZh
    ? { p1: (DATA.p1 || []).map((r) => toItem('p1', r)), p2: (DATA.p2 || []).map((r) => toItem('p2', r)) }
    : { m3: (DATA.m3 || []).map((r) => toItem('m3', r)), m4: (DATA.m4 || []).map((r) => toItem('m4', r)) };

  /* ---------- giọng đọc ---------- */

  function loadVoices() {
    if (!('speechSynthesis' in window)) return;
    const re = isZh ? /^zh(-|_|$)/i : /^ja(-|_|$)/i;
    voices = speechSynthesis.getVoices().filter((v) => re.test(v.lang));
  }

  const NATURAL = /natural|online|neural/i;
  const FEMALE = /nanami|ayumi|haruka|sayaka|aoi|mayu|shiori|kyoko|o-ren|xiaoxiao|xiaoyi|huihui|yaoyao|ting-ting|meijia|google|female|女/i;
  const MALE = /keita|ichiro|daichi|naoki|otoya|hattori|yunxi|yunjian|kangkang|male|男/i;
  const best = (list) => list.find((v) => NATURAL.test(v.name)) || list[0] || null;

  /**
   * Giọng như đề thi: người dẫn là giọng nữ, hai người nói một nam một nữ.
   * Ưu tiên giọng tự nhiên (Microsoft Nanami/Keita trên Edge). Thiếu giọng thì đổi cao độ cho khác nhau.
   */
  function pickVoices() {
    const female = best(voices.filter((v) => FEMALE.test(v.name) && !/\bmale\b/i.test(v.name))) || null;
    const male = best(voices.filter((v) => MALE.test(v.name) && !FEMALE.test(v.name))) || null;
    const any = best(voices);
    const f = female || any;
    const m = male || (voices.find((v) => v !== f) || f);
    return { f, m, natural: voices.some((v) => NATURAL.test(v.name)), sameFM: f === m };
  }

  function stop() {
    speaking += 1;
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    document.querySelectorAll('[data-lopt].lplaying').forEach((el) => el.classList.remove('lplaying'));
  }

  /** Phát lần lượt các đoạn [{ text, who: 'n' (người dẫn) | 'f' (nữ) | 'm' (nam), pause, onStart }]. */
  function playQueue(queue, onDone) {
    stop();
    if (!('speechSynthesis' in window)) return;
    const token = speaking;
    const { f, m, sameFM } = pickVoices();
    const rate = Number(progress.config.listenRate) || 1;
    let i = 0;
    const next = () => {
      if (token !== speaking) return;
      if (i >= queue.length) { onDone && onDone(); return; }
      const part = queue[i++];
      const u = new SpeechSynthesisUtterance(part.text);
      u.lang = isZh ? 'zh-CN' : 'ja-JP';
      const v = part.who === 'm' ? m : f;
      if (v) u.voice = v;
      u.rate = rate;
      u.pitch = sameFM && part.who === 'm' ? 0.7 : part.who === 'n' ? 1.05 : 1;
      u.onstart = () => token === speaking && part.onStart && part.onStart();
      let done = false;
      const finish = () => { if (done) return; done = true; setTimeout(next, part.pause ?? 600); };
      u.onend = finish;
      u.onerror = finish;
      keep.push(u);
      if (keep.length > 30) keep.shift();
      speechSynthesis.speak(u);
    };
    next();
  }

  function markPlaying(n) {
    document.querySelectorAll('[data-lopt]').forEach((el) => el.classList.toggle('lplaying', Number(el.dataset.lopt) === n));
  }

  /** Giọng của người nói trong câu: Mondai 3 theo người có mũi tên; Mondai 4 xen kẽ nam/nữ giữa các câu. */
  function speakersOf(item, n) {
    if (item.mondai === 'm3' || item.mondai === 'p1') {
      const meKind = (item.scene.split('|')[5] || 'boy');
      return { ask: 'n', answer: /girl|mother|grandma/.test(meKind) ? 'f' : 'm' };
    }
    return n % 2 ? { ask: 'm', answer: 'f' } : { ask: 'f', answer: 'm' };
  }

  /** Đọc theo trình tự đề thi: (lời dẫn đầu mondai) → "N番" → tình huống/câu hỏi → 1, 2, 3. */
  function playQuestion(withIntro) {
    const q = run.items[run.index];
    const { item, order } = q;
    const sp = speakersOf(item, run.index);
    const queue = [];
    if (withIntro) queue.push({ text: MONDAI[item.mondai].intro, who: 'n', pause: 1200 });
    if (isZh) {
      queue.push({ text: `第${run.index + 1}题。`, who: 'n', pause: 700 });
      if (item.mondai === 'p1') {
        queue.push({ text: item.ja, who: 'f', pause: 1100 });
      } else {
        queue.push({ text: item.zhA, who: sp.ask, pause: 600 });
        queue.push({ text: item.zhB, who: sp.answer, pause: 700 });
        queue.push({ text: item.zhQ, who: 'n', pause: 1000 });
      }
    } else {
      queue.push({ text: `${run.index + 1}ばん。`, who: 'n', pause: 900 });
      if (item.mondai === 'm3') {
        const asks = /言\{い\}いますか/.test(item.ja);
        queue.push({ text: spoken(item.ja), who: 'n', pause: asks ? 1300 : 500 });
        if (!asks) queue.push({ text: 'なんと いいますか。', who: 'n', pause: 1300 });
      } else {
        queue.push({ text: spoken(item.ja), who: sp.ask, pause: 1300 });
      }
    }
    order.forEach((oi, n) => {
      queue.push({ text: `${NUM[n]}。`, who: sp.answer, pause: 200, onStart: () => markPlaying(n) });
      queue.push({ text: spoken(item.options[oi][0]), who: sp.answer, pause: 1100 });
    });
    playQueue(queue, () => markPlaying(-1));
  }

  function sayOne(text, who) {
    playQueue([{ text: spoken(text), who: who || 'n', pause: 0 }]);
  }

  /* ---------- danh sách ---------- */

  function stats(m) {
    const items = ITEMS[m];
    let done = 0, ok = 0;
    for (const it of items) {
      const r = progress.listenResult(it.id);
      if (r) { done += 1; if (r.ok) ok += 1; }
    }
    return { total: items.length, done, ok, wrong: done - ok };
  }

  function voiceHtml() {
    if (!('speechSynthesis' in window)) {
      return '<div class="alert alert-error"><span>Trình duyệt này không hỗ trợ đọc tiếng. Hãy mở bằng Chrome hoặc Edge.</span></div>';
    }
    if (!voices.length) {
      return `<div class="alert alert-warning text-sm"><div>
        <b>Máy chưa có giọng đọc ${isZh ? 'tiếng Trung (zh-CN)' : 'tiếng Nhật'}</b>, nên chưa nghe được.<br>
        Cách nhanh nhất: mở app bằng <b>Microsoft Edge</b>, có sẵn giọng tự nhiên ${isZh ? 'Xiaoxiao (nữ) và Yunxi (nam)' : 'Nanami (nữ) và Keita (nam)'}.<br>
        Trên Windows: Cài đặt → Thời gian và ngôn ngữ → Ngôn ngữ và vùng → Thêm ngôn ngữ → chọn <span class="jp">${isZh ? '中文(简体，中国)' : '日本語'}</span> và đánh dấu <i>Chuyển văn bản thành giọng nói</i>. Cài xong, đóng hẳn Chrome rồi mở lại.
      </div></div>`;
    }
    const { f, m, natural } = pickVoices();
    const name = (v) => (v ? esc(v.name.replace(/^Microsoft /, '').replace(/ - (Japanese|Chinese).*$/i, '')) : '—');
    return `<div class="text-sm opacity-80">Giọng đọc: nữ <b>${name(f)}</b> · nam <b>${name(m)}</b>${f === m ? ' (máy chỉ có 1 giọng, giọng nam được đọc trầm hơn)' : ''}</div>
      ${natural ? '' : `<div class="alert alert-info text-sm mt-2"><span>Muốn giọng tự nhiên hơn: mở app bằng <b>Microsoft Edge</b> (có sẵn giọng ${isZh ? 'Xiaoxiao / Yunxi' : 'Nanami / Keita'}).</span></div>`}`;
  }

  function render() {
    loadVoices();
    if (run) return;
    const m = MONDAI[mode];
    const st = stats(mode);
    const rate = String(progress.config.listenRate || 1);
    const showText = !!progress.config.listenText;
    const dots = ITEMS[mode].map((it, i) => {
      const r = progress.listenResult(it.id);
      const cls = !r ? 'btn-ghost border-base-300' : r.ok ? 'btn-success' : 'btn-error';
      return `<button class="btn btn-xs btn-square ${cls}" data-one="${i}" title="Câu ${i + 1}${r ? ` · đúng ${r.c}/${r.n} lần` : ' · chưa làm'}">${i + 1}</button>`;
    }).join('');
    const keys = isZh ? ['p1', 'p2'] : ['m3', 'm4'];
    byId('li-inner').innerHTML = `
      <h1 class="text-2xl font-bold mb-1">${isZh ? 'Luyện nghe HSK 1–3' : 'Luyện nghe JLPT N5'}</h1>
      <p class="opacity-70 mb-3">${isZh ? 'Luyện nghe câu chọn tranh và hội thoại ngắn theo từ vựng HSK 1–3, đọc bằng giọng zh-CN.' : 'Luyện 2 mondai cuối của phần nghe N5. Câu hỏi soạn theo đúng dạng đề, đọc bằng giọng máy.'}</p>
      <div class="mb-3" id="l-voice">${voiceHtml()}</div>
      <div role="tablist" class="tabs tabs-box w-fit mb-3">
        ${keys.map((k) => `<button role="tab" class="tab ${k === mode ? 'tab-active' : ''}" aria-selected="${k === mode}" data-mode="${k}">${MONDAI[k].name} <span class="jp ml-1">${MONDAI[k].jp}</span></button>`).join('')}
      </div>
      <div class="card bg-base-100 shadow-sm border border-base-300 mb-4"><div class="card-body gap-2">
        <h2 class="card-title">${m.name} · <span class="jp">${m.jp}</span> · ${m.title}</h2>
        <p>${m.desc}</p>
        <p class="jp text-sm opacity-70">${esc(m.instr)}</p>
        <p class="text-sm"><span class="badge badge-ghost badge-sm mr-1">Mẹo</span>${esc(m.tips)}</p>
        ${isZh ? '' : '<p class="text-sm">Muốn nghe bản thu thật: <a class="link" href="https://www.jlpt.jp/e/samples/forlearners.html" target="_blank" rel="noopener">đề mẫu chính thức trên jlpt.jp</a> (có file nghe và lời thoại N5). Câu trong app là câu tự soạn theo đúng dạng đề đó.</p>'}
      </div></div>
      <div class="flex flex-wrap items-center gap-4 mb-3">
        <span class="font-semibold">Đã làm ${st.done}/${st.total} · đúng ${st.ok} · sai ${st.wrong}</span>
        <label class="flex items-center gap-2 text-sm">Tốc độ
          <select class="select select-sm w-auto" id="l-rate">
            ${[['0.7', 'Chậm'], ['0.85', 'Hơi chậm'], ['1', 'Như đề thi'], ['1.1', 'Nhanh hơn đề']].map(([v, l]) => `<option value="${v}" ${v === rate ? 'selected' : ''}>${l}</option>`).join('')}
          </select></label>
        <label class="flex items-center gap-2 cursor-pointer text-sm"><input type="checkbox" class="toggle toggle-sm toggle-primary" id="l-text" ${showText ? 'checked' : ''}> Hiện chữ khi nghe (dễ hơn đề thật)</label>
      </div>
      <div class="flex flex-wrap gap-2 mb-4">
        <button class="btn btn-primary" data-start="set">Luyện ${SET_SIZE} câu</button>
        <button class="btn" data-start="wrong" ${st.wrong ? '' : 'disabled'}>Làm lại câu sai (${st.wrong})</button>
        <button class="btn btn-ghost" data-start="all">Làm cả ${st.total} câu</button>
      </div>
      <p class="text-sm opacity-70 mb-2">Hoặc chọn từng câu (xanh: đúng lần gần nhất, đỏ: sai):</p>
      <div class="flex flex-wrap gap-1 mb-6">${dots}</div>`;
  }

  /* ---------- làm bài ---------- */

  function start(kind, single) {
    const items = ITEMS[mode];
    let chosen;
    if (single !== undefined) chosen = [items[single]];
    else if (kind === 'wrong') chosen = shuffle(items.filter((it) => progress.listenResult(it.id)?.ok === false));
    else if (kind === 'all') chosen = shuffle(items.slice());
    else {
      // Ưu tiên câu chưa làm, rồi câu sai, rồi câu đúng làm lâu nhất.
      const rank = (it) => {
        const r = progress.listenResult(it.id);
        return !r ? 0 : !r.ok ? 1 : 2;
      };
      chosen = shuffle(items.slice())
        .sort((x, y) => rank(x) - rank(y) || (progress.listenResult(x.id)?.t || 0) - (progress.listenResult(y.id)?.t || 0))
        .slice(0, SET_SIZE);
    }
    if (!chosen.length) return;
    run = { mode, index: 0, items: chosen.map((item) => ({ item, order: shuffle([0, 1, 2]), picked: null })) };
    showQuestion();
  }

  function showQuestion() {
    const q = run.items[run.index];
    const { item, order } = q;
    const total = run.items.length;
    const showText = !!progress.config.listenText;
    const m = MONDAI[item.mondai];
    byId('li-inner').innerHTML = `
      <div class="max-w-2xl mx-auto">
        <div class="flex items-center gap-3 mb-3">
          <progress class="progress progress-primary flex-1" value="${run.index}" max="${total}"></progress>
          <span class="text-sm opacity-70">${run.index + 1}/${total}</span>
        </div>
        <div class="card bg-base-100 shadow-md mb-4"><div class="card-body items-center text-center gap-3">
          <span class="badge badge-ghost badge-sm">${m.name} · <span class="jp ml-1">${m.jp}</span></span>
          ${(item.mondai === 'm3' || item.mondai === 'p1') ? `<div class="lscene">${sceneSvg(item.scene)}</div>` : '<div class="text-5xl my-2" aria-hidden="true">🎧</div>'}
          <div id="l-q" class="jp text-lg furi" ${showText ? '' : 'hidden'}>${ruby(item.ja)}</div>
          <button class="btn btn-secondary" data-action="replay">🔊 Nghe lại <kbd class="kbd kbd-sm">R</kbd></button>
        </div></div>
        <div class="grid gap-2" id="l-opts">
          ${order.map((oi, n) => `<button class="btn btn-outline justify-start h-auto py-2 lopt" data-lopt="${n}">
            <kbd class="kbd kbd-sm">${n + 1}</kbd><span class="jp text-left furi" data-otext ${showText ? '' : 'hidden'}>${ruby(item.options[oi][0])}</span></button>`).join('')}
        </div>
        <div id="l-explain" class="mt-4"></div>
        <div class="flex justify-between mt-4">
          <button class="btn btn-ghost" data-action="quit">Dừng</button>
          <button class="btn btn-primary" data-action="next" hidden>${run.index + 1 < total ? 'Câu tiếp (Enter) →' : 'Xem kết quả (Enter)'}</button>
        </div>
      </div>`;
    playQuestion(run.index === 0 && run.items.length > 1);
  }

  function pick(n) {
    const q = run.items[run.index];
    if (q.picked !== null || n < 0 || n > 2) return;
    stop();
    q.picked = n;
    const correctN = q.order.indexOf(0);
    const ok = n === correctN;
    progress.recordListen(q.item.id, ok);
    const { item } = q;
    document.querySelectorAll('[data-lopt]').forEach((btn, i) => {
      btn.disabled = true;
      btn.querySelector('[data-otext]').hidden = false;
      if (i === correctN) btn.classList.replace('btn-outline', 'btn-success');
      else if (i === n) btn.classList.replace('btn-outline', 'btn-error');
    });
    byId('l-q').hidden = false;
    byId('l-explain').innerHTML = `
      <div class="alert ${ok ? 'alert-success' : 'alert-error'} mb-3"><span>${ok ? 'Đúng rồi!' : `Chưa đúng. Đáp án là ${correctN + 1}.`}</span></div>
      <div class="card bg-base-100 border border-base-300"><div class="card-body gap-2 text-left">
        <div class="flex gap-2 items-start">
          <button class="btn btn-ghost btn-xs btn-square" data-say="q" aria-label="Nghe lại câu">🔊</button>
          <div><div class="jp text-lg furi">${ruby(item.ja)}</div>${item.py ? `<div class="text-sm text-primary/80">${esc(item.py)}</div>` : ''}<div class="opacity-70 text-sm">${esc(item.vi)}</div></div>
        </div>
        <ol class="space-y-1">
          ${q.order.map((oi, i) => `<li class="flex gap-2 items-start">
            <button class="btn btn-ghost btn-xs btn-square" data-say="${oi}" aria-label="Nghe câu ${i + 1}">🔊</button>
            <div><span class="font-semibold">${i + 1}.</span> <span class="jp furi">${ruby(item.options[oi][0])}</span> ${oi === 0 ? '✓' : ''}
            <div class="opacity-70 text-sm">${esc(item.options[oi][1])}</div></div></li>`).join('')}
        </ol>
        <p class="text-sm"><span class="badge badge-ghost badge-sm mr-1">Giải thích</span>${esc(item.note)}</p>
      </div></div>`;
    document.querySelector('#li-inner [data-action="next"]').hidden = false;
  }

  function next() {
    if (run.index + 1 < run.items.length) {
      run.index += 1;
      showQuestion();
    } else finish();
  }

  function finish() {
    stop();
    const total = run.items.length;
    const ok = run.items.filter((q) => q.picked === q.order.indexOf(0)).length;
    const wrong = run.items.filter((q) => q.picked !== null && q.picked !== q.order.indexOf(0));
    const m = MONDAI[run.mode];
    byId('li-inner').innerHTML = `
      <div class="max-w-2xl mx-auto">
        <div class="card bg-base-100 shadow-md"><div class="card-body items-center text-center">
          <h2 class="card-title">${m.name} · Kết quả</h2>
          <div class="text-5xl font-bold my-2">${ok}/${total}</div>
          <p class="opacity-70">${ok === total ? 'Tuyệt vời, đúng hết!' : ok / total >= 0.7 ? 'Khá tốt, xem lại các câu sai nhé.' : 'Nghe lại các câu sai, bật chữ nếu cần, rồi thử lại.'}</p>
          ${wrong.length ? `<ul class="text-left w-full mt-3 space-y-1">${wrong.map((q) => `<li><span class="jp furi">${ruby(q.item.ja)}</span><br><span class="text-sm">✓ <span class="jp">${esc(plain(q.item.options[0][0]))}</span> · ${esc(q.item.options[0][1])}</span></li>`).join('')}</ul>` : ''}
          <div class="card-actions mt-4">
            <button class="btn" data-action="back">Về danh sách</button>
            <button class="btn btn-primary" data-action="again">Luyện tiếp ${SET_SIZE} câu</button>
          </div>
        </div></div>
      </div>`;
    run = { ...run, finished: true };
  }

  function quit() {
    stop();
    run = null;
    render();
  }

  /* ---------- sự kiện ---------- */

  function init() {
    if ('speechSynthesis' in window) {
      loadVoices();
      speechSynthesis.addEventListener?.('voiceschanged', () => {
        const had = voices.length;
        loadVoices();
        const box = byId('l-voice');
        if (box && (!had || voices.length !== had)) box.innerHTML = voiceHtml();
      });
    }
    window.addEventListener('hashchange', () => { if (location.hash !== '#listen' && location.hash !== '#grammar/listen') stop(); });

    const root = byId('li-inner');
    root.addEventListener('click', (e) => {
      const t = e.target.closest('button');
      if (!t) return;
      if (t.dataset.mode) { mode = t.dataset.mode; render(); return; }
      if (t.dataset.start) { start(t.dataset.start); return; }
      if (t.dataset.one !== undefined) { start('one', Number(t.dataset.one)); return; }
      if (t.dataset.lopt !== undefined) { pick(Number(t.dataset.lopt)); return; }
      if (t.dataset.say !== undefined) {
        const { item } = run.items[run.index];
        const sp = speakersOf(item, run.index);
        if (t.dataset.say === 'q') {
          const text = item.mondai === 'p2' ? `${item.zhA} ${item.zhB} ${item.zhQ}` : item.ja;
          sayOne(text, (item.mondai === 'm3' || item.mondai === 'p1') ? 'n' : sp.ask);
        }
        else sayOne(item.options[Number(t.dataset.say)][0], sp.answer);
        return;
      }
      const action = t.dataset.action;
      if (action === 'replay') playQuestion();
      else if (action === 'next') next();
      else if (action === 'quit' || action === 'back') quit();
      else if (action === 'again') { run = null; start('set'); }
    });
    root.addEventListener('change', (e) => {
      if (e.target.id === 'l-rate') progress.updateConfig({ listenRate: Number(e.target.value) });
      if (e.target.id === 'l-text') progress.updateConfig({ listenText: e.target.checked });
    });
  }

  function onKey(e, onButton) {
    if (!run || run.finished) return;
    const q = run.items[run.index];
    if (['1', '2', '3'].includes(e.key)) { pick(Number(e.key) - 1); e.preventDefault(); }
    else if (e.key === 'r' || e.key === 'R') { if (q.picked === null) playQuestion(); e.preventDefault(); }
    else if (e.key === 'Enter' && !onButton && q.picked !== null) { next(); e.preventDefault(); }
    else if (e.key === 'Escape') quit();
  }

  Minna.views.listen = { init, render, onKey, items: ITEMS };
})(window.Minna);
