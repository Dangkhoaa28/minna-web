// Kiểm thử phần lõi bằng Node (không cần trình duyệt): node tests/core.test.js
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

function loadApp(initialStorage = {}) {
  const store = { ...initialStorage };
  const ctx = {
    console,
    localStorage: {
      getItem: (k) => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
    },
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  const root = path.join(__dirname, '..');
  for (const f of ['data/vocab-n5.js', 'data/vocab.js', 'data/vocab-n3.js', 'data/vocab-n2.js', 'data/vocab-zh-hsk1.js', 'data/vocab-zh-hsk2.js', 'data/vocab-zh-hsk3.js', 'data/vocab-zh-hsk4.js', 'data/vocab-zh-hsk5.js', 'data/vocab-zh-hsk6.js', 'data/vocab-zh-hsk7-9.js', 'data/examples-zh-hsk1.js', 'data/examples-zh-hsk2.js', 'data/examples-zh-hsk3.js', 'data/examples-ja-n5.js', 'data/examples-ja-n4.js', 'data/examples-ja-n3.js', 'data/examples-ja-n2.js', 'data/lessons-zh.js', 'data/vocab-idmap.js', 'data/vocab-zh-idmap.js', 'data/grammar.js', 'data/grammar-zh.js', 'data/grammar-zh-detail.js', 'data/dialogs-zh-hsk1.js', 'data/dialogs-zh-hsk2.js', 'data/dialogs-zh-hsk3.js', 'data/dialogs-ja-n5.js', 'data/dialogs-ja-n4.js', 'data/dialogs-ja-n3.js', 'data/dialogs-ja-n2.js', 'data/kana-ja.js', 'data/topics-ja.js', 'data/vocab-pics.js', 'vendor/pinyin-pro.js', 'js/core/namespace.js', 'js/core/utils.js', 'js/core/kana.js', 'js/core/storage.js', 'js/core/lang.js', 'js/core/pinyin.js',
    'js/core/vocab.js', 'js/core/pics.js', 'js/core/grammar.js', 'js/core/zhseg.js', 'vendor/ts-fsrs.js', 'js/core/srs.js', 'js/core/progress.js', 'js/core/topics.js', 'js/core/learnflow.js', 'js/core/forecast.js', 'js/core/guided-state.js', 'js/core/cloud.js']) {
    vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
  }
  return { Minna: ctx.Minna, store, ctx };
}

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log('✓', name);
}

test('đọc đủ N5 (bài 1–25), N4 (bài 26–50), 40 phần N3 và 33 phần N2', () => {
  const { vocab } = loadApp().Minna.core;
  assert.strictEqual(vocab.groups[0].lessons.length, 25);
  assert.strictEqual(vocab.groups[0].lessons[24], 25);
  assert.strictEqual(vocab.groups[1].lessons.length, 25);
  assert.strictEqual(vocab.groups[1].lessons[0], 26);
  assert.strictEqual(vocab.groups[2].lessons.length, 40);
  assert.strictEqual(vocab.groups[3].lessons.length, 33);
  assert.strictEqual(vocab.label(201), 'N2-1');
  assert.strictEqual(vocab.label(140), 'N3-40');
  assert.strictEqual(vocab.label(25), 'Bài 25');
  assert.strictEqual(vocab.label(101), 'N3-1');
  assert.ok(vocab.all.length > 3000);
  for (const w of vocab.all) assert.ok(w.reading && w.meaning, w.id);
});

test('từ N3/N2 xếp theo độ phổ biến; tiến độ cũ (xếp あいうえお) được chuyển sang mã mới', () => {
  const card = { s: 50, d: 5, due: '2030-01-01', t: 123, iv: 30, r: 3, l: 0 };
  const old = { v: 1, cards: { '101:0:あい': card, '201:0:アイデア': { ...card, t: 5 }, '25:0:x': card }, log: {}, grammar: {},
    config: { learnLessons: [141, 101], quizLessons: [141], updatedAt: 1 } };
  const { Minna, store, ctx } = loadApp({ 'mnn-app': JSON.stringify(old) });
  const { vocab, progress } = Minna.core;
  assert.strictEqual(vocab.byLesson[101][0].reading, 'と');
  const ai = vocab.all.find((w) => w.lesson > 100 && w.lesson < 200 && w.kanji === '愛');
  assert.ok(progress.cardOf(ai.id) && progress.cardOf(ai.id).t === 123, 'thẻ 愛 giữ tiến độ');
  assert.ok(!progress.cardOf('101:0:あい'));
  assert.ok(progress.cardOf('25:0:x'), 'thẻ Minna giữ nguyên');
  const idea = vocab.all.find((w) => w.lesson > 200 && w.reading === 'アイデア');
  assert.strictEqual(progress.cardOf(idea.id).t, 5);
  const saved = JSON.parse(store['mnn-app']);
  assert.strictEqual(saved.v, 8);
  assert.deepStrictEqual(saved.config.learnLessons, [101]);
  assert.deepStrictEqual(saved.config.quizLessons, [25]);
  // Bản cũ trên máy chủ (v1) gộp vào cũng được chuyển mã.
  progress.mergeState({ v: 1, cards: { '101:1:あいかわらず': { ...card, t: 999 } }, log: {}, grammar: {}, config: { updatedAt: 0 } });
  const kw = vocab.all.find((w) => w.lesson > 100 && w.kanji === '相変わらず');
  assert.strictEqual(progress.cardOf(kw.id).t, 999);
  assert.strictEqual(progress.cardOf(ai.id).t, 123, 'mở lại không chuyển mã lần nữa');
  // Mọi từ N3/N2 cũ đều có chỗ mới, không trùng.
  const targets = new Set();
  for (const L in ctx.VOCAB_ID_MAP_V1) for (const [nl, ni] of ctx.VOCAB_ID_MAP_V1[L]) targets.add(nl + ':' + ni);
  assert.strictEqual(targets.size, 2023 + 1652);
});

test('kết quả luyện nghe được lưu và gộp khi đồng bộ', () => {
  const { progress } = loadApp().Minna.core;
  progress.recordListen('m3-01', false);
  progress.recordListen('m3-01', true);
  assert.deepStrictEqual([progress.listenResult('m3-01').n, progress.listenResult('m3-01').c, progress.listenResult('m3-01').ok], [2, 1, true]);
  progress.mergeState({ v: 2, cards: {}, log: {}, grammar: {}, listen: { 'm4-02': { ok: false, n: 1, c: 0, t: Date.now() + 1 } }, config: { updatedAt: 0 } });
  assert.strictEqual(progress.listenResult('m4-02').ok, false);
  assert.strictEqual(progress.listenResult('m3-01').ok, true);
});

test('khoảng ôn tăng dần khi nhớ dễ', () => {
  const { Minna } = loadApp();
  const { srs, utils } = Minna.core;
  let card = null;
  let day = '2026-01-01';
  const ivs = [];
  for (let i = 0; i < 4; i++) {
    card = srs.review(card, srs.Grade.EASY, day, utils.addDays, utils.dayStart(day) + 9 * 3600000);
    ivs.push(card.iv);
    day = card.due;
  }
  assert.ok(ivs[0] >= 2, ivs.join(','));
  for (let i = 1; i < ivs.length; i++) assert.ok(ivs[i] > ivs[i - 1] * 1.5, ivs.join(','));
  assert.ok(card.s > 0 && card.d >= 1 && card.d <= 10);
});

test('quên thì học lại sau 4 giờ (thẻ cũ SM-2 được đổi sang FSRS)', () => {
  const { Minna } = loadApp();
  const { srs, utils } = Minna.core;
  const now = utils.dayStart('2026-01-01') + 9 * 3600000;
  const old = { iv: 20, ef: 2.5, r: 3, l: 0, due: '2026-01-01', t: now - 20 * 86400000 };
  const card = srs.review(old, srs.Grade.AGAIN, '2026-01-01', utils.addDays, now);
  assert.strictEqual(card.l, 1);
  assert.strictEqual(card.at - now, 4 * 3600000);
  assert.strictEqual(srs.isDue(card, '2026-01-01', now + 3600000), false);
  assert.strictEqual(srs.isDue(card, '2026-01-01', now + 4 * 3600000), true);
  const back = srs.review(card, srs.Grade.EASY, '2026-01-01', utils.addDays, now + 4 * 3600000);
  assert.ok(!back.at && back.iv >= 1, JSON.stringify(back));
});

test('thẻ cũ giữ nguyên lịch và trạng thái khi chưa ôn', () => {
  const { Minna } = loadApp();
  const { srs } = Minna.core;
  const old = { iv: 20, ef: 2.5, r: 3, l: 0, due: '2030-01-01', t: 1 };
  assert.strictEqual(srs.isDue(old, '2029-12-31'), false);
  assert.strictEqual(srs.isDue(old, '2030-01-01'), true);
  const iv = srs.nextInterval(old, srs.Grade.EASY, Date.parse('2030-01-01T09:00:00'));
  assert.ok(iv > 20, String(iv));
});

test('chuyển dữ liệu từ định dạng cũ', () => {
  const old = { w: { '25:0:かんがえます': { iv: 20, ef: 2.5, r: 3, l: 0, due: '2030-01-01', t: 1 } }, log: {}, cfg: { np: 15, ls: [30] } };
  const { Minna } = loadApp({ 'mnn-app': JSON.stringify(old) });
  const p = Minna.core.progress;
  assert.strictEqual(p.config.newPerDay, 15);
  assert.strictEqual(JSON.stringify(p.config.learnLessons), "[30]");
  assert.strictEqual(p.statusOf('25:0:かんがえます'), 'known');
});

test('chuyển danh sách "đã thuộc" của bản đầu tiên', () => {
  const { Minna } = loadApp({ 'mnn-known': JSON.stringify(['25:0:かんがえます']) });
  assert.strictEqual(Minna.core.progress.statusOf('25:0:かんがえます'), 'known');
});

test('trả lời sai trong kiểm tra đưa từ vào lịch ôn', () => {
  const { Minna } = loadApp();
  const p = Minna.core.progress;
  const id = Minna.core.vocab.all[0].id;
  p.recordQuizAnswer(id, false);
  assert.strictEqual(p.statusOf(id), 'learn');
  assert.strictEqual(p.dueIds().length, 1);
});

test('sao lưu rồi khôi phục giữ nguyên tiến độ', () => {
  const a = loadApp().Minna.core;
  const id = a.vocab.all[5].id;
  a.progress.grade(id, a.srs.Grade.EASY);
  const backup = a.progress.exportJson();
  const b = loadApp().Minna.core;
  b.progress.importJson(backup);
  assert.strictEqual(b.progress.statusOf(id), 'learn');
});

test('đọc đủ ngữ pháp Minna 1–50 và N3', () => {
  const { grammar } = loadApp().Minna.core;
  assert.strictEqual(grammar.sets.minna1.length, 25);
  assert.strictEqual(grammar.sets.minna1[24].key, 'm25');
  assert.strictEqual(grammar.sets.minna.length, 25);
  assert.strictEqual(grammar.sets.n3.length, 10);
  assert.strictEqual(new Set(grammar.all.map((g) => g.id)).size, grammar.all.length);
  for (const g of grammar.all) assert.ok(g.pattern && g.meaning && g.examples.length, g.id);
});

test('đánh dấu ngữ pháp được gộp khi đồng bộ', () => {
  const a = loadApp().Minna.core;
  const id = a.grammar.all[0].id;
  a.progress.setGrammarKnown(id, true);
  const b = loadApp().Minna.core;
  b.progress.mergeState(a.progress.snapshot());
  assert.strictEqual(b.progress.grammarKnown(id), true);
  b.progress.recordGrammarAnswer(id, false);
  assert.strictEqual(b.progress.grammarKnown(id), false);
});

test('đếm thời gian còn lại tới hạn ôn', () => {
  const { utils } = loadApp().Minna.core;
  const now = new Date(2026, 11, 1, 18, 30).getTime();
  assert.strictEqual(utils.timeUntil('2026-12-02', now).text, 'Còn 5 giờ');
  assert.strictEqual(utils.timeUntil('2026-12-04', now).text, 'Còn 2 ngày');
  assert.strictEqual(utils.timeUntil('2026-12-01', now).state, 'due');
  assert.strictEqual(utils.timeUntil('2026-11-28', now).text, 'Cần ôn ngay (trễ 3 ngày)');
});

test('lịch ôn xếp theo hạn sớm nhất', () => {
  const core = loadApp().Minna.core;
  const [a, b] = core.vocab.all;
  core.progress.grade(a.id, core.srs.Grade.EASY);
  core.progress.grade(b.id, core.srs.Grade.HARD);
  assert.strictEqual(core.progress.schedule().map((x) => x.id).join(','), [b.id, a.id].join(','));
});

test('từ hay quên nhất và kỷ lục chuỗi ngày', () => {
  const core = loadApp().Minna.core;
  const p = core.progress;
  const [a, b] = core.vocab.all;
  p.grade(a.id, core.srs.Grade.AGAIN);
  p.grade(b.id, core.srs.Grade.AGAIN);
  p.grade(b.id, core.srs.Grade.AGAIN);
  assert.strictEqual(p.hardestWords(5).join(','), [b.id, a.id].join(','));
  const st = p.snapshot();
  const t = core.utils.todayKey();
  for (const d of [-10, -9, -8, -2]) st.log[core.utils.addDays(t, d)] = { n: 1, r: 0, q: 0, qc: 0 };
  p.mergeState(st);
  assert.strictEqual(p.bestStreak(), 3);
  assert.strictEqual(p.streak(), 1);
});

test('kanji N5/N4/N3 đủ dữ liệu và thành phần', () => {
  const ctx = {};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'data/kanji.js'), 'utf8'), { window: ctx });
  const K = ctx.KANJI;
  const count = (lv) => Object.values(K).filter((k) => k.lv === lv).length;
  assert.deepStrictEqual([count(5), count(4), count(3), count(2)], [79, 166, 367, 367]);
  for (const [ch, k] of Object.entries(K)) {
    assert.ok(k.hv && k.vi && k.s && k.p.length, ch);
    for (const part of k.c) assert.ok(ctx.KANJI_PARTS[part], `${ch}: thiếu thành phần ${part}`);
  }
});

test('câu sai ở Kiểm tra không trừ chỉ tiêu từ mới; vòng tròn đếm theo số từ', () => {
  const core = loadApp().Minna.core;
  const p = core.progress;
  const [a, b, c] = core.vocab.all;
  const before = p.newLeftToday();
  p.recordQuizAnswer(a.id, false);
  assert.strictEqual(p.newLeftToday(), before);
  assert.ok(p.dueIds().includes(a.id));
  p.grade(b.id, core.srs.Grade.GOOD);
  p.grade(c.id, core.srs.Grade.GOOD);
  p.grade(c.id, core.srs.Grade.GOOD);
  const done = p.wordsDoneOn(core.utils.todayKey());
  assert.strictEqual(done.sort().join(','), [b.id, c.id].sort().join(','));
});

test('thẻ kanji không tính vào chỉ tiêu từ mới', () => {
  const core = loadApp().Minna.core;
  const p = core.progress;
  const before = p.newLeftToday();
  p.grade(p.kanjiId('日'), core.srs.Grade.EASY);
  assert.strictEqual(p.newLeftToday(), before);
  assert.strictEqual(p.kanjiNewLeftToday(), p.config.kanjiPerDay - 1);
  assert.strictEqual(p.schedule().length, 0);
  assert.strictEqual(p.statusOf('k:日'), 'learn');
});

