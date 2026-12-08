/**
 * Lưu/khôi phục trạng thái phiên "Học tiếp" (guided) vào sessionStorage
 * để tải lại trang hoặc chuyển ứng dụng không bị mất phiên đang học.
 */
(function (Minna) {
  'use strict';

  const KEY = (Minna.core.lang && Minna.core.lang.getCode() === 'ja') ? 'mnn-guided-ja' : 'mnn-guided-zh';

  function storageObj() {
    try {
      return typeof sessionStorage !== 'undefined' ? sessionStorage : null;
    } catch {
      return null;
    }
  }

  function save(g) {
    const s = storageObj();
    if (!s || !g) return false;
    try {
      const payload = {
        lesson: g.lesson,
        ignoreQuota: Boolean(g.ignoreQuota),
        chunkIds: (g.chunk || []).map((w) => w.id),
        nextChunkIds: g.nextChunk ? g.nextChunk.map((w) => w.id) : null,
        chunkNum: g.chunkNum,
        totalChunks: g.totalChunks,
        step: g.step,
        idx: g.idx,
        chars: g.chars || [],
        charIdx: g.charIdx || 0,
        quizQueue: (g.quizQueue || []).map((q) => ({ id: q.word.id, qType: q.qType, data: q.data })),
        misses: g.misses || {},
        answered: g.answered || null,
        totalWords: g.totalWords || 0,
        totalNewChars: g.totalNewChars || 0,
        totalWrong: g.totalWrong || 0,
      };
      s.setItem(KEY, JSON.stringify(payload));
      return true;
    } catch {
      return false;
    }
  }

  function load() {
    const s = storageObj();
    if (!s) return null;
    try {
      const raw = s.getItem(KEY);
      if (!raw) return null;
      const d = JSON.parse(raw);
      const { vocab } = Minna.core;
      if (!d || !d.lesson || !Array.isArray(d.chunkIds) || !vocab) return null;
      const chunk = d.chunkIds.map((id) => vocab.byId[id]).filter(Boolean);
      if (!chunk.length) return null;
      const nextChunk = Array.isArray(d.nextChunkIds)
        ? d.nextChunkIds.map((id) => vocab.byId[id]).filter(Boolean)
        : null;
      const quizQueue = Array.isArray(d.quizQueue)
        ? d.quizQueue.map((q) => ({ word: vocab.byId[q.id], qType: q.qType, data: q.data })).filter((q) => q.word)
        : [];
      return {
        lesson: d.lesson,
        ignoreQuota: Boolean(d.ignoreQuota),
        chunk,
        nextChunk: nextChunk && nextChunk.length ? nextChunk : null,
        chunkNum: d.chunkNum || 1,
        totalChunks: d.totalChunks || 1,
        step: d.step || 'intro',
        idx: Math.min(d.idx || 0, chunk.length - 1),
        chars: Array.isArray(d.chars) ? d.chars : [],
        charIdx: d.charIdx || 0,
        quizQueue,
        misses: d.misses || {},
        answered: d.answered || null,
        totalWords: d.totalWords || 0,
        totalNewChars: d.totalNewChars || 0,
        totalWrong: d.totalWrong || 0,
      };
    } catch {
      return null;
    }
  }

  function clear() {
    const s = storageObj();
    if (!s) return;
    try { s.removeItem(KEY); } catch {}
  }

  Minna.core.guidedState = { KEY, save, load, clear };
})(window.Minna);
