/** Lõi Từ vựng theo chủ đề (tiếng Nhật): nạp TOPICS_JA, nối id trùng Minna và chia sẻ lịch ôn SRS. */
(function (Minna) {
  'use strict';

  const { shuffle, todayKey } = Minna.core.utils;
  const { vocab, progress, lang } = Minna.core;

  function twemojiName(emoji) {
    const zwj = String(emoji || '').includes('\u200d');
    return [...String(emoji || '')]
      .map((c) => c.codePointAt(0))
      .filter((cp) => zwj || cp !== 0xfe0f)
      .map((cp) => cp.toString(16))
      .join('-');
  }

  const clean = (s) => String(s || '').replace(/\[[^\]]*\]/g, '').replace(/[～〜－]/g, '').trim();

  const isJa = !lang || lang.getCode() === 'ja';
  const rawTopics = (isJa && Array.isArray(window.TOPICS_JA)) ? window.TOPICS_JA : [];

  const minnaIndex = new Map();
  if (isJa && vocab && Array.isArray(vocab.all)) {
    for (const w of vocab.all) {
      const cr = clean(w.reading);
      const ck = clean(w.kanji);
      if (ck) {
        for (const part of ck.split('、')) {
          const pk = part.trim();
          if (pk && !minnaIndex.has(`${pk}|${cr}`)) minnaIndex.set(`${pk}|${cr}`, w);
        }
      } else if (!minnaIndex.has(`|${cr}`)) {
        minnaIndex.set(`|${cr}`, w);
      }
    }
  }

  const topicsList = [];
  const byKey = {};
  const byWord = {};

  for (const t of rawTopics) {
    const lines = String(t.words || '').split('\n').map((l) => l.trim()).filter(Boolean);
    const words = [];
    const topicObj = { key: t.key, group: t.group, name: t.name, icon: t.icon, bg: t.bg, words };

    lines.forEach((line, idx) => {
      const [kanji = '', reading = '', meaning = '', picRaw = ''] = line.split('|').map((s) => s.trim());
      const pic = picRaw || null;
      const picType = !pic ? null : pic[0] === '#' ? 'color' : 'emoji';
      const lookupKey = `${clean(kanji)}|${clean(reading)}`;
      const hit = minnaIndex.get(lookupKey);
      const shared = Boolean(hit);
      const id = shared ? hit.id : `t:${t.key}:${idx}:${reading}`;
      if (!shared && vocab && vocab.byId && !vocab.byId[id]) {
        vocab.byId[id] = { id, lesson: null, topic: t.key, kanji, reading, meaning, ex: null };
      }
      const wObj = { id, kanji, reading, meaning, pic, picType, shared, topic: t.key };
      words.push(wObj);
      byWord[id] = topicObj;
    });

    topicsList.push(topicObj);
    byKey[t.key] = topicObj;
  }

  const list = () => topicsList;
  const get = (key) => byKey[key] || null;
  const byWordId = (id) => byWord[id] || null;
  const withPic = (key) => (byKey[key] ? byKey[key].words.filter((w) => Boolean(w.pic)) : []);

  function topicProgress(key) {
    const t = byKey[key];
    if (!t) return { total: 0, learned: 0, due: 0 };
    const today = todayKey();
    let learned = 0;
    let due = 0;
    for (const w of t.words) {
      if (progress.statusOf(w.id) !== progress.Status.NEW) learned += 1;
      const c = progress.cardOf(w.id);
      if (c && c.due <= today) due += 1;
    }
    return { total: t.words.length, learned, due };
  }

  function makeChoices(word, n = 4, { needPic = false } = {}) {
    if (!word) return [];
    const curTopic = byWord[word.id] || byKey[word.topic] || null;
    const sameTopic = curTopic ? curTopic.words : [];
    const sameGroup = curTopic
      ? topicsList.filter((t) => t.group === curTopic.group && t.key !== curTopic.key).flatMap((t) => t.words)
      : [];
    const others = topicsList
      .filter((t) => !curTopic || (t.group !== curTopic.group && t.key !== curTopic.key))
      .flatMap((t) => t.words);

    const usedMeanings = new Set([word.meaning]);
    const usedReadings = new Set([word.reading]);
    const usedPics = new Set(word.pic ? [word.pic] : []);
    const picked = [];

    for (const pool of [sameTopic, sameGroup, others]) {
      if (picked.length >= n - 1) break;
      const candidates = shuffle(pool.filter((w) => w.id !== word.id && (!needPic || Boolean(w.pic))));
      for (const cand of candidates) {
        if (picked.length >= n - 1) break;
        if (usedMeanings.has(cand.meaning) || usedReadings.has(cand.reading)) continue;
        if (cand.pic && usedPics.has(cand.pic)) continue;
        usedMeanings.add(cand.meaning);
        usedReadings.add(cand.reading);
        if (cand.pic) usedPics.add(cand.pic);
        picked.push(cand);
      }
    }
    return shuffle([word, ...picked]);
  }

  Minna.core.topics = { list, get, byWordId, progress: topicProgress, withPic, makeChoices, twemojiName };
})(window.Minna);