test('lang.js mặc định là tiếng Nhật, lưu/đọc mnn-lang và bỏ qua mã lạ', () => {
  const { Minna, store } = loadApp();
  const { lang } = Minna.core;
  assert.strictEqual(lang.getCode(), 'ja');
  assert.strictEqual(lang.current().speechLang, 'ja-JP');
  assert.strictEqual(lang.current().storageKey, 'mnn-app');
  assert.strictEqual(lang.isViewEnabled('radicals'), true);

  assert.strictEqual(lang.setCode('zh'), true);
  assert.strictEqual(JSON.parse(store['mnn-lang']), 'zh');
  assert.strictEqual(lang.getCode(), 'zh');
  assert.strictEqual(lang.current().speechLang, 'zh-CN');
  assert.strictEqual(lang.current().storageKey, 'mnn-app-zh');
  assert.strictEqual(lang.isViewEnabled('radicals'), true);
  assert.strictEqual(lang.isViewEnabled('listen'), true);
  assert.strictEqual(lang.isViewEnabled('today'), true);

  assert.strictEqual(lang.setCode('xx'), false);
  assert.strictEqual(lang.getCode(), 'zh');

  const bad = loadApp({ 'mnn-lang': JSON.stringify('fr') }).Minna.core.lang;
  assert.strictEqual(bad.getCode(), 'ja');
});

test('đổi ngôn ngữ tách khoá lưu và không làm đổi thẻ tiếng Nhật', () => {
  const appJa1 = loadApp();
  const { progress: pJa1, vocab, srs } = appJa1.Minna.core;
  const wordId = vocab.all[0].id;
  pJa1.grade(wordId, srs.Grade.EASY);
  const savedJaBefore = appJa1.store['mnn-app'];
  assert.ok(savedJaBefore);
  assert.strictEqual(pJa1.STORAGE_KEY, 'mnn-app');

  // Đổi sang tiếng Trung và mở lại app với cùng localStorage
  appJa1.Minna.core.lang.setCode('zh');
  const appZh = loadApp(appJa1.store);
  const pZh = appZh.Minna.core.progress;
  assert.strictEqual(pZh.STORAGE_KEY, 'mnn-app-zh');
  assert.strictEqual(pZh.cardOf(wordId), null);
  pZh.grade('1001:0:ni3hao3', srs.Grade.GOOD);
  assert.ok(appZh.store['mnn-app-zh']);
  assert.strictEqual(appZh.store['mnn-app'], savedJaBefore);

  // Đổi lại tiếng Nhật: thẻ tiếng Nhật còn nguyên vẹn
  appZh.Minna.core.lang.setCode('ja');
  const appJa2 = loadApp(appZh.store);
  assert.strictEqual(appJa2.store['mnn-app'], savedJaBefore);
  assert.strictEqual(
    JSON.stringify(appJa2.Minna.core.progress.cardOf(wordId)),
    JSON.stringify(pJa1.cardOf(wordId))
  );
});

test('cloud.js gộp/đẩy trường zh và chịu được payload cũ chưa có zh', () => {
  const app = loadApp();
  const { progress, cloud, vocab, srs } = app.Minna.core;
  const jaWord = vocab.all[0].id;
  progress.grade(jaWord, srs.Grade.EASY);

  // 1. Payload cũ chỉ có tiếng Nhật (không có zh) không làm hỏng gì
  const oldRemote = {
    v: 2,
    cards: { [vocab.all[1].id]: { iv: 5, ef: 2.5, r: 1, l: 0, due: '2030-01-01', t: 9999999999999 } },
    log: {},
    grammar: {},
    config: { updatedAt: 0 },
  };
  cloud.applyRemotePayload(oldRemote);
  assert.ok(progress.cardOf(jaWord));
  assert.ok(progress.cardOf(vocab.all[1].id));
  assert.strictEqual(app.store['mnn-app-zh'], undefined);

  // 2. Payload mới có trường zh: gộp vào mnn-app-zh ngay cả khi đang ở ja
  const withZh = {
    v: 2,
    cards: {},
    log: {},
    grammar: {},
    config: { updatedAt: 0 },
    zh: {
      v: 2,
      cards: { '1001:0:ni3hao3': { iv: 3, ef: 2.5, r: 1, l: 0, due: '2030-01-01', t: 500 } },
      log: {},
      grammar: {},
      config: { updatedAt: 10 },
    },
  };
  cloud.applyRemotePayload(withZh);
  const zhStored = JSON.parse(app.store['mnn-app-zh']);
  assert.strictEqual(zhStored.cards['1001:0:ni3hao3'].t, 500);

  // 3. buildRemotePayload giữ cả hai ngôn ngữ
  const pushedFromJa = cloud.buildRemotePayload();
  assert.ok(pushedFromJa.cards[jaWord]);
  assert.strictEqual(pushedFromJa.zh.cards['1001:0:ni3hao3'].t, 500);

  // 4. Khi đang ở zh, đồng bộ vẫn giữ và đẩy đủ cả ja lẫn zh
  app.Minna.core.lang.setCode('zh');
  const appZh = loadApp(app.store);
  const pushedFromZh = appZh.Minna.core.cloud.buildRemotePayload();
  assert.ok(pushedFromZh.cards[jaWord]);
  assert.strictEqual(pushedFromZh.zh.cards['1001:0:ni3hao3'].t, 500);
});

test('pinyin.js nhận dấu thanh, số thanh và không dấu; từ chối sai thanh', () => {
  const { pinyin } = loadApp().Minna.core;
  assert.strictEqual(pinyin.matches('nǐhǎo', 'nǐhǎo'), true);
  assert.strictEqual(pinyin.matches('ni3hao3', 'nǐhǎo'), true);
  assert.strictEqual(pinyin.matches('ni3 hao3', 'nǐhǎo'), true);
  assert.strictEqual(pinyin.matches('nihao', 'nǐhǎo'), true);
  assert.strictEqual(pinyin.matches('ni2hao3', 'nǐhǎo'), false);
  assert.strictEqual(pinyin.matches('xiexie', 'xièxie'), true);
  assert.strictEqual(pinyin.matches('xie4xie', 'xièxie'), true);
  assert.strictEqual(pinyin.matches('xie4xie5', 'xièxie'), true);
  assert.strictEqual(pinyin.matches('nv3er2', "nǚ'ér"), true);
  assert.strictEqual(pinyin.matches('nver', "nǚ'ér"), true);
  assert.strictEqual(pinyin.matches('youdianr', 'yǒu(yī)diǎnr'), true);
  assert.strictEqual(pinyin.matches('youyidianr', 'yǒu(yī)diǎnr'), true);
  assert.strictEqual(pinyin.matches('', 'nǐhǎo'), false);
});

test('chế độ tiếng Trung nạp đủ 11.000 từ HSK 1–9 (7 cấp độ), không trùng số bài', () => {
  const { Minna } = loadApp({ 'mnn-lang': JSON.stringify('zh') });
  const { vocab, progress } = Minna.core;
  assert.strictEqual(vocab.all.length, 10985);
  assert.strictEqual(vocab.groups.length, 7);
  assert.strictEqual(
    JSON.stringify(vocab.groups.map((g) => vocab.wordsOf(g.lessons).length)),
    JSON.stringify([300, 200, 500, 1000, 1600, 1800, 5585])
  );
  assert.strictEqual(vocab.label(1001), 'Bài 1');
  assert.strictEqual(vocab.label(4001), 'Bài 1');
  assert.strictEqual(vocab.label(5001), 'Bài 1');
  assert.strictEqual(vocab.label(6001), 'Bài 1');
  assert.strictEqual(vocab.label(7001), 'Bài 1');
  assert.deepStrictEqual(JSON.parse(JSON.stringify(progress.config.learnLessons)), [1001]);
  assert.strictEqual(progress.config.lessonLevel, 'hsk1');
  for (const w of vocab.all) {
    assert.ok(w.kanji && w.reading && w.meaning, w.id);
  }
});

test('data/hanzi-zh.js đủ 655 chữ Hán HSK 1–3 kèm pinyin, Hán Việt, bộ thủ và nét viết', () => {
  const { Minna, ctx } = loadApp({ 'mnn-lang': JSON.stringify('zh') });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'data/hanzi-zh.js'), 'utf8'), ctx, { filename: 'data/hanzi-zh.js' });
  const H = ctx.HANZI_ZH;
  const expectedChars = new Set();
  for (const w of Minna.core.vocab.all.filter((x) => x.lesson < 4000)) {
    for (const ch of w.kanji) {
      if (ch >= '\u4e00' && ch <= '\u9fff') expectedChars.add(ch);
    }
  }
  assert.strictEqual(expectedChars.size, 655);
  assert.strictEqual(Object.keys(H).length, 655);
  for (const ch of expectedChars) {
    const d = H[ch];
    assert.ok(d && d.hv && d.vi && d.py && d.rad && [1, 2, 3].includes(d.lv) && Array.isArray(d.p) && d.p.length > 0, ch);
    assert.ok(typeof d.s === 'string' && d.s.length > 0, `${ch}: thiếu Cách nhớ s`);
    assert.ok(['tuong-hinh', 'hoi-y', 'hinh-thanh', ''].includes(d.e), `${ch}: loại cấu tạo e không hợp lệ`);
  }
});

test('chế độ tiếng Trung nạp đủ ngữ pháp HSK 1–3 (15+15+20 bài, mỗi mẫu có ví dụ pinyin)', () => {
  const { Minna } = loadApp({ 'mnn-lang': JSON.stringify('zh') });
  const { grammar, progress } = Minna.core;
  assert.strictEqual(grammar.sets.hsk1.length, 15);
  assert.strictEqual(grammar.sets.hsk2.length, 15);
  assert.strictEqual(grammar.sets.hsk3.length, 20);
  assert.strictEqual(progress.config.grammarSet, 'hsk1');
  assert.strictEqual(progress.config.grammarGroup, 'hsk1-1');
  assert.ok(grammar.all.length >= 60);
  for (const item of grammar.all) {
    assert.ok(item.pattern && item.meaning && item.form, item.id);
    assert.ok(item.examples.length >= 2 && item.examples.length <= 3, item.id);
    for (const ex of item.examples) {
      assert.strictEqual(ex.length, 3, item.id);
      assert.ok(ex[0] && ex[1] && ex[2], item.id);
    }
  }
});

test('SC-008 (012): không còn LISTEN_ZH hay listening-zh trong index.html và js/', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  assert.ok(!/LISTEN_ZH|listening-zh/.test(html), 'index.html vẫn còn listening-zh/LISTEN_ZH');
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    return d.isDirectory() ? walk(p) : (d.name.endsWith('.js') ? [p] : []);
  });
  for (const f of walk(path.join(__dirname, '..', 'js'))) {
    const txt = fs.readFileSync(f, 'utf8');
    assert.ok(!/LISTEN_ZH|listening-zh/.test(txt), `${f} vẫn còn listening-zh/LISTEN_ZH`);
  }
  assert.ok(!fs.existsSync(path.join(__dirname, '..', 'data/listening-zh.js')));
});

test('SC-001 & SC-003 (013): mọi từ HSK 1–3 đều có w.ex và câu ví dụ chứa từ đó', () => {
  const { Minna } = loadApp({ 'mnn-lang': JSON.stringify('zh') });
  const hsk13 = Minna.core.vocab.all.filter((w) => w.lesson >= 1001 && w.lesson <= 3999);
  assert.strictEqual(hsk13.length, 1000);
  for (const w of hsk13) {
    assert.ok(Array.isArray(w.ex) && w.ex.length >= 3, `thiếu w.ex cho ${w.id} (${w.kanji})`);
    const base = w.kanji.replace(/（[^）]*）|\([^)]*\)/g, '');
    const full = w.kanji.replace(/[（()）]/g, '');
    assert.ok(w.ex[0].includes(base) || w.ex[0].includes(full), `ví dụ "${w.ex[0]}" không chứa "${w.kanji}"`);
  }
});

test('data/radicals-zh.js ánh xạ đủ 214 bộ thủ giản thể và liên kết chữ Hán HSK 1–3', () => {
  const { ctx } = loadApp({ 'mnn-lang': JSON.stringify('zh') });
  for (const f of ['data/hanzi-zh.js', 'data/radicals.js', 'data/radicals-zh.js']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), ctx, { filename: f });
  }
  assert.strictEqual(ctx.RADICALS_ZH.length, 214);
  const yan = ctx.RADICALS_ZH.find((r) => r.c === '言');
  assert.strictEqual(yan.sv, '讠');
  assert.ok(yan.ks.includes('谢') && yan.ks.includes('说'));
  for (const sRad of [...'讠钅饣纟贝见车门马鸟页鱼']) {
    assert.ok(ctx.RADICALS_ZH.some((r) => r.sv === sRad || (r.v && r.v.includes(sRad))), `Thiếu bộ giản thể ${sRad}`);
  }
  const allLinked = new Set(ctx.RADICALS_ZH.flatMap((r) => [...r.ks]));
  for (const ch of Object.keys(ctx.HANZI_ZH)) {
    assert.ok(allLinked.has(ch), `${ch}: chưa thuộc bộ thủ nào`);
  }
});

test('pinyinRuby chuyển đúng 多音字, giữ nguyên dấu câu/số/chữ Latinh và thoát HTML', () => {
  const { pinyinRuby } = loadApp().Minna.core.utils;
  assert.ok(pinyinRuby('银行').includes('<ruby>行<rt>háng</rt></ruby>'));
  assert.ok(pinyinRuby('行不行').includes('<ruby>行<rt>xíng</rt></ruby>'));
  assert.ok(pinyinRuby('长大').includes('<ruby>长<rt>zhǎng</rt></ruby>'));
  assert.ok(pinyinRuby('很长').includes('<ruby>长<rt>cháng</rt></ruby>'));
  assert.ok(pinyinRuby('觉得').includes('<ruby>觉<rt>jué</rt></ruby>'));
  assert.ok(pinyinRuby('睡觉').includes('<ruby>觉<rt>jiào</rt></ruby>'));
  assert.strictEqual(pinyinRuby('A1：<tag>'), 'A1：&lt;tag&gt;');
});

test('progress.js lưu kết quả luyện viết chữ Hán và chuyển dữ liệu từ v2 sang v3', () => {
  const oldV2 = { v: 2, cards: { '1001:0:nǐ': { iv: 1, t: 10 } }, log: {}, grammar: {}, listen: {}, config: { updatedAt: 1 } };
  const { Minna, store } = loadApp({ 'mnn-lang': JSON.stringify('zh'), 'mnn-app-zh': JSON.stringify(oldV2) });
  const { progress } = Minna.core;
  const saved = JSON.parse(store['mnn-app-zh']);
  assert.strictEqual(saved.v, 8);
  assert.deepStrictEqual(saved.writing, {});

  progress.recordWriting('好', 4, 6);
  progress.recordWriting('好', 6, 6);
  const w = progress.writingOf('好');
  assert.strictEqual(w.n, 2);
  assert.strictEqual(w.best, 6);
  assert.strictEqual(w.total, 6);
  assert.ok(w.last);
});

