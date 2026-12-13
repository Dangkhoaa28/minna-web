/**
 * Mô hình từ vựng, dựng từ window.RAW_N5 (data/vocab-n5.js, Minna bài 1–24; cấp N5 = bài 1–25),
 * window.RAW (data/vocab.js, Minna bài 25–50; cấp N4 = bài 26–50)
 * window.RAW_N3 (data/vocab-n3.js, các phần N3 đánh số từ 101)
 * và window.RAW_N2 (data/vocab-n2.js, các phần N2 đánh số từ 201).
 * Mỗi từ: { id, lesson, kanji, reading, meaning }.
 * id = "bài:vị trí:cách đọc" — giữ nguyên định dạng để không mất tiến độ cũ.
 */
(function (Minna) {
  'use strict';

  const N3_OFFSET = 100;
  const N2_OFFSET = 200;
  const isZh = Minna.core.lang && Minna.core.lang.getCode() === 'zh';
  const raw = isZh
    ? {
      ...(window.RAW_ZH_HSK1 || {}),
      ...(window.RAW_ZH_HSK2 || {}),
      ...(window.RAW_ZH_HSK3 || {}),
      ...(window.RAW_ZH_HSK4 || {}),
      ...(window.RAW_ZH_HSK5 || {}),
      ...(window.RAW_ZH_HSK6 || {}),
      ...(window.RAW_ZH_HSK7_9 || {}),
    }
    : { ...(window.RAW_N5 || {}), ...(window.RAW || {}), ...(window.RAW_N3 || {}), ...(window.RAW_N2 || {}) };
  const zhTitles = window.ZH_LESSON_TITLES || {};
  const zhExamples = isZh ? (window.ZH_EXAMPLES || {}) : {};
  const jaExamples = isZh ? {} : (window.JA_EXAMPLES || {});
  const lessons = Object.keys(raw).map(Number).sort((a, b) => a - b);
  const byLesson = {};
  const byId = {};

  for (const lesson of lessons) {
    byLesson[lesson] = raw[lesson].split('\n').map((line, index) => {
      const [kanji = '', reading = '', meaning = ''] = line.split('|').map((s) => s.trim());
      const word = { id: `${lesson}:${index}:${reading}`, lesson, kanji, reading, meaning };
      if (isZh) word.ex = zhExamples[kanji] || null;
      else word.ex = jaExamples[word.id] || null;
      byId[word.id] = word;
      return word;
    });
  }

  const all = lessons.flatMap((lesson) => byLesson[lesson]);

  const isN2 = (lesson) => !isZh && lesson > N2_OFFSET;
  const isN3 = (lesson) => !isZh && lesson > N3_OFFSET && !isN2(lesson);

  /** Tên hiển thị: "Bài 25", "N3-1", "N2-1" hoặc "Bài 1" (HSK, số liên tục). */
  const label = (lesson) => {
    if (lesson == null) return 'Tự thêm';
    if (isZh) return `Bài ${lesson % 1000}`;
    return isN2(lesson) ? `N2-${lesson - N2_OFFSET}` : isN3(lesson) ? `N3-${lesson - N3_OFFSET}` : `Bài ${lesson}`;
  };

  function zhLevelName(lesson) {
    if (lesson >= 7000) return 'HSK 7–9';
    return `HSK ${Math.floor(lesson / 1000)}`;
  }

  /** Nhãn đồng nhất cho mọi bài zh: { main, sub, vi, kind, pending }. */
  function lessonLabel(lesson, { short = false } = {}) {
    if (!isZh) {
      const m = label(lesson);
      return { main: m, sub: '', vi: '', kind: 'sach', pending: false };
    }
    const n = lesson % 1000;
    const raw = zhTitles[lesson];
    const meta = (raw && typeof raw === 'object')
      ? raw
      : { vi: typeof raw === 'string' ? raw : '', kind: 'chu-de' };
    const lvName = zhLevelName(lesson);
    const vi = meta.pending ? 'Đang dịch' : (meta.vi || '');
    const prefix = short ? `Bài ${n}` : `${lvName} · Bài ${n}`;
    const main = vi ? `${prefix} · ${vi}` : prefix;
    let sub = '';
    if (meta.pending) sub = 'Đang dịch';
    else if (meta.kind === 'sach' && meta.zh) sub = meta.py ? `${meta.zh} · ${meta.py}` : meta.zh;
    else if (meta.kind === 'mo-rong') sub = 'Mở rộng (từ không có trong sách)';
    else if (meta.kind === 'chu-de') sub = 'Chủ đề';
    return { main, sub, vi, kind: meta.kind || 'chu-de', pending: Boolean(meta.pending) };
  }

  const title = (lesson) => (isZh ? lessonLabel(lesson).main : label(lesson));

  /** Các cấp độ để chia tab chọn bài. */
  const groups = (isZh
    ? [
      { key: 'hsk1', name: 'HSK 1', desc: 'HSK 3.0 · 15 bài + bổ sung', lessons: lessons.filter((l) => l >= 1001 && l < 2000) },
      { key: 'hsk2', name: 'HSK 2', desc: 'HSK 3.0 · 15 bài + bổ sung', lessons: lessons.filter((l) => l >= 2001 && l < 3000) },
      { key: 'hsk3', name: 'HSK 3', desc: 'HSK 3.0 · 20 bài + bổ sung', lessons: lessons.filter((l) => l >= 3001 && l < 4000) },
      { key: 'hsk4', name: 'HSK 4', desc: 'HSK 3.0 · 1.000 từ', lessons: lessons.filter((l) => l >= 4001 && l < 5000) },
      { key: 'hsk5', name: 'HSK 5', desc: 'HSK 3.0 · 1.600 từ', lessons: lessons.filter((l) => l >= 5001 && l < 6000) },
      { key: 'hsk6', name: 'HSK 6', desc: 'HSK 3.0 · 1.800 từ', lessons: lessons.filter((l) => l >= 6001 && l < 7000) },
      { key: 'hsk7-9', name: 'HSK 7–9', desc: 'HSK 3.0 · 5.600 từ', lessons: lessons.filter((l) => l >= 7001 && l < 8000) },
    ]
    : [
      { key: 'n5', name: 'N5', desc: 'Minna bài 1–25', lessons: lessons.filter((l) => l <= 25) },
      { key: 'n4', name: 'N4', desc: 'Minna bài 26–50', lessons: lessons.filter((l) => l >= 26 && l <= N3_OFFSET) },
      { key: 'n3', name: 'N3', desc: 'Từ vựng N3', lessons: lessons.filter(isN3) },
      { key: 'n2', name: 'N2', desc: 'Từ vựng N2', lessons: lessons.filter(isN2) },
    ]
  ).filter((g) => g.lessons.length);

  /** Cấp độ chứa bài này. */
  const groupOf = (lesson) => groups.find((g) => g.lessons.includes(lesson));

  /** Tất cả từ của các bài được chọn, theo thứ tự bài. */
  function wordsOf(lessonList) {
    return [...lessonList].sort((a, b) => a - b).flatMap((l) => byLesson[l] || []);
  }

  Minna.core.vocab = { lessons, groups, groupOf, byLesson, byId, all, wordsOf, isN3, isN2, label, title, lessonLabel };
})(window.Minna);
