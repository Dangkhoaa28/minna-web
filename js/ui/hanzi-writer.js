/**
 * Bọc thư viện HanziWriter để xem thứ tự nét và luyện viết chữ Hán (chế độ tiếng Trung).
 * Đọc dữ liệu nét tĩnh từ window.HANZI_WRITER_DATA (chạy offline qua file://, không fetch).
 */
(function (Minna) {
  'use strict';

  function hasData(ch) {
    return Boolean(
      typeof window.HanziWriter !== 'undefined' &&
      window.HANZI_WRITER_DATA &&
      window.HANZI_WRITER_DATA[ch]
    );
  }

  function create(el, ch, size) {
    if (!el || !hasData(ch)) return null;
    el.innerHTML = '';
    const dim = size || Math.max(150, Math.min(240, el.clientWidth || 200));
    return window.HanziWriter.create(el, ch, {
      width: dim,
      height: dim,
      padding: 6,
      showOutline: true,
      strokeAnimationSpeed: 1,
      delayBetweenStrokes: 200,
      strokeColor: '#1e293b',
      radicalColor: '#2563eb',
      outlineColor: '#cbd5e1',
      highlightColor: '#3b82f6',
      drawingWidth: 18,
      charDataLoader: (c, onLoad) => {
        const data = window.HANZI_WRITER_DATA && window.HANZI_WRITER_DATA[c];
        if (data) onLoad(data);
      },
    });
  }

  function startQuiz(writer, ch, onDone, onStroke) {
    if (!writer) return;
    const wrongStrokes = new Set();
    const total = (window.HANZI_WRITER_DATA[ch] && window.HANZI_WRITER_DATA[ch].strokes.length) || 0;
    writer.quiz({
      showHintAfterMisses: 3,
      onCorrectStroke: (strokeData) => {
        if (onStroke) {
          onStroke({
            strokeNum: (strokeData && typeof strokeData.strokeNum === 'number') ? strokeData.strokeNum + 1 : 1,
            total: (strokeData && strokeData.strokesRemaining !== undefined && typeof strokeData.strokeNum === 'number')
              ? strokeData.strokeNum + 1 + strokeData.strokesRemaining
              : total,
          });
        }
      },
      onMistake: (strokeData) => {
        if (strokeData && typeof strokeData.strokeNum === 'number') {
          wrongStrokes.add(strokeData.strokeNum);
        }
      },
      onComplete: (summary) => {
        const totalStrokes = (summary && summary.totalStrokes) || total;
        const correct = Math.max(0, totalStrokes - wrongStrokes.size);
        onDone && onDone({
          correct,
          total: totalStrokes,
          totalMistakes: (summary && summary.totalMistakes) || 0,
        });
      },
    });
  }

  Minna.ui.hanziWriter = { hasData, create, startQuiz };
})(window.Minna);