test('lang.t trả đúng nhãn tiếng Nhật và tiếng Trung (Kanji vs Chữ Hán)', () => {
  const { Minna: jaMinna } = loadApp();
  assert.strictEqual(jaMinna.core.lang.t('kanjiPanelInWord'), 'Học kanji trong từ này');
  assert.strictEqual(jaMinna.core.lang.t('kanjiPanelTitle'), 'Học kanji');
  assert.strictEqual(jaMinna.core.lang.t('kanjiNew'), 'kanji mới');
  assert.strictEqual(jaMinna.core.lang.t('kanjiReview'), 'lượt ôn kanji');

  const { Minna: zhMinna } = loadApp({ 'mnn-lang': JSON.stringify('zh') });
  assert.strictEqual(zhMinna.core.lang.t('kanjiPanelInWord'), 'Chữ Hán trong từ này');
  assert.strictEqual(zhMinna.core.lang.t('kanjiPanelTitle'), 'Chữ Hán');
  assert.strictEqual(zhMinna.core.lang.t('kanjiNew'), 'chữ Hán mới');
  assert.strictEqual(zhMinna.core.lang.t('kanjiReview'), 'lượt ôn chữ Hán');

  for (const key of Object.keys(zhMinna.core.lang.PACKAGES.ja.ui)) {
    assert.ok(zhMinna.core.lang.PACKAGES.zh.ui[key], `Thiếu nhãn zh cho khóa ${key}`);
  }
});

test('KanjiPanel ở chế độ zh hiển thị "Chữ Hán trong từ này" và dữ liệu HANZI_ZH', () => {
  const { ctx, Minna } = loadApp({ 'mnn-lang': JSON.stringify('zh') });
  ctx.RADICALS = [];
  ctx.RADICAL_ANIM = {};
  ctx.KANJI_DECOMP = {};
  ctx.clearTimeout = () => {};
  ctx.setTimeout = () => 0;
  for (const f of ['data/hanzi-zh.js', 'js/ui/kanji-panel.js']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), ctx, { filename: f });
  }
  const el = { innerHTML: '', addEventListener() {}, querySelector() { return null; } };
  const panel = new Minna.ui.KanjiPanel(el);
  panel.show({ kanji: '你好' });
  assert.ok(el.innerHTML.includes('Chữ Hán trong từ này'));
  assert.ok(!el.innerHTML.includes('Học kanji'));
  assert.ok(el.innerHTML.includes('Pinyin'));
  assert.ok(el.innerHTML.includes(ctx.HANZI_ZH['你'].hv));

  panel.show(null);
  assert.ok(el.innerHTML.includes('Chữ Hán'));
  assert.ok(!el.innerHTML.includes('Học kanji'));
});

test('Chế độ zh nạp hanzi-writer đúng thẻ script, CSS không đè .hw-box và hiện nút Xem nét', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  assert.ok(!html.includes('<\\\\/script>'), 'index.html vẫn còn <\\\\/script> làm hỏng thẻ nạp hanzi-writer-zh.js');
  assert.ok(html.includes('data/hanzi-writer-zh.js'));

  const css = fs.readFileSync(path.join(__dirname, '..', 'css/kanji.css'), 'utf8');
  assert.ok(css.includes('.ksvg > svg path'), 'css/kanji.css phải giới hạn .ksvg > svg path để không đè HanziWriter');

  const { ctx, Minna } = loadApp({ 'mnn-lang': JSON.stringify('zh') });
  ctx.RADICALS = [];
  ctx.RADICAL_ANIM = {};
  ctx.KANJI_DECOMP = {};
  ctx.clearTimeout = () => {};
  ctx.setTimeout = () => 0;
  for (const f of ['data/hanzi-zh.js', 'vendor/hanzi-writer.min.js', 'data/hanzi-writer-zh.js', 'js/ui/hanzi-writer.js', 'js/ui/kanji-panel.js']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), ctx, { filename: f });
  }
  let animated = false;
  ctx.HanziWriter.create = (target, ch) => ({
    animateCharacter() { animated = ch === '你'; },
  });
  const el = {
    innerHTML: '',
    addEventListener() {},
    querySelector(sel) { return sel === '#hw-preview' ? { clientWidth: 150, innerHTML: '' } : null; },
  };
  const panel = new Minna.ui.KanjiPanel(el);
  panel.show({ kanji: '你' });
  assert.ok(el.innerHTML.includes('id="hw-preview"'));
  assert.ok(el.innerHTML.includes('▶ Xem nét'));
  assert.ok(el.innerHTML.includes('✍ Luyện viết'));
  assert.ok(!el.innerHTML.includes('<svg viewBox="0 0 109 109"'));
  assert.ok(animated);
});

test('progress.js v4 gộp 3 danh sách bài cũ thành zhLessons và giữ nguyên thẻ từ, k:, r:', () => {
  const oldV3 = {
    v: 3,
    cards: {
      '1001:0:nǐ': { iv: 3, t: 10 },
      'k:你': { iv: 2, t: 20 },
      'r:9': { iv: 5, t: 30 },
    },
    log: {},
    grammar: {},
    listen: {},
    writing: { '你': { n: 1, best: 7, total: 7, last: 50 } },
    config: {
      learnLessons: [1001, 1002],
      quizLessons: [1002, 1003],
      cardLessons: [1001, 1004],
      updatedAt: 100,
    },
  };
  const { Minna, store } = loadApp({ 'mnn-lang': JSON.stringify('zh'), 'mnn-app-zh': JSON.stringify(oldV3) });
  const { progress } = Minna.core;
  const saved = JSON.parse(store['mnn-app-zh']);
  assert.strictEqual(saved.v, 8);
  assert.deepStrictEqual(saved.config.zhLessons, [1001, 1002, 1003, 1004]);
  assert.strictEqual(saved.config.zhCurrent, null);
  assert.strictEqual(saved.config.zhChunk, 5);
  assert.strictEqual(saved.config.zhWriteStep, true);
  assert.strictEqual(saved.config.zhQuizMode, 'choice');
  assert.ok(saved.cards['1001:0:nǐ']);
  assert.ok(saved.cards['k:你']);
  assert.ok(saved.cards['r:9']);
  assert.strictEqual(progress.writingOf('你').best, 7);

  const { Minna: jaMinna } = loadApp();
  assert.strictEqual(jaMinna.core.progress.config.zhLessons, undefined);
});

test('learnflow: 1 từ có 2 chữ mới tạo 1 thẻ từ + 2 thẻ chữ và giảm chỉ tiêu từ mới đi 1 (SC-003)', () => {
  const { ctx, Minna } = loadApp({ 'mnn-lang': JSON.stringify('zh') });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'data/hanzi-zh.js'), 'utf8'), ctx, { filename: 'data/hanzi-zh.js' });
  const { progress, learnflow, vocab, srs } = Minna.core;
  const { Grade } = srs;

  assert.strictEqual(learnflow.currentLesson(), 1001);
  assert.strictEqual(learnflow.firstGrade({ firstTry: true }), Grade.GOOD);
  assert.strictEqual(learnflow.firstGrade({ firstTry: false, missesBeforeCorrect: 1 }), Grade.HARD);
  assert.strictEqual(learnflow.firstGrade({ firstTry: false, missesBeforeCorrect: 2 }), Grade.AGAIN);

  const word = vocab.wordsOf([1001]).find((w) => w.kanji && [...new Set([...w.kanji].filter((c) => ctx.HANZI_ZH[c]))].length === 2);
  assert.ok(word, 'Tìm được từ có 2 chữ Hán mới trong bài 1001');

  const beforeQuota = progress.newLeftToday();
  const newChars = learnflow.newCharsOf(word);
  assert.strictEqual(newChars.length, 2);

  progress.updateConfig({ zhAutoChars: true });
  progress.grade(word.id, learnflow.firstGrade({ firstTry: true }));
  const added = learnflow.addCharCards(word);
  assert.strictEqual(added.length, 2);
  assert.ok(progress.cardOf(word.id));
  assert.ok(progress.cardOf(progress.kanjiId(added[0])));
  assert.ok(progress.cardOf(progress.kanjiId(added[1])));
  assert.strictEqual(progress.newLeftToday(), beforeQuota - 1);
  assert.strictEqual(learnflow.newCharsOf(word).length, 0);

  const chunk = learnflow.nextChunk(5, { lesson: 1001 });
  assert.ok(chunk.length > 0 && chunk.length <= 5);
  assert.ok(!chunk.some((w) => w.id === word.id));
});

test('router: zh có 6 mục menu và đổi hướng đường dẫn cũ; ja giữ nguyên (SC-002, SC-006)', () => {
  const { ctx: zhCtx, Minna: zhMinna } = loadApp({ 'mnn-lang': JSON.stringify('zh') });
  assert.deepStrictEqual([...zhMinna.core.lang.current().nav], ['today', 'learn', 'review', 'kanji', 'grammar', 'stats']);
  zhCtx.location = { hash: '' };
  zhMinna.views = {};
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js/router.js'), 'utf8'), zhCtx, { filename: 'js/router.js' });
  assert.deepStrictEqual({ ...zhMinna.router.resolve('#quiz') }, { name: 'learn', param: 'quiz' });
  assert.deepStrictEqual({ ...zhMinna.router.resolve('#cards') }, { name: 'learn', param: 'cards' });
  assert.deepStrictEqual({ ...zhMinna.router.resolve('#radicals') }, { name: 'kanji', param: 'radicals' });
  assert.deepStrictEqual({ ...zhMinna.router.resolve('#listen') }, { name: 'grammar', param: 'listen' });
  assert.deepStrictEqual({ ...zhMinna.router.resolve('#learn/list') }, { name: 'learn', param: 'list' });

  const { ctx: jaCtx, Minna: jaMinna } = loadApp();
  assert.deepStrictEqual([...jaMinna.core.lang.current().nav], ['today', 'learn', 'review', 'topics', 'kanji', 'grammar', 'stats']);
  assert.ok(zhMinna.core.lang.current().disabledViews.includes('topics'));
  assert.strictEqual(jaMinna.core.lang.t('navLearn'), 'Học');
  jaCtx.location = { hash: '' };
  jaMinna.views = {};
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js/router.js'), 'utf8'), jaCtx, { filename: 'js/router.js' });
  assert.deepStrictEqual({ ...jaMinna.router.resolve('#quiz') }, { name: 'learn', param: 'quiz' });
  assert.deepStrictEqual({ ...jaMinna.router.resolve('#cards') }, { name: 'learn', param: 'cards' });
  assert.deepStrictEqual({ ...jaMinna.router.resolve('#radicals') }, { name: 'kanji', param: 'radicals' });
  assert.deepStrictEqual({ ...jaMinna.router.resolve('#listen') }, { name: 'grammar', param: 'listen' });
});

test('progress.dueIds/schedule ở zh gộp từ + k:, lọc bỏ r: nhưng vẫn giữ dữ liệu r:', () => {
  const saved = {
    v: 4,
    cards: {
      '1001:0:nǐ': { iv: 1, due: '2020-01-01', t: 10 },
      'k:你': { iv: 1, due: '2020-01-01', t: 20 },
      'r:9': { iv: 1, due: '2020-01-01', t: 30 },
    },
    log: {},
    grammar: {},
    listen: {},
    writing: {},
    config: { updatedAt: 1, zhAutoChars: true },
  };
  const { ctx, Minna } = loadApp({ 'mnn-lang': JSON.stringify('zh'), 'mnn-app-zh': JSON.stringify(saved) });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'data/hanzi-zh.js'), 'utf8'), ctx, { filename: 'data/hanzi-zh.js' });
  const { progress } = Minna.core;
  const due = progress.dueIds();
  assert.ok(due.includes('1001:0:nǐ'));
  assert.ok(due.includes('k:你'));
  assert.ok(!due.includes('r:9'));
  assert.ok(progress.cardOf('r:9'), 'Thẻ bộ thủ cũ vẫn được giữ');
});

test('Gói ngôn ngữ zh không còn chuỗi giao diện nào chứa "kanji" (SC-005)', () => {
  const { Minna } = loadApp({ 'mnn-lang': JSON.stringify('zh') });
  const ui = Minna.core.lang.PACKAGES.zh.ui;
  for (const [k, v] of Object.entries(ui)) {
    assert.ok(!/kanji/i.test(v), `Khóa ui.${k} của zh vẫn chứa "kanji": ${v}`);
  }
});

test('SC-001: học xong bài 1 vẫn mở ngữ pháp/lật thẻ đúng bài 1 qua tham số router', () => {
  const { ctx, Minna } = loadApp({ 'mnn-lang': JSON.stringify('zh') });
  ctx.location = { hash: '' };
  Minna.views = {};
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js/router.js'), 'utf8'), ctx, { filename: 'js/router.js' });
  const { vocab, progress, learnflow, srs } = Minna.core;

  for (const w of vocab.wordsOf([1001])) progress.grade(w.id, srs.Grade.GOOD);
  const finishedLesson = 1001;
  assert.strictEqual(learnflow.advanceIfDone(), 1002);
  assert.deepStrictEqual({ ...Minna.router.resolve(`#grammar/${finishedLesson}`) }, { name: 'grammar', param: '1001' });
  assert.deepStrictEqual({ ...Minna.router.resolve(`#learn/cards/${finishedLesson}`) }, { name: 'learn', param: 'cards/1001' });
});

test('SC-002: zhAutoChars tắt (mặc định) chỉ ôn từ đã học; bật mới thêm chữ của từ đã học', () => {
  const { ctx, Minna } = loadApp({
    'mnn-lang': JSON.stringify('zh'),
    'mnn-app-zh': JSON.stringify({
      v: 5,
      cards: { 'k:好': { iv: 1, due: '2020-01-01', t: 1 } },
      log: {}, grammar: {}, listen: {}, writing: {},
      config: { updatedAt: 1, zhAutoChars: false },
    }),
  });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'data/hanzi-zh.js'), 'utf8'), ctx, { filename: 'data/hanzi-zh.js' });
  const { vocab, progress, learnflow, srs } = Minna.core;
  assert.strictEqual(progress.config.zhAutoChars, false);
  // Thẻ k:好 có sẵn không bị xoá nhưng bị ẩn khỏi hàng ôn khi công tắc tắt.
  assert.ok(progress.cardOf('k:好'));
  assert.ok(!progress.dueIds().includes('k:好'));

  const fiveWords = vocab.wordsOf([1001]).slice(0, 5);
  for (const w of fiveWords) {
    progress.grade(w.id, srs.Grade.GOOD);
    assert.strictEqual(learnflow.addCharCards(w).length, 0);
  }
  const charIdsAfterOff = progress.schedule().filter((x) => progress.isKanjiId(x.id));
  assert.strictEqual(charIdsAfterOff.length, 0);

  // Bật công tắc: k:好 hiện lại và chỉ thêm chữ của 5 từ đã học.
  progress.updateConfig({ zhAutoChars: true });
  learnflow.backfillLearnedChars();
  assert.ok(progress.dueIds().includes('k:好'));
  const expectedChars = new Set(fiveWords.flatMap((w) => [...(w.kanji || '')].filter((c) => ctx.HANZI_ZH[c])));
  for (const ch of expectedChars) assert.ok(progress.cardOf(progress.kanjiId(ch)));
});

test('SC-003: guidedState lưu và khôi phục đúng bài, nhóm, bước, vị trí từ sessionStorage', () => {
  const { ctx, Minna } = loadApp({ 'mnn-lang': JSON.stringify('zh') });
  const sStore = {};
  ctx.sessionStorage = {
    getItem: (k) => (k in sStore ? sStore[k] : null),
    setItem: (k, v) => { sStore[k] = String(v); },
    removeItem: (k) => { delete sStore[k]; },
  };
  const { vocab, guidedState } = Minna.core;
  const chunk = vocab.wordsOf([1001]).slice(0, 5);
  guidedState.save({
    lesson: 1001,
    ignoreQuota: false,
    chunk,
    chunkNum: 2,
    totalChunks: 3,
    step: 'intro',
    idx: 3,
    chars: ['你', '好'],
    charIdx: 0,
    quizQueue: [],
    misses: {},
    answered: null,
    totalWords: 5,
    totalNewChars: 0,
    totalWrong: 1,
  });

  const loaded = guidedState.load();
  assert.strictEqual(loaded.lesson, 1001);
  assert.strictEqual(loaded.chunkNum, 2);
  assert.strictEqual(loaded.step, 'intro');
  assert.strictEqual(loaded.idx, 3);
  assert.strictEqual(loaded.chunk.length, 5);
  assert.strictEqual(loaded.chunk[3].id, chunk[3].id);

  guidedState.clear();
  assert.strictEqual(guidedState.load(), null);
});

