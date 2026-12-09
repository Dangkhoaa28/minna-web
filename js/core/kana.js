/** Lõi bảng chữ Kana (thuần, không đụng DOM): đọc KANA_JA, sinh câu hỏi và đáp án nhiễu. */
(function (Minna) {
  'use strict';

  function shuffleWith(arr, rand = Math.random) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function cellsOf(scope = 'all') {
    const K = window.KANA_JA || {};
    const groups = scope === 'all' ? ['basic', 'voiced', 'yoon'] : [scope];
    const out = [];
    for (const g of groups) {
      const rows = K[g] || [];
      for (const rowObj of rows) {
        const cells = rowObj.cells || [];
        for (let col = 0; col < cells.length; col++) {
          const c = cells[col];
          if (!c) continue;
          out.push({
            h: c[0],
            k: c[1],
            r: c[2],
            tip: c[3] || '',
            group: g,
            row: rowObj.row,
            col,
          });
        }
      }
    }
    return out;
  }

  function distractors(cell, pool, k = 3, rand = Math.random) {
    const candidates = shuffleWith(
      pool.filter((c) => c.r !== cell.r),
      rand
    );
    candidates.sort((a, b) => {
      const sa = (a.row === cell.row ? 2 : 0) + (a.col === cell.col ? 2 : 0) + (a.group === cell.group ? 1 : 0);
      const sb = (b.row === cell.row ? 2 : 0) + (b.col === cell.col ? 2 : 0) + (b.group === cell.group ? 1 : 0);
      return sb - sa;
    });
    const out = [];
    const seenR = new Set([cell.r]);
    for (const c of candidates) {
      if (seenR.has(c.r)) continue;
      seenR.add(c.r);
      out.push(c);
      if (out.length >= k) break;
    }
    return out;
  }

  function makeQuiz(scope = 'basic', script = 'hira', n = 10, rand = Math.random) {
    const pool = cellsOf(scope);
    if (!pool.length) return [];
    const picked = [];
    let bag = shuffleWith(pool, rand);
    while (picked.length < n) {
      if (!bag.length) bag = shuffleWith(pool, rand);
      picked.push(bag.shift());
    }
    return picked.map((cell, i) => {
      const dist = distractors(cell, pool, 3, rand);
      const options = shuffleWith([cell, ...dist], rand);
      return {
        type: i % 2 === 0 ? 'see' : 'hear',
        script,
        cell,
        options,
        answer: cell,
      };
    });
  }

  Minna.core.kana = { cellsOf, distractors, makeQuiz };
})(window.Minna);
