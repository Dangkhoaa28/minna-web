/**
 * Mô hình từ vựng, dựng từ window.RAW_N5 (data/vocab-n5.js, Minna bài 1–24),
 * window.RAW (data/vocab.js, Minna bài 25–50)
 * window.RAW_N3 (data/vocab-n3.js, các phần N3 đánh số từ 101)
 * và window.RAW_N2 (data/vocab-n2.js, các phần N2 đánh số từ 201).
 * Mỗi từ: { id, lesson, kanji, reading, meaning }.
 * id = "bài:vị trí:cách đọc" — giữ nguyên định dạng để không mất tiến độ cũ.
 */
(function (Minna) {
  'use strict';

  const N3_OFFSET = 100;
  const N2_OFFSET = 200;
  const raw = { ...(window.RAW_N5 || {}), ...(window.RAW || {}), ...(window.RAW_N3 || {}), ...(window.RAW_N2 || {}) };
  const lessons = Object.keys(raw).map(Number).sort((a, b) => a - b);
  const byLesson = {};
  const byId = {};

  for (const lesson of lessons) {
    byLesson[lesson] = raw[lesson].split('\n').map((line, index) => {
      const [kanji = '', reading = '', meaning = ''] = line.split('|').map((s) => s.trim());
      const word = { id: `${lesson}:${index}:${reading}`, lesson, kanji, reading, meaning };
      byId[word.id] = word;
      return word;
    });
  }

  const all = lessons.flatMap((lesson) => byLesson[lesson]);

  const isN2 = (lesson) => lesson > N2_OFFSET;
  const isN3 = (lesson) => lesson > N3_OFFSET && !isN2(lesson);

  /** Tên hiển thị: "Bài 25", "N3-1" hoặc "N2-1". */
  const label = (lesson) =>
    isN2(lesson) ? `N2-${lesson - N2_OFFSET}` : isN3(lesson) ? `N3-${lesson - N3_OFFSET}` : `Bài ${lesson}`;

  /** Các cấp độ để chia tab chọn bài: N5 = Minna 1–24, N4 = Minna 25–50, N3, N2. */
  const groups = [
    { key: 'n5', name: 'N5', desc: 'Minna bài 1–24', lessons: lessons.filter((l) => l < 25) },
    { key: 'n4', name: 'N4', desc: 'Minna bài 25–50', lessons: lessons.filter((l) => l >= 25 && l <= N3_OFFSET) },
    { key: 'n3', name: 'N3', desc: 'Từ vựng N3', lessons: lessons.filter(isN3) },
    { key: 'n2', name: 'N2', desc: 'Từ vựng N2', lessons: lessons.filter(isN2) },
  ].filter((g) => g.lessons.length);

  /** Cấp độ chứa bài này. */
  const groupOf = (lesson) => groups.find((g) => g.lessons.includes(lesson));

  /** Tất cả từ của các bài được chọn, theo thứ tự bài. */
  function wordsOf(lessonList) {
    return [...lessonList].sort((a, b) => a - b).flatMap((l) => byLesson[l] || []);
  }

  Minna.core.vocab = { lessons, groups, groupOf, byLesson, byId, all, wordsOf, isN3, isN2, label };
})(window.Minna);