test('KanjiPanel ở zh hiện mục "📜 Nhìn hình nhớ chữ" cho các chữ có hình và ghi chú phồn thể (SC-003)', () => {
  const { ctx, Minna } = loadApp({ 'mnn-lang': JSON.stringify('zh') });
  ctx.RADICALS = [];
  ctx.KANJI_DECOMP = {};
  ctx.clearTimeout = () => {};
  ctx.setTimeout = () => 0;
  for (const f of ['data/hanzi-zh.js', 'data/radical-anim.js', 'data/symbol-anim.js', 'js/ui/kanji-panel.js']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), ctx, { filename: f });
  }
  const withPic = Object.keys(ctx.HANZI_ZH).filter((ch) => Minna.ui.pictureSection(ch));
  assert.ok(withPic.length >= 60, `Chỉ có ${withPic.length} chữ có hình`);
  const shan = Minna.ui.pictureSection('山');
  assert.ok(shan.includes('📜 Nhìn hình nhớ chữ'));
  const ma = Minna.ui.pictureSection('马');
  assert.ok(ma.includes('Hình gốc của dạng phồn thể 馬'));
});

test('SC-001 & SC-002: câu Cách nhớ không còn mẫu vô nghĩa, 100% HSK 1 có override, không gán nhãn giả', () => {
  const { ctx } = loadApp({ 'mnn-lang': JSON.stringify('zh') });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'data/hanzi-zh.js'), 'utf8'), ctx, { filename: 'data/hanzi-zh.js' });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'data/makemeahanzi-zh.js'), 'utf8'), ctx, { filename: 'data/makemeahanzi-zh.js' });
  const ov = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'tools/hsk/mnemonics-override.json'), 'utf8'));
  for (const [ch, d] of Object.entries(ctx.HANZI_ZH)) {
    assert.ok(!d.s.includes('mô phỏng hình dáng gắn với ý'), `${ch}: còn mẫu cũ`);
    assert.ok(!d.s.includes('→ gợi ý nghĩa'), `${ch}: còn mẫu cũ`);
    if (d.lv === 1) assert.ok(ov[ch] && ov[ch].s, `${ch}: HSK 1 thiếu override`);
    const m = ctx.MMAH_ZH[ch];
    if (!m || !m.ety) assert.notStrictEqual(d.e, 'hoi-y', `${ch}: không có ety không được gán hoi-y`);
  }
  assert.ok(ctx.HANZI_ZH['好'].vi.includes('tốt'));
  assert.ok(!ctx.HANZI_ZH['好'].vi.includes('thích'));
});

test('resolveAudioSrc tra đúng file mp3 từ, chữ đơn → âm tiết, và fallback null khi không có file', () => {
  const { ctx, Minna } = loadApp({ 'mnn-lang': JSON.stringify('zh') });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'data/hanzi-zh.js'), 'utf8'), ctx, { filename: 'data/hanzi-zh.js' });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'data/audio-zh.js'), 'utf8'), ctx, { filename: 'data/audio-zh.js' });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js/ui/components.js'), 'utf8'), ctx, { filename: 'js/ui/components.js' });

  const { resolveAudioSrc } = Minna.ui.components;
  const srcWord = resolveAudioSrc({ kanji: '学生', reading: 'xuéshēng' });
  assert.ok(srcWord && srcWord.startsWith('audio/zh/hsk/cmn-'));
  const srcChar = resolveAudioSrc({ kanji: '好', reading: 'hǎo' });
  assert.ok(srcChar && (srcChar.startsWith('audio/zh/hsk/') || srcChar.startsWith('audio/zh/syllabs/')));
  const srcMiss = resolveAudioSrc({ kanji: '不存在的词', reading: 'bucunzaideci' });
  assert.strictEqual(srcMiss, null);

  const { ctx: jaCtx, Minna: jaMinna } = loadApp();
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js/ui/components.js'), 'utf8'), jaCtx, { filename: 'js/ui/components.js' });
  assert.strictEqual(jaMinna.ui.components.resolveAudioSrc({ kanji: '愛', reading: 'あい' }), null);
});

test('SC-001 (006): mọi bài zh có tên đồng nhất và không còn "HSK n bổ sung"', () => {
  const { Minna } = loadApp({ 'mnn-lang': JSON.stringify('zh') });
  const { vocab } = Minna.core;
  for (const l of vocab.lessons) {
    const lbl = vocab.lessonLabel(l);
    assert.ok(/^HSK (1|2|3|4|5|6|7–9) · Bài \d+/.test(lbl.main), `Sai mẫu tên bài ${l}: ${lbl.main}`);
    assert.ok(!/bổ sung/i.test(lbl.main), `Còn chữ bổ sung ở bài ${l}: ${lbl.main}`);
  }
  const l3 = vocab.lessonLabel(1003);
  assert.strictEqual(l3.main, 'HSK 1 · Bài 3 · Bạn tên là gì?');
  assert.ok(l3.sub.includes('你叫什么名字'));
  const l16 = vocab.lessonLabel(1016);
  assert.strictEqual(l16.main, 'HSK 1 · Bài 16 · Đại từ & từ chỉ định');
  assert.ok(l16.sub.includes('Mở rộng'));
});

test('SC-002 & SC-003 (006): HSK 4-6 có nghĩa tiếng Việt, không còn dạng ghép A · B', () => {
  const { Minna } = loadApp({ 'mnn-lang': JSON.stringify('zh') });
  const { vocab } = Minna.core;
  const VI_DIACRITIC = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i;
  const ALLOWED_PLAIN = new Set([
    'ai', 'mua', 'cao', 'cha', 'anh em trai', 'con voi', 'ban cho, cho', 'tham gia', 'xung quanh',
    'tem', 'tre', 'gara', 'thanh kem, kem que', 'nhi khoa', 'khoan', 'hoa', 'nhanh', 'bi quan',
    'virus', 'fax', 'che', 'vua', 'mililit', 'ngang', 'gen', 'vai', 'bi-a', 'vitamin', 'xoay',
    'oxy', 'kim, ghim', 'micro', 'khí co2',
  ]);
  const hsk46 = vocab.all.filter((w) => w.lesson >= 4000 && w.lesson < 7000);
  assert.strictEqual(hsk46.length, 4400);
  for (const w of hsk46) {
    assert.ok(!w.meaning.includes(' · '), `${w.id} (${w.kanji}) còn nghĩa ghép: ${w.meaning}`);
    assert.ok(VI_DIACRITIC.test(w.meaning) || ALLOWED_PLAIN.has(w.meaning.toLowerCase()), `${w.id} (${w.kanji}) nghi chưa dịch: ${w.meaning}`);
  }
});

test('SC-004 (006): chuyển id từ HSK 4-6 theo VOCAB_ZH_ID_MAP không làm mất thẻ cũ', () => {
  const { ctx } = loadApp({ 'mnn-lang': JSON.stringify('zh') });
  const entries = Object.entries(ctx.VOCAB_ZH_ID_MAP || {});
  assert.ok(entries.length > 0, 'Phải có bảng chuyển id HSK 4-6');
  const [oldId, newId] = entries[0];
  const oldState = {
    v: 5,
    cards: { [oldId]: { iv: 7, due: '2026-12-10', t: 12345 } },
    log: {}, grammar: {}, listen: {}, writing: {},
    config: { updatedAt: 1 },
  };
  const { Minna } = loadApp({ 'mnn-lang': JSON.stringify('zh'), 'mnn-app-zh': JSON.stringify(oldState) });
  assert.ok(Minna.core.progress.cardOf(newId), `Thẻ ${oldId} phải chuyển sang ${newId}`);
  assert.strictEqual(Minna.core.progress.cardOf(newId).t, 12345);
});

test('SC-002 (007): pinyin.toneOf và tonedPinyinHtml tô đúng 5 thanh điệu', () => {
  const { ctx, Minna } = loadApp({ 'mnn-lang': JSON.stringify('zh') });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js/ui/components.js'), 'utf8'), ctx, { filename: 'js/ui/components.js' });
  const { toneOf } = Minna.core.pinyin;
  assert.strictEqual(toneOf('mā'), 1);
  assert.strictEqual(toneOf('má'), 2);
  assert.strictEqual(toneOf('mǎ'), 3);
  assert.strictEqual(toneOf('mà'), 4);
  assert.strictEqual(toneOf('ma'), 5);
  const html = Minna.ui.components.tonedPinyinHtml('xiè');
  assert.ok(html.includes('py-t4'));
});

test('SC-001 (007): 655 chữ HSK 1–3 có parts, câu s <= 80 ký tự không IDS, và sa cho hình thanh', () => {
  const { ctx } = loadApp({ 'mnn-lang': JSON.stringify('zh') });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'data/hanzi-zh.js'), 'utf8'), ctx, { filename: 'data/hanzi-zh.js' });
  const idsRe = /[⿰⿱⿲⿳⿴⿵⿶⿷⿸⿹⿺⿻]/;
  const entries = Object.entries(ctx.HANZI_ZH);
  assert.strictEqual(entries.length, 655);
  for (const [ch, d] of entries) {
    assert.ok(Array.isArray(d.parts), `${ch}: thiếu parts`);
    assert.ok(d.s && d.s.length <= 80, `${ch}: câu s quá dài (${d.s ? d.s.length : 0})`);
    assert.ok(!idsRe.test(d.s), `${ch}: câu s còn ký tự IDS`);
  }
  const xie = ctx.HANZI_ZH['谢'];
  assert.ok(xie.parts.some((p) => p.c === '讠' && p.role === 'nghia'));
  assert.ok(xie.parts.some((p) => p.c === '射' && p.role === 'am' && p.py === 'shè'));
  assert.ok(xie.sa && xie.sa.includes('射'));
});

test('SC-003 (007): HSK 4–9 gộp đủ 3.088 chữ Hán vào HANZI_ZH và không ảnh hưởng tiếng Nhật', () => {
  const { ctx } = loadApp({ 'mnn-lang': JSON.stringify('zh') });
  for (const f of ['data/hanzi-zh.js', 'data/hanzi-zh-hsk4-6.js', 'data/hanzi-zh-hsk7-9.js']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), ctx, { filename: f });
  }
  const all = Object.entries(ctx.HANZI_ZH);
  assert.strictEqual(all.length, 3088);
  const idsRe = /[⿰⿱⿲⿳⿴⿵⿶⿷⿸⿹⿺⿻]/;
  for (const [ch, d] of all) {
    assert.ok(Array.isArray(d.parts), `${ch}: thiếu parts`);
    assert.ok(d.s && d.s.length <= 80, `${ch}: câu s quá dài`);
    assert.ok(!idsRe.test(d.s), `${ch}: câu s còn IDS`);
  }
  const ja = loadApp();
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'data/kanji.js'), 'utf8'), ja.ctx, { filename: 'data/kanji.js' });
  assert.strictEqual(ja.Minna.core.lang.getCode(), 'ja');
  assert.ok(ja.ctx.KANJI && ja.ctx.KANJI['日']);
});

test('SC-001 & SC-002 (008): learnflow.todayPlan() khớp Bài đang học và số nút Hôm nay', () => {
  // Bộ 1: mới tinh HSK 1 Bài 1
  const s1 = loadApp({ 'mnn-lang': JSON.stringify('zh') });
  const p1 = s1.Minna.core.learnflow.todayPlan();
  assert.strictEqual(p1.lesson, 1001);
  assert.strictEqual(p1.due, 0);
  assert.ok(p1.newCount > 0);

  // Bộ 2: Bài 1–3 đã học, zhCurrent = 1004, có từ đến hạn (bài 1001)
  const w1001 = s1.Minna.core.vocab.wordsOf([1001]).slice(0, 3);
  const cards2 = {};
  for (const w of w1001) cards2[w.id] = { iv: 1, due: '2020-01-01', t: 10 };
  const s2 = loadApp({
    'mnn-lang': JSON.stringify('zh'),
    'mnn-app-zh': JSON.stringify({
      v: 5,
      cards: cards2,
      log: {}, grammar: {}, listen: {}, writing: {},
      config: { zhCurrent: 1004, zhLessons: [1001, 1002, 1003, 1004], learnLessons: [1001], newPerDay: 10, updatedAt: 1 },
    }),
  });
  const p2 = s2.Minna.core.learnflow.todayPlan();
  assert.strictEqual(p2.lesson, 1004);
  assert.strictEqual(p2.due, 3);
  assert.strictEqual(p2.newCount, 10);
  const chunk2 = s2.Minna.core.learnflow.nextChunk(p2.newCount);
  assert.ok(chunk2.every((w) => w.lesson === 1004), 'Từ mới gợi ý phải thuộc bài 1004');

  // Bộ 3: hết chỉ tiêu ngày
  const todayStr = s1.Minna.core.utils.todayKey();
  const s3 = loadApp({
    'mnn-lang': JSON.stringify('zh'),
    'mnn-app-zh': JSON.stringify({
      v: 5,
      cards: cards2,
      log: { [todayStr]: { n: 10, r: 0, q: 0, w: [] } },
      grammar: {}, listen: {}, writing: {},
      config: { zhCurrent: 1004, zhLessons: [1004], newPerDay: 10, updatedAt: 1 },
    }),
  });
  const p3 = s3.Minna.core.learnflow.todayPlan();
  assert.strictEqual(p3.due, 3);
  assert.strictEqual(p3.newCount, 0);
});

test('SC-003 (008): tổng số chữ 7 cấp (lv 1..7) bằng HANZI_ZH và lang.t(kanjiDesc) khớp số thật', () => {
  const { ctx, Minna } = loadApp({ 'mnn-lang': JSON.stringify('zh') });
  for (const f of ['data/hanzi-zh.js', 'data/hanzi-zh-hsk4-6.js', 'data/hanzi-zh-hsk7-9.js']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), ctx, { filename: f });
  }
  const byLv = [1, 2, 3, 4, 5, 6, 7].reduce(
    (sum, lv) => sum + Object.values(ctx.HANZI_ZH).filter((d) => d.lv === lv).length,
    0
  );
  assert.strictEqual(byLv, Object.keys(ctx.HANZI_ZH).length);
  assert.ok(Minna.core.lang.t('kanjiDesc').includes('3.088'));
});

test('SC-004 (008): progress giữ mặc định Bài 0 cho tiến độ cũ, chấm 12/15 → 80% và không tạo thẻ FSRS', () => {
  const old = { v: 6, cards: {}, log: {}, grammar: {}, listen: {}, writing: {}, config: { zhCurrent: 1001, updatedAt: 1 } };
  const { Minna } = loadApp({ 'mnn-lang': JSON.stringify('zh'), 'mnn-app-zh': JSON.stringify(old) });
  const { progress } = Minna.core;
  assert.strictEqual(progress.config.zhPinyinDone, false);
  assert.strictEqual(progress.config.zhOnboarded, false);
  progress.pinyinResult(12, 15);
  assert.strictEqual(progress.config.zhPinyinDone, true);
  assert.strictEqual(progress.config.zhPinyinBest, 80);
  assert.strictEqual(Object.keys(progress.schedule()).length, 0);
  progress.pinyinResult(9, 15);
  assert.strictEqual(progress.config.zhPinyinDone, true);
  assert.strictEqual(progress.config.zhPinyinBest, 80);
});

test('SC-005 (008): mọi câu bài tập Bài 0 đều có file âm thanh trong data/audio-zh.js', () => {
  const { ctx, Minna } = loadApp({ 'mnn-lang': JSON.stringify('zh') });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'data/audio-zh.js'), 'utf8'), ctx, { filename: 'data/audio-zh.js' });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'data/pinyin-zh.js'), 'utf8'), ctx, { filename: 'data/pinyin-zh.js' });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js/ui/components.js'), 'utf8'), ctx, { filename: 'js/ui/components.js' });
  const { resolveAudioSrc } = Minna.ui.components;
  const quiz = ctx.PINYIN_LESSON_ZH.quiz;
  assert.ok(quiz.length >= 10 && quiz.length <= 15);
  for (const q of quiz) {
    assert.ok(resolveAudioSrc({ kanji: q.zh, reading: q.py }), `${q.zh} (${q.py}) thiếu file âm thanh`);
  }
});

test('SC-001 (009): forecast.weekLoad() tính đúng quá hạn, số phút và 4 mức rest/light/medium/heavy', () => {
  const { Minna } = loadApp({ 'mnn-lang': JSON.stringify('zh') });
  const { vocab, utils } = Minna.core;
  const today = utils.todayKey();
  const d1 = utils.addDays(today, 1);
  const d2 = utils.addDays(today, 2);
  const d3 = utils.addDays(today, 3);
  const d4 = utils.addDays(today, 4);
  const allWords = vocab.all;
  const cards = {};
  let idx = 0;
  // 6 quá hạn + 18 hôm nay = 24
  for (let i = 0; i < 6; i++) cards[allWords[idx++].id] = { iv: 1, due: '2020-01-01', t: 10 };
  for (let i = 0; i < 18; i++) cards[allWords[idx++].id] = { iv: 1, due: today, t: 10 };
  // d1 = 42 (heavy), d2 = 0 (rest), d3 = 12 (light), d4 = 20 (medium)
  for (let i = 0; i < 42; i++) cards[allWords[idx++].id] = { iv: 1, due: d1, t: 10 };
  for (let i = 0; i < 12; i++) cards[allWords[idx++].id] = { iv: 1, due: d3, t: 10 };
  for (let i = 0; i < 20; i++) cards[allWords[idx++].id] = { iv: 1, due: d4, t: 10 };

  const app = loadApp({
    'mnn-lang': JSON.stringify('zh'),
    'mnn-app-zh': JSON.stringify({ v: 6, cards, log: {}, grammar: {}, listen: {}, writing: {}, config: { updatedAt: 1 } }),
  });
  const wk = app.Minna.core.forecast.weekLoad(7);
  assert.strictEqual(wk[0].n, 24);
  assert.strictEqual(wk[0].overdue, 6);
  assert.strictEqual(wk[0].minutes, 4);
  assert.strictEqual(wk[0].level, 'medium');
  assert.strictEqual(wk[1].level, 'heavy');
  assert.strictEqual(wk[2].level, 'rest');
  assert.strictEqual(wk[3].level, 'light');
  assert.strictEqual(wk[4].level, 'medium');
});

test('SC-002 (009): forecast.roadmap() tính đúng done/current/next, pct, daysLeft và thứ tự ngày', () => {
  const { Minna } = loadApp({ 'mnn-lang': JSON.stringify('zh') });
  const { vocab } = Minna.core;
  const cards = {};
  for (const w of vocab.wordsOf(vocab.groups[0].lessons)) cards[w.id] = { iv: 5, due: '2099-01-01', t: 10 };
  // HSK 2 có 200 từ; đánh dấu 40 từ đã học → còn 160 từ (pct = 20%)
  const hsk2Words = vocab.wordsOf(vocab.groups[1].lessons);
  for (let i = 0; i < 40; i++) cards[hsk2Words[i].id] = { iv: 1, due: '2099-01-01', t: 10 };

  const app = loadApp({
    'mnn-lang': JSON.stringify('zh'),
    'mnn-app-zh': JSON.stringify({
      v: 6,
      cards,
      log: {}, grammar: {}, listen: {}, writing: {},
      config: { zhCurrent: vocab.groups[1].lessons[0], zhLessons: vocab.groups[1].lessons, updatedAt: 1 },
    }),
  });
  const now = new Date(2026, 11, 8).getTime();
  const r10 = app.Minna.core.forecast.roadmap(10, now);
  assert.strictEqual(r10.nodes[0].state, 'done');
  assert.strictEqual(r10.nodes[1].state, 'current');
  assert.strictEqual(r10.nodes[1].pct, 20);
  assert.strictEqual(r10.daysLeft, 16);
  const r20 = app.Minna.core.forecast.roadmap(20, now);
  assert.strictEqual(r20.daysLeft, 8);
  for (let i = 2; i < r10.nodes.length; i++) {
    assert.ok(r10.nodes[i].finish >= r10.nodes[i - 1].finish, 'Ngày cấp sau phải >= cấp trước');
  }
});

test('SC-003 (009): forecast.defaultPace() chọn nút gần tốc độ thật nhất', () => {
  const base = loadApp({ 'mnn-lang': JSON.stringify('zh') });
  const today = base.Minna.core.utils.todayKey();
  const d1 = base.Minna.core.utils.addDays(today, -1);

  // 14 ngày: tổng 96 từ trong 10 ngày → averageNewPerDay(14) = 9.6 → pick 10
  const log1 = {};
  for (let i = 0; i < 10; i++) {
    const k = base.Minna.core.utils.addDays(today, -i);
    log1[k] = { n: i < 6 ? 10 : 9, r: 0, q: 0, w: [] }; // 60 + 36 = 96 / 10 = 9.6
  }
  const a1 = loadApp({
    'mnn-lang': JSON.stringify('zh'),
    'mnn-app-zh': JSON.stringify({ v: 6, cards: {}, log: log1, grammar: {}, listen: {}, writing: {}, config: { updatedAt: 1 } }),
  });
  assert.strictEqual(a1.Minna.core.forecast.defaultPace().actual, 9.6);
  assert.strictEqual(a1.Minna.core.forecast.defaultPace().pick, 10);

  // actual = 3 → pick 5
  const a2 = loadApp({
    'mnn-lang': JSON.stringify('zh'),
    'mnn-app-zh': JSON.stringify({ v: 6, cards: {}, log: { [d1]: { n: 3, r: 0, q: 0, w: [] } }, grammar: {}, listen: {}, writing: {}, config: { updatedAt: 1 } }),
  });
  assert.strictEqual(a2.Minna.core.forecast.defaultPace().pick, 5);

  // actual = null, newPerDay = 15 → pick 15
  const a3 = loadApp({
    'mnn-lang': JSON.stringify('zh'),
    'mnn-app-zh': JSON.stringify({ v: 6, cards: {}, log: {}, grammar: {}, listen: {}, writing: {}, config: { newPerDay: 15, updatedAt: 1 } }),
  });
  assert.strictEqual(a3.Minna.core.forecast.defaultPace().actual, null);
  assert.strictEqual(a3.Minna.core.forecast.defaultPace().pick, 15);
});

test('SC-001 (010): learnflow.todayGoal() trả đúng 5 trạng thái và doneTasks', () => {
  // 1. Chưa có thẻ nào → first
  const a0 = loadApp({ 'mnn-lang': JSON.stringify('zh') });
  const g0 = a0.Minna.core.learnflow.todayGoal();
  assert.strictEqual(g0.action, 'first');
  assert.strictEqual(g0.review.complete, true);

  // 2. 12 từ đến hạn, chưa học từ mới → review-then-lesson, doneTasks 0
  const today = a0.Minna.core.utils.todayKey();
  const w1001 = a0.Minna.core.vocab.all;
  const due12 = {};
  for (let i = 0; i < 12; i++) due12[w1001[i].id] = { iv: 1, due: today, t: 10 };
  const a1 = loadApp({
    'mnn-lang': JSON.stringify('zh'),
    'mnn-app-zh': JSON.stringify({ v: 7, cards: due12, log: {}, grammar: {}, listen: {}, writing: {}, mistakes: {}, config: { zhCurrent: 1003, zhLessons: [1003], newPerDay: 10, updatedAt: 1 } }),
  });
  const g1 = a1.Minna.core.learnflow.todayGoal();
  assert.strictEqual(g1.action, 'review-then-lesson');
  assert.strictEqual(g1.doneTasks, 0);

  // 3. 0 đến hạn, chưa học → lesson, doneTasks 1
  const futureCard = { [w1001[0].id]: { iv: 5, due: '2099-01-01', t: 10 } };
  const a2 = loadApp({
    'mnn-lang': JSON.stringify('zh'),
    'mnn-app-zh': JSON.stringify({ v: 7, cards: futureCard, log: {}, grammar: {}, listen: {}, writing: {}, mistakes: {}, config: { zhCurrent: 1003, zhLessons: [1003], newPerDay: 10, updatedAt: 1 } }),
  });
  const g2 = a2.Minna.core.learnflow.todayGoal();
  assert.strictEqual(g2.action, 'lesson');
  assert.strictEqual(g2.doneTasks, 1);

  // 4. 0 đến hạn, newLeftToday() = 0 → next-lesson, doneTasks 2
  const a3 = loadApp({
    'mnn-lang': JSON.stringify('zh'),
    'mnn-app-zh': JSON.stringify({ v: 7, cards: futureCard, log: { [today]: { n: 10, r: 0, q: 0, w: [] } }, grammar: {}, listen: {}, writing: {}, mistakes: {}, config: { zhCurrent: 1003, zhLessons: [1003], newPerDay: 10, updatedAt: 1 } }),
  });
  const g3 = a3.Minna.core.learnflow.todayGoal();
  assert.strictEqual(g3.action, 'next-lesson');
  assert.strictEqual(g3.doneTasks, 2);

  // 5. 5 đến hạn, học bài xong → review
  const due5 = {};
  for (let i = 0; i < 5; i++) due5[w1001[i].id] = { iv: 1, due: today, t: 10 };
  const a4 = loadApp({
    'mnn-lang': JSON.stringify('zh'),
    'mnn-app-zh': JSON.stringify({ v: 7, cards: due5, log: { [today]: { n: 10, r: 0, q: 0, w: [] } }, grammar: {}, listen: {}, writing: {}, mistakes: {}, config: { zhCurrent: 1003, zhLessons: [1003], newPerDay: 10, updatedAt: 1 } }),
  });
  const g4 = a4.Minna.core.learnflow.todayGoal();
  assert.strictEqual(g4.action, 'review');
});

test('SC-002 & SC-003 (010): forecast.roadmapLessons() và defaultLessonPace()', () => {
  const base = loadApp({ 'mnn-lang': JSON.stringify('zh') });
  const { vocab, utils } = base.Minna.core;
  const today = utils.todayKey();
  const cards = {};
  for (const w of vocab.wordsOf(vocab.groups[0].lessons)) cards[w.id] = { iv: 5, due: '2099-01-01', t: 10 };
  // HSK 2 có 19 bài; học hết 7 bài đầu → còn 12 bài
  for (const l of vocab.groups[1].lessons.slice(0, 7)) {
    for (const w of vocab.wordsOf([l])) cards[w.id] = { iv: 1, due: '2099-01-01', t: 10 };
  }
  const app = loadApp({
    'mnn-lang': JSON.stringify('zh'),
    'mnn-app-zh': JSON.stringify({
      v: 7,
      cards,
      log: { [today]: { n: 0, r: 0, q: 0, ld: 10, w: [] } },
      grammar: {}, listen: {}, writing: {}, mistakes: {},
      config: { zhCurrent: vocab.groups[1].lessons[7], zhLessons: vocab.groups[1].lessons, updatedAt: 1 },
    }),
  });
  const now = new Date(2026, 11, 8).getTime();
  const r3 = app.Minna.core.forecast.roadmapLessons(3, now);
  assert.strictEqual(r3.nodes[0].state, 'done');
  assert.strictEqual(r3.nodes[1].state, 'current');
  assert.strictEqual(r3.nodes[1].doneLessons, 7);
  assert.strictEqual(r3.nodes[1].lessons, 19);
  assert.strictEqual(r3.weeksLeft, 4);
  const r5 = app.Minna.core.forecast.roadmapLessons(5, now);
  assert.ok(r5.nodes[1].finish < r3.nodes[1].finish);
  for (let i = 2; i < r3.nodes.length; i++) {
    assert.ok(r3.nodes[i].finish >= r3.nodes[i - 1].finish);
  }
  assert.strictEqual(app.Minna.core.forecast.defaultLessonPace().actual, 2.5);
  assert.strictEqual(app.Minna.core.forecast.defaultLessonPace().pick, 3);
  assert.strictEqual(base.Minna.core.forecast.defaultLessonPace().actual, null);
  assert.strictEqual(base.Minna.core.forecast.defaultLessonPace().pick, 3);
});

test('SC-004 & SC-005 (010): mistakes vào/ra danh sách, chuyển đổi v6 → v7 và merge()', () => {
  const base = loadApp({ 'mnn-lang': JSON.stringify('zh') });
  const today = base.Minna.core.utils.todayKey();
  const oldV6 = {
    v: 6,
    cards: {
      [base.Minna.core.vocab.all[0].id]: { iv: 1, due: today, t: 100, l: 3, lr: today },
      [base.Minna.core.vocab.all[1].id]: { iv: 5, due: '2099-01-01', t: 100, l: 1, lr: today },
    },
    log: {}, grammar: {}, listen: {}, writing: {}, config: { updatedAt: 1 },
  };
  const mig = loadApp({ 'mnn-lang': JSON.stringify('zh'), 'mnn-app-zh': JSON.stringify(oldV6) });
  const { progress } = mig.Minna.core;
  // Gieo từ thẻ l >= 2 trong 30 ngày qua
  assert.strictEqual(progress.hardList().length, 1);
  assert.strictEqual(progress.hardList()[0].id, base.Minna.core.vocab.all[0].id);

  // Từ mới: 1 lần sai chưa vào, 2 lần sai mới vào
  const id2 = base.Minna.core.vocab.all[2].id;
  const t0 = new Date(2026, 11, 8, 10).getTime();
  progress.recordMistake(id2, 'tone', '', t0);
  assert.ok(!progress.hardList({ now: t0 }).some((x) => x.id === id2));
  progress.recordMistake(id2, 'char', '你', t0 + 1000);
  const item = progress.hardList({ now: t0 }).find((x) => x.id === id2);
  assert.ok(item && item.kind === 'char' && item.x === '你');

  // Đúng tối đa 1 lần/ngày; 3 ngày liền thì ra khỏi danh sách
  progress.recordCorrect(id2, t0 + 2000);
  progress.recordCorrect(id2, t0 + 3000);
  assert.strictEqual(progress.mistakeOf(id2).ok, 1);
  progress.recordCorrect(id2, t0 + 86400000);
  assert.strictEqual(progress.mistakeOf(id2).ok, 2);
  const res3 = progress.recordCorrect(id2, t0 + 2 * 86400000);
  assert.strictEqual(res3.fixed, true);
  assert.ok(!progress.hardList({ now: t0 + 2 * 86400000 }).some((x) => x.id === id2));
});

test('SC-006 (010): kiểm tra từ khó (hardcheck) không đổi lịch ôn FSRS và sinh đủ 4 biến thể thanh', () => {
  const { ctx, Minna } = loadApp({ 'mnn-lang': JSON.stringify('zh') });
  ctx.document = { addEventListener: () => {}, getElementById: () => ({ textContent: '', innerHTML: '', hidden: false }) };
  Minna.router = { go: () => {} };
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js/ui/components.js'), 'utf8'), ctx, { filename: 'js/ui/components.js' });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js/views/hardcheck.js'), 'utf8'), ctx, { filename: 'js/views/hardcheck.js' });

  const { progress, vocab, utils } = Minna.core;
  const w = vocab.all[0];
  progress.grade(w.id, 2);
  const dueBefore = progress.cardOf(w.id).due;
  const logBefore = progress.logOn(utils.todayKey());

  progress.recordMistake(w.id, 'tone');
  progress.recordMistake(w.id, 'tone');
  const hc = Minna.views.hardcheck;
  const toneOpts = hc.makeToneOptions('mǎ');
  assert.strictEqual(new Set(toneOpts).size, 4);
  assert.ok(toneOpts.includes('mǎ'));

  hc.start(progress.hardList());
  hc.answer(0);
  assert.strictEqual(progress.cardOf(w.id).due, dueBefore, 'Lịch ôn không được đổi');
  const logAfter = progress.logOn(utils.todayKey());
  assert.strictEqual(logAfter.r, logBefore.r);
  assert.strictEqual(logAfter.q, logBefore.q);
});

test('SC-001, SC-002, SC-004, SC-007 (011): lessonGroups, levelSummary, optionsPreview và w.ex', () => {
  const { Minna } = loadApp({ 'mnn-lang': JSON.stringify('zh') });
  const { vocab, progress, learnflow } = Minna.core;

  // SC-007: 300 từ HSK 1 có w.ex; HSK 2+ là null
  const hsk1Words = vocab.wordsOf(vocab.groups[0].lessons);
  assert.strictEqual(hsk1Words.length, 300);
  assert.ok(hsk1Words.every((w) => Array.isArray(w.ex) && w.ex.length === 3), 'Mọi từ HSK 1 phải có câu ví dụ w.ex');
  const hsk4First = vocab.wordsOf([vocab.groups[3].lessons[0]])[0];
  assert.strictEqual(hsk4First.ex, null);

  // SC-001: lessonGroups
  const l1001 = vocab.wordsOf([1001]); // 10 từ
  const l1001Cards = {};
  for (let i = 0; i < 5; i++) l1001Cards[l1001[i].id] = { iv: 1, due: '2099-01-01', t: 10 };
  const s1 = loadApp({
    'mnn-lang': JSON.stringify('zh'),
    'mnn-app-zh': JSON.stringify({ v: 7, cards: l1001Cards, log: {}, grammar: {}, listen: {}, writing: {}, mistakes: {}, config: { zhChunk: 5, updatedAt: 1 } }),
  });
  const lg1 = s1.Minna.core.learnflow.lessonGroups(1001);
  assert.strictEqual(lg1.total, 2);
  assert.strictEqual(lg1.done, 1);
  assert.strictEqual(lg1.left, 1);

  for (let i = 5; i < l1001.length; i++) l1001Cards[l1001[i].id] = { iv: 1, due: '2099-01-01', t: 10 };
  const s2 = loadApp({
    'mnn-lang': JSON.stringify('zh'),
    'mnn-app-zh': JSON.stringify({ v: 7, cards: l1001Cards, log: {}, grammar: {}, listen: {}, writing: {}, mistakes: {}, config: { zhChunk: 5, updatedAt: 1 } }),
  });
  assert.strictEqual(s2.Minna.core.learnflow.lessonGroups(1001).done, 2);
  assert.strictEqual(s2.Minna.core.learnflow.levelSummary('hsk1').done, 1);
  assert.strictEqual(s2.Minna.core.learnflow.levelSummary('hsk1').lessons, 21);

  // SC-004: optionsPreview (với 20 bài chưa xong ở HSK 1)
  const p10 = s2.Minna.core.learnflow.optionsPreview({ newPerDay: 10, zhChunk: 3, zhWriteStep: false, zhQuizMode: 'choice' });
  assert.ok(p10.finishText.includes('3 tuần') || p10.finishText.includes('20 ngày'), p10.finishText);
  assert.ok(p10.flow.includes('Kiểm tra cả bài') && !p10.flow.includes('Viết chữ'), p10.flow);
  const p20 = s2.Minna.core.learnflow.optionsPreview({ newPerDay: 20, zhChunk: 5, zhWriteStep: true, zhQuizMode: 'type' });
  assert.ok(p20.finishText.includes('10 ngày'), p20.finishText);
  const p5 = s2.Minna.core.learnflow.optionsPreview({ newPerDay: 5, zhChunk: 5, zhWriteStep: true, zhQuizMode: 'mix' });
  assert.ok(p5.finishText.includes('6 tuần'), p5.finishText);
  assert.strictEqual(progress.config.zhQuizMode, 'choice');
  assert.ok(learnflow.nextLessonAfter(1001) >= 1002);
});

test('SC-003 (011): câu sai trong kiểm tra theo bài được hỏi lại 1 lần ở cuối nhóm, không ghi lỗi lặp', () => {
  const { ctx, Minna } = loadApp({ 'mnn-lang': JSON.stringify('zh') });
  ctx.document = { addEventListener: () => {}, getElementById: () => ({ textContent: '', innerHTML: '', hidden: false, addEventListener: () => {}, classList: { toggle: () => {} } }) };
  Minna.router = { go: () => {}, current: 'session', param: '' };
  Minna.ui.KanjiPanel = function () { return { show: () => {} }; };
  Minna.views.review = { updateBadge: () => {} };
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js/ui/components.js'), 'utf8'), ctx, { filename: 'js/ui/components.js' });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js/views/quiz.js'), 'utf8'), ctx, { filename: 'js/views/quiz.js' });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js/views/session.js'), 'utf8'), ctx, { filename: 'js/views/session.js' });

  // Kiểm tra firstGrade & recordMistake không lặp khi retry
  const w = Minna.core.vocab.all[0];
  Minna.core.progress.recordMistake(w.id, 'meaning');
  assert.strictEqual(Minna.core.progress.mistakeOf(w.id).e.length, 1);
  assert.strictEqual(Minna.core.learnflow.firstGrade({ firstTry: true, missesBeforeCorrect: 0 }), 2);
  assert.strictEqual(Minna.core.learnflow.firstGrade({ firstTry: false, missesBeforeCorrect: 1 }), 1);
});

test('SC-001 & SC-002 (012): mọi mẫu ngữ pháp zh đều có detail và >= 3 ví dụ', () => {
  const { Minna } = loadApp({ 'mnn-lang': JSON.stringify('zh') });
  const g = Minna.core.grammar;
  assert.strictEqual(g.all.length, 66);
  for (const item of g.all) {
    assert.ok(item.detail, `thiếu detail cho ${item.id}`);
    assert.ok(Array.isArray(item.detail.f) && item.detail.f.length > 0, `thiếu f cho ${item.id}`);
    assert.ok(Array.isArray(item.detail.forms) && item.detail.forms.length === 3, `thiếu forms cho ${item.id}`);
    assert.ok(Array.isArray(item.detail.err) && item.detail.err.length >= 1, `thiếu err cho ${item.id}`);
    assert.ok(Array.isArray(item.detail.ord) && item.detail.ord.length >= 1, `thiếu ord cho ${item.id}`);
    assert.ok(g.examplesOf(item).length >= 3, `thiếu 3 ví dụ cho ${item.id}`);
  }
  const nb = g.neighbors('g:hsk1-1:1');
  assert.strictEqual(nb.prev.id, 'g:hsk1-1:0');
  assert.strictEqual(nb.next.id, 'g:hsk1-2:0');
});

test('SC-003, SC-004 & SC-005 (012): zhseg.checkOrder, segment và dữ liệu hội thoại ZH_DIALOGS', () => {
  const { ctx, Minna } = loadApp({ 'mnn-lang': JSON.stringify('zh') });
  const { zhseg, grammar } = Minna.core;

  // SC-003: mọi ord trong GRAMMAR_ZH_DETAIL có tiles.join('') khớp câu đúng bỏ dấu câu
  for (const item of grammar.all) {
    for (const ord of item.detail.ord) {
      assert.strictEqual(zhseg.stripPunct(ord[2].join('')), zhseg.stripPunct(ord[1]), `sai ord ở ${item.id}`);
      assert.strictEqual(zhseg.checkOrder(ord[2], ord), true, `checkOrder fail ở ${item.id}`);
    }
  }
  assert.strictEqual(zhseg.checkOrder(['我', '不', '去'], ['...', '我不去。', ['我', '不', '去'], ['我没去。']]), true);
  assert.strictEqual(zhseg.checkOrder(['我', '没', '去'], ['...', '我不去。', ['我', '不', '去'], ['我没去。']]), true);
  assert.strictEqual(zhseg.checkOrder(['去', '我', '不'], ['...', '我不去。', ['我', '不', '去']]), false);

  // SC-005: segment ưu tiên tên riêng và từ dài nhất
  const dict = new Set(['我', '叫', '你', '是', '中国', '人', '吗']);
  const seg1 = zhseg.segment('我叫李月。你是中国人吗？', dict, ['李月']);
  assert.deepEqual(
    seg1.map((x) => `${x.t}:${x.kind}`),
    ['我:word', '叫:word', '李月:name', '。:punct', '你:word', '是:word', '中国:word', '人:word', '吗:word', '？:punct']
  );
  const dict2 = new Set([...dict, '中国人']);
  const seg2 = zhseg.segment('你是中国人吗？', dict2, []);
  assert.ok(seg2.some((x) => x.t === '中国人' && x.kind === 'word'));

  // SC-004 (012) & SC-002 (013): ZH_DIALOGS đủ 50 bài (1001..1015, 2001..2015, 3001..3020)
  const D = ctx.ZH_DIALOGS;
  const dialogIds = [
    ...Array.from({ length: 15 }, (_, i) => 1001 + i),
    ...Array.from({ length: 15 }, (_, i) => 2001 + i),
    ...Array.from({ length: 20 }, (_, i) => 3001 + i),
  ];
  assert.strictEqual(dialogIds.length, 50);
  for (const id of dialogIds) {
    const d = D[id];
    assert.ok(d, `thiếu hội thoại ${id}`);
    assert.ok(d.lines.length >= 4 && d.lines.length <= 8, `số câu ${id}`);
    assert.strictEqual(d.q.length, 2, `số câu hỏi ${id}`);
    for (const q of d.q) assert.strictEqual(q[1].length, 3, `số lựa chọn q ở ${id}`);
    assert.strictEqual(d.fill.length, d.lines.length, `số fill ${id}`);
    for (const [idx, ans, dist] of d.fill) {
      const lineText = d.lines[idx][1];
      const count = lineText.split(ans).length - 1;
      assert.strictEqual(count, 1, `đáp án "${ans}" ở ${id}#${idx} phải xuất hiện đúng 1 lần`);
      assert.strictEqual(dist.length, 3, `số nhiễu ở ${id}#${idx}`);
      assert.ok(!dist.includes(ans), `nhiễu trùng đáp án ở ${id}#${idx}`);
    }
  }
});

test('SC-001 & SC-002 (014): KANA_JA và kana.makeQuiz', () => {
  const { Minna } = loadApp({ 'mnn-lang': JSON.stringify('ja') });
  const { kana } = Minna.core;
  const basic = kana.cellsOf('basic');
  const voiced = kana.cellsOf('voiced');
  const yoon = kana.cellsOf('yoon');
  assert.strictEqual(basic.length, 46);
  assert.strictEqual(voiced.length, 25);
  assert.strictEqual(yoon.length, 33);
  assert.strictEqual(new Set(basic.map((c) => c.r)).size, 46);
  for (const c of [...basic, ...voiced, ...yoon]) {
    assert.ok(c.h && c.k && c.r);
  }
  const q = kana.makeQuiz('voiced', 'hira', 10);
  assert.strictEqual(q.length, 10);
  for (const item of q) {
    assert.strictEqual(item.options.length, 4);
    assert.strictEqual(new Set(item.options.map((o) => o.r)).size, 4);
    assert.strictEqual(item.options.filter((o) => o.h === item.answer.h).length, 1);
  }
});

test('SC-003 & SC-008 (014): learnflow.currentLesson, nextChunk và optionsPreview cho ja', () => {
  const sJa = loadApp({
    'mnn-lang': JSON.stringify('ja'),
    'mnn-app': JSON.stringify({ v: 7, config: { learnLessons: [2, 3], jaCurrent: 3 } }),
  });
  assert.strictEqual(sJa.Minna.core.learnflow.currentLesson(), 3);
  const chunk = sJa.Minna.core.learnflow.nextChunk(5);
  assert.strictEqual(chunk.length, 5);
  assert.strictEqual(chunk[0].lesson, 3);
  const prev = sJa.Minna.core.learnflow.optionsPreview({ newPerDay: 10, zhChunk: 5, zhQuizMode: 'choice', zhWriteStep: true });
  const grpName = sJa.Minna.core.vocab.groupOf(3).name;
  assert.ok(prev.finishText.includes(grpName), prev.finishText);
  assert.ok(prev.sample.word && prev.sample.word.lesson === 3);

  // zh vẫn dùng zhCurrent / zhLessons
  const sZh = loadApp({
    'mnn-lang': JSON.stringify('zh'),
    'mnn-app-zh': JSON.stringify({ v: 7, config: { zhLessons: [1002], zhCurrent: 1002 } }),
  });
  assert.strictEqual(sZh.Minna.core.learnflow.currentLesson(), 1002);
});

test('SC-004 (014): Từ khó (recordMistake/recordCorrect) hoạt động cho tiếng Nhật', () => {
  const { Minna } = loadApp({ 'mnn-lang': JSON.stringify('ja') });
  const { vocab, progress } = Minna.core;
  const w = vocab.wordsOf([1])[0];
  progress.grade(w.id, 3); // đã học
  progress.recordMistake(w.id, 'forgot');
  progress.recordMistake(w.id, 'forgot');
  assert.ok(progress.hardList().some((m) => m.id === w.id));
});

test('SC-004 (015): utils.rubyMarked và utils.kanaOf', () => {
  const { utils } = loadApp().Minna.core;
  assert.strictEqual(
    utils.rubyMarked('{毎朝|まいあさ} 6{時|じ}に'),
    '<ruby>毎朝<rt>まいあさ</rt></ruby> 6<ruby>時<rt>じ</rt></ruby>に'
  );
  assert.strictEqual(utils.kanaOf('{毎朝|まいあさ} 6{時|じ}に'), 'まいあさ 6じに');
  assert.ok(utils.rubyMarked('a < b {漢|かん}').includes('&lt;'));
  assert.strictEqual(
    utils.rubyMarked('{毎朝|まいあさ} {起|お}きます。', '起きます'),
    '<ruby>毎朝<rt>まいあさ</rt></ruby> <b><ruby>起<rt>お</rt></ruby>きます</b>。'
  );
});

test('SC-003 (015): vocab ja bài 1–25 có word.ex (trừ 25:16)', () => {
  const { vocab } = loadApp({ 'mnn-lang': JSON.stringify('ja') }).Minna.core;
  assert.strictEqual(vocab.byId['1:0:わたし'].ex[0], 'わたしは アンです。学生です。');
  for (let l = 1; l <= 25; l++) {
    for (const w of vocab.wordsOf([l])) {
      if (w.id === '25:16:どうぞおげんきで') continue;
      assert.ok(Array.isArray(w.ex) && w.ex.length === 3, `Thiếu ex ở ${w.id}`);
    }
  }
  assert.strictEqual(vocab.byId['25:16:どうぞおげんきで'].ex, null);
});

test('SC-005 (015): dữ liệu JA_DIALOGS đủ 25 bài N5, fill hợp lệ và 2 câu hỏi 3 đáp án', () => {
  const { ctx } = loadApp({ 'mnn-lang': JSON.stringify('ja') });
  const dialogs = ctx.window.JA_DIALOGS;
  assert.ok(Object.keys(dialogs).length >= 25);
  for (let l = 1; l <= 25; l++) {
    const d = dialogs[l];
    assert.ok(d && Array.isArray(d.lines) && d.lines.length >= 4, `Bài ${l}`);
    assert.strictEqual(d.q.length, 2);
    for (const [qt, opts] of d.q) assert.ok(qt && opts.length === 3, `Câu hỏi bài ${l}`);
    assert.strictEqual(d.fill.length, d.lines.length);
    for (const [li, ans, dist] of d.fill) {
      const sent = d.lines[li][1];
      assert.strictEqual(sent.split(ans).length - 1, 1, `fill bài ${l} câu ${li}: ${ans}`);
      assert.strictEqual(dist.length, 3);
      assert.ok(!dist.includes(ans), `nhiễu trùng đáp án bài ${l} câu ${li}`);
    }
  }
});

test('SC-001 (016): mọi từ N4 (26–50), N3 (101–140), N2 (201–233) đều có word.ex hợp lệ', () => {
  const { vocab } = loadApp({ 'mnn-lang': JSON.stringify('ja') }).Minna.core;
  const ranges = [];
  for (let l = 26; l <= 50; l++) ranges.push(l);
  for (let l = 101; l <= 140; l++) ranges.push(l);
  for (let l = 201; l <= 233; l++) ranges.push(l);
  for (const l of ranges) {
    for (const w of vocab.wordsOf([l])) {
      assert.ok(Array.isArray(w.ex) && w.ex.length === 3 && w.ex[0], `Thiếu ex ở ${w.id}`);
    }
  }
});

test('SC-002 (016): JA_DIALOGS đủ 123 bài N5–N2, N4–N2 mỗi bài 6 câu, 2 câu hỏi, fill hợp lệ', () => {
  const { ctx } = loadApp({ 'mnn-lang': JSON.stringify('ja') });
  const dialogs = ctx.window.JA_DIALOGS;
  const ids = Object.keys(dialogs).map(Number);
  assert.strictEqual(ids.length, 123);
  for (const l of ids) {
    const d = dialogs[l];
    if (l > 25) assert.strictEqual(d.lines.length, 6, `Số câu bài ${l}`);
    else assert.ok(d.lines.length >= 6, `Số câu bài ${l}`);
    assert.strictEqual(d.q.length, 2, `Số câu hỏi bài ${l}`);
    assert.strictEqual(d.fill.length, d.lines.length, `Số fill bài ${l}`);
    for (const [li, ans] of d.fill) {
      assert.strictEqual(d.lines[li][1].split(ans).length - 1, 1, `fill bài ${l} câu ${li}: ${ans}`);
    }
  }
});

test('SC-003 (016): listenJa.levelOf phân cấp đúng N5, N4, N3, N2', () => {
  const { ctx, Minna } = loadApp({ 'mnn-lang': JSON.stringify('ja') });
  Minna.views = {};
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js/views/listen-ja.js'), 'utf8'), ctx, { filename: 'js/views/listen-ja.js' });
  const { levelOf } = Minna.views.listenJa;
  assert.strictEqual(levelOf(1), 5);
  assert.strictEqual(levelOf(25), 5);
  assert.strictEqual(levelOf(26), 4);
  assert.strictEqual(levelOf(50), 4);
  assert.strictEqual(levelOf(101), 3);
  assert.strictEqual(levelOf(140), 3);
  assert.strictEqual(levelOf(201), 2);
  assert.strictEqual(levelOf(233), 2);
});

test('SC-001, SC-002, SC-003 (017): DIALOG_AUDIO khớp dữ liệu hội thoại, file MP3 tồn tại > 1KB và dialogAudioUrl', () => {
  const root = path.join(__dirname, '..');
  const { ctx, Minna } = loadApp({ 'mnn-lang': JSON.stringify('ja') });
  vm.runInContext(fs.readFileSync(path.join(root, 'data/audio-dialogs.js'), 'utf8'), ctx, { filename: 'data/audio-dialogs.js' });
  vm.runInContext(fs.readFileSync(path.join(root, 'js/ui/components.js'), 'utf8'), ctx, { filename: 'js/ui/components.js' });

  const manifest = ctx.window.DIALOG_AUDIO;
  const zhDialogs = ctx.window.ZH_DIALOGS;
  const jaDialogs = ctx.window.JA_DIALOGS;

  assert.deepStrictEqual(Object.keys(manifest.zh).sort(), Object.keys(zhDialogs).sort());
  assert.deepStrictEqual(Object.keys(manifest.ja).sort(), Object.keys(jaDialogs).sort());

  for (const [lid, d] of Object.entries(zhDialogs)) {
    const arr = manifest.zh[lid];
    assert.strictEqual(arr.length, d.lines.length, `zh ${lid}`);
    arr.forEach((v, idx) => {
      if (v === 1) {
        const fp = path.join(root, manifest.base, 'zh', `${lid}-${String(idx).padStart(2, '0')}.mp3`);
        assert.ok(fs.existsSync(fp) && fs.statSync(fp).size > 1024, `Thiếu/nhỏ MP3: ${fp}`);
      }
    });
  }
  for (const [lid, d] of Object.entries(jaDialogs)) {
    const arr = manifest.ja[lid];
    assert.strictEqual(arr.length, d.lines.length, `ja ${lid}`);
    arr.forEach((v, idx) => {
      if (v === 1) {
        const fp = path.join(root, manifest.base, 'ja', `${lid}-${String(idx).padStart(2, '0')}.mp3`);
        assert.ok(fs.existsSync(fp) && fs.statSync(fp).size > 1024, `Thiếu/nhỏ MP3: ${fp}`);
      }
    });
  }

  assert.strictEqual(Minna.ui.dialogAudioUrl('zh', 1001, 0), 'audio/dlg/zh/1001-00.mp3');
  assert.strictEqual(Minna.ui.dialogAudioUrl('ja', 5, 2), 'audio/dlg/ja/5-02.mp3');
  assert.strictEqual(Minna.ui.dialogAudioUrl('ja', 9999, 0), null);
  assert.strictEqual(Minna.ui.dialogAudioUrl('zh', 1001, 99), null);
});

test('SC-001, SC-002, SC-003 (018): EXAMPLE_AUDIO khớp câu ví dụ, file MP3 tồn tại > 1KB, fnv1a và exampleAudioUrl', () => {
  const root = path.join(__dirname, '..');
  const { ctx, Minna } = loadApp({ 'mnn-lang': JSON.stringify('ja') });
  vm.runInContext(fs.readFileSync(path.join(root, 'data/audio-examples.js'), 'utf8'), ctx, { filename: 'data/audio-examples.js' });
  vm.runInContext(fs.readFileSync(path.join(root, 'js/ui/components.js'), 'utf8'), ctx, { filename: 'js/ui/components.js' });

  const { fnv1a, exampleAudioUrl } = Minna.ui.components;
  assert.strictEqual(fnv1a('わたしは アンです'), 'd745041c');

  const manifest = ctx.window.EXAMPLE_AUDIO;
  const jaSet = new Set(manifest.ja);
  const zhSet = new Set(manifest.zh);

  for (const h of manifest.ja) {
    const fp = path.join(root, manifest.base, 'ja', `${h}.mp3`);
    assert.ok(fs.existsSync(fp) && fs.statSync(fp).size > 1024, `Thiếu/nhỏ MP3 ja: ${fp}`);
  }
  for (const h of manifest.zh) {
    const fp = path.join(root, manifest.base, 'zh', `${h}.mp3`);
    assert.ok(fs.existsSync(fp) && fs.statSync(fp).size > 1024, `Thiếu/nhỏ MP3 zh: ${fp}`);
  }

  const jaMiss = [];
  for (const ex of Object.values(ctx.window.JA_EXAMPLES)) {
    const h = fnv1a(ex[0]);
    if (!jaSet.has(h)) jaMiss.push(`${h}:${ex[0]}`);
  }
  const zhMiss = [];
  for (const ex of Object.values(ctx.window.ZH_EXAMPLES)) {
    const h = fnv1a(ex[0]);
    if (!zhSet.has(h)) zhMiss.push(`${h}:${ex[0]}`);
  }
  if (jaMiss.length) console.log('  ja thiếu:', jaMiss.slice(0, 5));
  if (zhMiss.length) console.log('  zh thiếu:', zhMiss.slice(0, 5));
  assert.ok(jaMiss.length / Object.keys(ctx.window.JA_EXAMPLES).length <= 0.01, `ja thiếu ${jaMiss.length}`);
  assert.ok(zhMiss.length / Object.keys(ctx.window.ZH_EXAMPLES).length <= 0.01, `zh thiếu ${zhMiss.length}`);

  const sampleJa = ctx.window.JA_EXAMPLES['1:0:わたし'][0];
  assert.strictEqual(exampleAudioUrl('ja', sampleJa), `audio/ex/ja/${fnv1a(sampleJa)}.mp3`);
  assert.strictEqual(exampleAudioUrl('ja', 'câu không tồn tại xyz 123'), null);
});

test('SC-004 (018): jaCurrent = 26 dù learnLessons còn [1, 25, 26] vẫn học bài 26', () => {
  const { Minna } = loadApp({
    'mnn-lang': JSON.stringify('ja'),
    'mnn-app': JSON.stringify({ v: 7, config: { jaCurrent: 26, learnLessons: [1, 25, 26] } }),
  });
  const { learnflow, vocab, progress } = Minna.core;
  assert.strictEqual(learnflow.currentLesson(), 26);
  const plan = learnflow.todayPlan();
  assert.strictEqual(plan.lesson, 26);
  const chunk = learnflow.nextChunk(progress.newLeftToday());
  assert.ok(chunk.length > 0);
  assert.strictEqual(vocab.byId[chunk[0].id].lesson, 26);
});

test('SC-001, SC-002, SC-003 (019): GRAMMAR_AUDIO khớp câu ngữ pháp, file MP3 tồn tại > 1KB và grammarAudioUrl', () => {
  const root = path.join(__dirname, '..');
  const { ctx, Minna } = loadApp({ 'mnn-lang': JSON.stringify('ja') });
  vm.runInContext(fs.readFileSync(path.join(root, 'data/audio-examples.js'), 'utf8'), ctx, { filename: 'data/audio-examples.js' });
  vm.runInContext(fs.readFileSync(path.join(root, 'data/audio-grammar.js'), 'utf8'), ctx, { filename: 'data/audio-grammar.js' });
  vm.runInContext(fs.readFileSync(path.join(root, 'js/ui/components.js'), 'utf8'), ctx, { filename: 'js/ui/components.js' });

  const { fnv1a, grammarAudioUrl, exampleAudioUrl } = Minna.ui.components;
  const manifest = ctx.window.GRAMMAR_AUDIO;
  const jaSet = new Set(manifest.ja);
  const zhSet = new Set(manifest.zh);

  for (const h of manifest.ja) {
    const fp = path.join(root, manifest.base, 'ja', `${h}.mp3`);
    assert.ok(fs.existsSync(fp) && fs.statSync(fp).size > 1024, `Thiếu/nhỏ MP3 gram ja: ${fp}`);
  }
  for (const h of manifest.zh) {
    const fp = path.join(root, manifest.base, 'zh', `${h}.mp3`);
    assert.ok(fs.existsSync(fp) && fs.statSync(fp).size > 1024, `Thiếu/nhỏ MP3 gram zh: ${fp}`);
  }

  for (const arr of [ctx.window.GRAMMAR_MINNA1, ctx.window.GRAMMAR_MINNA, ctx.window.GRAMMAR_N3, ctx.window.GRAMMAR_N2]) {
    for (const item of arr || []) {
      for (const ex of item.ex || []) {
        if (ex && ex[0]) assert.ok(jaSet.has(fnv1a(ex[0])), `Thiếu hash gram ja: ${ex[0]}`);
      }
    }
  }
  for (const arr of [ctx.window.GRAMMAR_ZH_HSK1, ctx.window.GRAMMAR_ZH_HSK2, ctx.window.GRAMMAR_ZH_HSK3]) {
    for (const item of arr || []) {
      for (const ex of item.ex || []) {
        if (ex && ex[0]) assert.ok(zhSet.has(fnv1a(ex[0])), `Thiếu hash gram zh ex: ${ex[0]}`);
      }
    }
  }
  for (const d of Object.values(ctx.window.GRAMMAR_ZH_DETAIL || {})) {
    for (const f of d.forms || []) if (f && f[0]) assert.ok(zhSet.has(fnv1a(f[0])), `Thiếu hash form: ${f[0]}`);
    for (const x of d.x || []) if (x && x[0]) assert.ok(zhSet.has(fnv1a(x[0])), `Thiếu hash x: ${x[0]}`);
    if (d.fix && d.fix[1] && d.fix[1][0]) assert.ok(zhSet.has(fnv1a(d.fix[1][0])), `Thiếu hash fix: ${d.fix[1][0]}`);
    for (const o of d.ord || []) if (o && o[1]) assert.ok(zhSet.has(fnv1a(o[1])), `Thiếu hash ord: ${o[1]}`);
  }

  const firstJa = ctx.window.GRAMMAR_MINNA1[0].ex[0][0];
  assert.strictEqual(grammarAudioUrl('ja', firstJa), `audio/gram/ja/${fnv1a(firstJa)}.mp3`);
  assert.strictEqual(grammarAudioUrl('ja', 'câu ngữ pháp lạ xyz'), null);
  const sampleEx = ctx.window.JA_EXAMPLES['1:0:わたし'][0];
  assert.strictEqual(exampleAudioUrl('ja', sampleEx), `audio/ex/ja/${fnv1a(sampleEx)}.mp3`);
});

test('MP3 phát âm từ vựng tiếng Nhật: WORD_AUDIO đủ mọi từ, file > 1KB, みます bài 26 có MP3', () => {
  const root = path.join(__dirname, '..');
  const { ctx, Minna } = loadApp({ 'mnn-lang': JSON.stringify('ja') });
  vm.runInContext(fs.readFileSync(path.join(root, 'data/audio-words.js'), 'utf8'), ctx, { filename: 'data/audio-words.js' });
  vm.runInContext(fs.readFileSync(path.join(root, 'js/ui/components.js'), 'utf8'), ctx, { filename: 'js/ui/components.js' });
  const { fnv1a, wordAudioUrl, resolveAudioSrc } = Minna.ui.components;
  const manifest = ctx.window.WORD_AUDIO;
  for (const h of manifest.ja) {
    const fp = path.join(root, manifest.base, 'ja', `${h}.mp3`);
    assert.ok(fs.existsSync(fp) && fs.statSync(fp).size > 1024, `Thiếu/nhỏ MP3 từ: ${fp}`);
  }
  const miss = Minna.core.vocab.all.filter((w) => !wordAudioUrl(w.reading)).map((w) => w.id);
  assert.strictEqual(miss.length, 0, `Từ chưa có MP3: ${miss.slice(0, 5).join(', ')}`);
  const mimasu = Minna.core.vocab.all.find((w) => w.lesson === 26 && w.reading === 'みます');
  assert.ok(mimasu, 'bài 26 có từ みます');
  assert.strictEqual(resolveAudioSrc(mimasu), `audio/word/ja/${fnv1a('みます')}.mp3`);
  assert.strictEqual(wordAudioUrl('[～を]みせて ください'), `audio/word/ja/${fnv1a('みせて ください')}.mp3`);
  assert.strictEqual(wordAudioUrl('từ lạ xyz'), null);
});

test('Học theo bài: lessonChunk lấy hết từ mới của bài, không theo chỉ tiêu ngày', () => {
  const { Minna } = loadApp({
    'mnn-lang': JSON.stringify('ja'),
    'mnn-app': JSON.stringify({ v: 7, config: { learnLessons: [26], jaCurrent: 26, newPerDay: 5 } }),
  });
  const { learnflow, vocab, progress, srs } = Minna.core;
  const all = vocab.wordsOf([26]);
  assert.ok(all.length > 8);
  assert.strictEqual(learnflow.lessonChunk(26).length, all.length);
  progress.grade(all[0].id, srs.Grade.GOOD);
  assert.strictEqual(learnflow.lessonChunk(26).length, all.length - 1);
  assert.strictEqual(learnflow.lessonChunk(26)[0].id, all[1].id);
});

test('Ôn tập: tự thêm từ, vào lịch ôn đến hạn ngay, xoá được, đồng bộ không làm từ đã xoá hiện lại', () => {
  const { Minna, store } = loadApp({ 'mnn-lang': JSON.stringify('ja') });
  const { progress, vocab } = Minna.core;
  assert.strictEqual(progress.addCustomWord({ kanji: '猫', reading: '', meaning: '' }), null);
  const w = progress.addCustomWord({ kanji: '猫', reading: 'ねこ', meaning: 'con mèo' }, 1000);
  assert.ok(w && w.custom && w.lesson === null);
  assert.strictEqual(vocab.byId[w.id], w);
  assert.strictEqual(vocab.label(w.lesson), 'Tự thêm');
  assert.ok(progress.dueIds().includes(w.id), 'đến hạn ôn ngay');
  assert.ok(progress.schedule().some((r) => r.id === w.id));
  assert.strictEqual(progress.customWords().length, 1);
  const w2 = progress.addCustomWord({ reading: 'いぬ', meaning: 'con chó' }, 2000);
  assert.strictEqual(w2.reading, 'いぬ');
  assert.strictEqual(progress.customWords()[0].id, w2.id);
  const before = progress.snapshot();
  // Mở lại trang: từ tự thêm vẫn còn
  const again = loadApp({ 'mnn-lang': JSON.stringify('ja'), 'mnn-app': store['mnn-app'] }).Minna.core;
  assert.ok(again.vocab.byId[w.id] && again.progress.dueIds().includes(w.id));
  // Xoá rồi gộp với bản cũ trên máy chủ: từ không hiện lại
  assert.ok(progress.removeCustomWord(w.id, 3000));
  assert.ok(!vocab.byId[w.id] && !progress.cardOf(w.id));
  progress.mergeState(before);
  assert.ok(!vocab.byId[w.id] && !progress.cardOf(w.id));
  assert.strictEqual(progress.customWords().map((x) => x.id).join(), w2.id);
});

test('Từ khó: tự đánh dấu vào ngay, bỏ đánh dấu ra ngay; lỗi cũ hơn 30 ngày vẫn tính', () => {
  const { Minna } = loadApp({ 'mnn-lang': JSON.stringify('ja') });
  const { progress, vocab } = Minna.core;
  const [a, b] = vocab.wordsOf([26]);
  assert.ok(!progress.isHard(a.id));
  assert.strictEqual(progress.toggleHard(a.id), true);
  assert.ok(progress.isHard(a.id));
  const item = progress.hardList().find((x) => x.id === a.id);
  assert.ok(item && item.pin && item.count === 0);
  assert.strictEqual(progress.toggleHard(a.id), false);
  assert.ok(!progress.hardList().some((x) => x.id === a.id));
  const old = Date.now() - 90 * 86400000;
  progress.recordMistake(b.id, 'meaning', '', old);
  progress.recordMistake(b.id, 'meaning', '', old + 1000);
  assert.ok(progress.hardList().some((x) => x.id === b.id), 'sai 2 lần cách đây 90 ngày vẫn là từ khó');
  // Từ đánh dấu khó: trả lời đúng không làm mất ngay
  progress.toggleHard(a.id);
  progress.recordCorrect(a.id);
  assert.ok(progress.isHard(a.id));
});

test('Lúc học: "+ Ôn tập" thêm từ vào lịch ôn ngay, bấm lại thì bỏ; từ vẫn được kiểm tra cùng bài', () => {
  const { Minna } = loadApp({ 'mnn-lang': JSON.stringify('ja') });
  const { progress, vocab, learnflow, srs } = Minna.core;
  const w = vocab.wordsOf([27])[0];
  const total = vocab.wordsOf([27]).length;
  assert.strictEqual(progress.reviewState(w.id), 'none');
  assert.strictEqual(progress.toggleReview(w.id), 'added');
  assert.ok(progress.dueIds().includes(w.id));
  assert.strictEqual(learnflow.lessonChunk(27).length, total, 'vẫn nằm trong bài kiểm tra');
  assert.strictEqual(learnflow.lessonProgress(27).remaining, total);
  assert.strictEqual(progress.toggleReview(w.id), 'none');
  assert.ok(!progress.cardOf(w.id));
  progress.toggleReview(w.id);
  progress.grade(w.id, srs.Grade.GOOD);
  assert.strictEqual(progress.reviewState(w.id), 'active');
  assert.strictEqual(progress.toggleReview(w.id), 'active', 'đã ôn rồi thì không bỏ được');
  assert.strictEqual(learnflow.lessonProgress(27).remaining, total, 'thêm vào Ôn tập rồi ôn vẫn không tính là đã học');
  progress.markSeen([w.id]);
  assert.strictEqual(learnflow.lessonProgress(27).remaining, total - 1);
});

test('Kiểm tra: trả lời sai không tự thêm từ vào Ôn tập khi add:false; từ đã có lịch ôn vẫn bị đặt lại', () => {
  const { Minna } = loadApp({ 'mnn-lang': JSON.stringify('ja') });
  const { progress, vocab, srs } = Minna.core;
  const [a, b] = vocab.wordsOf([29]);
  progress.recordQuizAnswer(a.id, false, { add: false });
  assert.ok(!progress.cardOf(a.id));
  progress.grade(b.id, srs.Grade.GOOD);
  const iv = progress.cardOf(b.id).iv;
  progress.recordQuizAnswer(b.id, false, { add: false });
  assert.ok(progress.cardOf(b.id).lr !== undefined && progress.cardOf(b.id).iv <= iv);
  progress.recordQuizAnswer(a.id, false);
  assert.ok(progress.cardOf(a.id), 'mặc định vẫn thêm như cũ');
});

test('Học bài: xem hết từ là xong bài (mở Flashcard), không cần kiểm tra; kiểm tra vẫn chấm từ chưa có thẻ', () => {
  const { Minna, store } = loadApp({ 'mnn-lang': JSON.stringify('ja') });
  const { learnflow, vocab, progress } = Minna.core;
  const all = vocab.wordsOf([28]);
  progress.toggleReview(all[0].id);
  progress.grade(all[0].id, Minna.core.srs.Grade.GOOD);
  assert.strictEqual(learnflow.lessonProgress(28).learned, 0);
  progress.markSeen(all.slice(0, 3).map((w) => w.id));
  assert.strictEqual(learnflow.lessonProgress(28).learned, 3);
  assert.strictEqual(learnflow.lessonChunk(28).length, all.length - 3, 'học nốt bắt đầu từ từ chưa xem');
  progress.markSeen(all.map((w) => w.id));
  assert.strictEqual(learnflow.lessonProgress(28).remaining, 0);
  assert.strictEqual(learnflow.ungraded(28).length, all.length - 1, 'kiểm tra chấm các từ chưa có thẻ');
  const again = loadApp({ 'mnn-lang': JSON.stringify('ja'), 'mnn-app': store['mnn-app'] }).Minna.core;
  assert.strictEqual(again.learnflow.lessonProgress(28).remaining, 0, 'mở lại trang vẫn còn');
  const merged = progress.merge(progress.emptyState(), progress.snapshot());
  assert.strictEqual(Object.keys(merged.seen).length, all.length);
});

test('Ôn lúc 23:55, "1 ngày" nghĩa là đủ 24 giờ, không phải 0 giờ ngày mai', () => {
  const { srs, utils } = loadApp().Minna.core;
  const now = new Date(2026, 11, 12, 23, 55).getTime();
  const today = utils.toDateKey(new Date(now));
  const card = srs.review(null, srs.Grade.HARD, today, utils.addDays, now);
  assert.ok(card.iv >= 1, `iv=${card.iv}`);
  assert.strictEqual(card.dt, now + card.iv * 86400000);
  const tomorrow = utils.addDays(today, 1);
  assert.strictEqual(srs.isDue(card, tomorrow, now + 10 * 60000), false, '10 phút sau nửa đêm chưa tới lúc ôn');
  assert.strictEqual(srs.isDue(card, utils.addDays(today, card.iv), card.dt), true, 'đủ thời gian thì tới lúc ôn');
  assert.strictEqual(srs.dueTime(card), card.dt);
});

test('A3 & SC-002 (020): topics.js 21 chủ đề, 577 từ, trùng Minna, Twemoji SVG, WORD_AUDIO, makeChoices và tiến độ v8', () => {
  const root = path.join(__dirname, '..');
  const saved = {
    v: 8,
    cards: { '1:0:わたし': { iv: 5, due: '2030-01-01', t: 10 }, 't:it:20:のうき': { iv: 2, due: '2020-01-01', t: 20 } },
    log: {},
    grammar: {},
    listen: {},
    writing: {},
    config: { updatedAt: 1 },
  };
  const { ctx, Minna } = loadApp({ 'mnn-lang': JSON.stringify('ja'), 'mnn-app': JSON.stringify(saved) });
  vm.runInContext(fs.readFileSync(path.join(root, 'data/audio-words.js'), 'utf8'), ctx, { filename: 'data/audio-words.js' });
  vm.runInContext(fs.readFileSync(path.join(root, 'js/ui/components.js'), 'utf8'), ctx, { filename: 'js/ui/components.js' });

  const { topics, vocab, progress } = Minna.core;
  const { fnv1a } = Minna.ui.components;
  const list = topics.list();
  assert.strictEqual(list.length, 21);

  const allWords = list.flatMap((t) => t.words);
  assert.strictEqual(allWords.length, 577);
  assert.strictEqual(new Set(allWords.map((w) => w.id)).size, 577);

  // Kiểm tra nối id trùng Minna
  const colors = topics.get('colors');
  const aka = colors.words.find((w) => w.kanji === '赤' && w.reading === 'あか');
  assert.ok(aka && aka.shared && !aka.id.startsWith('t:'));
  const fruits = topics.get('fruits');
  const ringo = fruits.words.find((w) => w.reading === 'りんご');
  assert.ok(ringo && ringo.shared && !ringo.id.startsWith('t:'));
  const it = topics.get('it');
  const pc = it.words.find((w) => w.reading === 'パソコン');
  assert.ok(pc && pc.shared && !pc.id.startsWith('t:'));

  // Kiểm tra cột, Twemoji SVG và WORD_AUDIO
  const wordAudioSet = new Set(ctx.window.WORD_AUDIO.ja);
  const cleanR = (s) => String(s || '').replace(/\[[^\]]*\]/g, '').replace(/[～〜－]/g, '').trim();
  for (const t of list) {
    assert.ok(t.icon && fs.existsSync(path.join(root, 'vendor/pics', `${topics.twemojiName(t.icon)}.svg`)), `Thiếu icon ${t.key}`);
    for (const w of t.words) {
      assert.ok(w.reading && w.meaning, `Thiếu cột ở ${w.id}`);
      assert.ok(vocab.byId[w.id], `Chưa đăng ký vocab.byId: ${w.id}`);
      if (w.picType === 'emoji') {
        const svgPath = path.join(root, 'vendor/pics', `${topics.twemojiName(w.pic)}.svg`);
        assert.ok(fs.existsSync(svgPath), `Thiếu SVG ${w.pic} -> ${svgPath}`);
      }
      assert.ok(wordAudioSet.has(fnv1a(cleanR(w.reading))), `Thiếu WORD_AUDIO cho ${w.reading}`);
    }
  }

  // makeChoices
  const sample = fruits.words[0];
  const ch = topics.makeChoices(sample, 4, { needPic: true });
  assert.strictEqual(ch.length, 4);
  assert.strictEqual(ch.filter((c) => c.id === sample.id).length, 1);
  assert.strictEqual(new Set(ch.map((c) => c.meaning)).size, 4);
  assert.strictEqual(new Set(ch.map((c) => c.reading)).size, 4);

  // Tiến độ v8 giữ nguyên
  assert.ok(progress.cardOf('1:0:わたし') && progress.cardOf('t:it:20:のうき'));
  assert.ok(topics.byWordId('t:it:20:のうき') && topics.byWordId('t:it:20:のうき').key === 'it');
});

test('E (021): pics.js, VOCAB_PICS bài 26–30, file SVG và showPics', () => {
  const root = path.join(__dirname, '..');
  const { ctx, Minna } = loadApp({ 'mnn-lang': JSON.stringify('ja') });
  vm.runInContext(fs.readFileSync(path.join(root, 'js/ui/components.js'), 'utf8'), ctx, { filename: 'js/ui/components.js' });
  const { pics, vocab, progress, topics } = Minna.core;
  const { vocabPic } = Minna.ui.components;

  assert.strictEqual(pics.fileName('🍎'), '1f34e');
  assert.strictEqual(pics.fileName('☂️'), '2602');
  assert.strictEqual(pics.fileName('🧑‍💻'), '1f9d1-200d-1f4bb');
  assert.strictEqual(pics.fileName('ve-26-2'), 've-26-2');
  assert.strictEqual(pics.fileName('mb-find-to'), 'mb-find-to');
  assert.strictEqual(pics.fileName('#ff0000'), '');

  const table = ctx.window.VOCAB_PICS || {};
  const keys = Object.keys(table);
  assert.ok(keys.length >= 164);
  const perLesson = {};
  for (const id of keys) {
    assert.ok(vocab.byId[id], `VOCAB_PICS chứa id không tồn tại: ${id}`);
    const pic = table[id];
    const fn = pics.fileName(pic);
    assert.ok(fn && fs.existsSync(path.join(root, 'vendor/pics', `${fn}.svg`)), `Thiếu SVG cho ${id}: ${pic}`);
    const lesson = id.split(':')[0];
    if (!perLesson[lesson]) perLesson[lesson] = new Set();
    assert.ok(!perLesson[lesson].has(fn), `Trùng hình ${fn} trong bài ${lesson}`);
    perLesson[lesson].add(fn);
  }

  // Không có hai từ trùng hình trong cùng một chủ đề (bỏ qua mã màu #…)
  for (const t of topics.list()) {
    const seen = new Set();
    for (const w of t.words) {
      if (!w.pic || w.picType === 'color' || w.pic[0] === '#') continue;
      const fn = pics.fileName(w.pic);
      assert.ok(fn && fs.existsSync(path.join(root, 'vendor/pics', `${fn}.svg`)), `Thiếu SVG chủ đề ${t.key}: ${w.pic}`);
      assert.ok(!seen.has(fn), `Trùng hình ${fn} trong chủ đề ${t.key}`);
      seen.add(fn);
    }
  }

  assert.strictEqual(progress.config.showPics, true);
  assert.ok(vocabPic(vocab.byId['26:14:さいふ']).includes('vocab-pic'));
  progress.updateConfig({ showPics: false });
  assert.strictEqual(vocabPic(vocab.byId['26:14:さいふ']), '');

  const zhApp = loadApp({ 'mnn-lang': JSON.stringify('zh') }).Minna;
  assert.strictEqual(zhApp.core.pics.ofWord('26:14:さいふ'), '');
});

console.log(`\n${passed} bài kiểm thử đã qua.`);
