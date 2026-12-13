/**
 * Lõi lộ trình học tiếng Trung: bài đang học, nhóm từ (chunk),
 * chấm FSRS tự động từ kiểm tra nhanh, và tạo thẻ chữ Hán theo từ.
 */
(function (Minna) {
  'use strict';

  const { vocab, progress, srs, lang } = Minna.core;
  const { Status } = progress;
  const { Grade } = srs;
  const isJa = Boolean(lang && lang.getCode() === 'ja');
  const K = isJa ? { cur: 'jaCurrent', lessons: 'learnLessons' } : { cur: 'zhCurrent', lessons: 'zhLessons' };

  const DAY_PACE = { 5: 0.5, 10: 1, 20: 2 };
  const CHUNKS = [3, 5, 8];
  const QUIZ_LEVELS = ['choice', 'mix', 'type'];

  /** Từ chưa được chấm lần đầu (chưa có thẻ, hoặc chỉ vừa bấm "+ Ôn tập" mà chưa ôn lần nào): kiểm tra cả bài sẽ chấm các từ này. */
  const ungradedId = (id) => {
    if (progress.statusOf(id) === Status.NEW) return true;
    const c = progress.cardOf(id);
    return Boolean(c && c.m && !c.r);
  };

  /**
   * Từ "đã học": đã xem trong lượt học bài, hoặc đã có thẻ từ kiểm tra/bấm "Đã biết".
   * Từ chỉ được thêm vào Ôn tập (thẻ m:1) thì không tính là đã học.
   */
  const isLearned = (id) => {
    if (progress.isSeen && progress.isSeen(id)) return true;
    const c = progress.cardOf(id);
    return Boolean(c && !c.m);
  };
  const notLearned = (id) => !isLearned(id);

  /** Tiến độ của một bài: tổng số từ, đã học, đã thuộc, còn lại. */
  function lessonProgress(lesson) {
    const words = vocab.wordsOf([lesson]);
    let learned = 0;
    let known = 0;
    for (const w of words) {
      const st = progress.statusOf(w.id);
      if (!notLearned(w.id)) learned += 1;
      if (st === Status.KNOWN) known += 1;
    }
    return { total: words.length, learned, known, remaining: words.length - learned };
  }

  const isPending = (lesson) => Boolean(vocab.lessonLabel && vocab.lessonLabel(lesson).pending);

  /** Bài đang học: lấy khoá hiện tại nếu hợp lệ, hoặc bài đầu tiên chưa xong trong danh sách bài. */
  function currentLesson() {
    const cfg = progress.config;
    if (cfg[K.cur] && vocab.byLesson[cfg[K.cur]] && !isPending(cfg[K.cur])) return cfg[K.cur];
    const pool = (Array.isArray(cfg[K.lessons]) && cfg[K.lessons].length ? cfg[K.lessons] : vocab.lessons)
      .filter((l) => vocab.byLesson[l] && !isPending(l))
      .sort((a, b) => a - b);
    const unfinished = pool.find((l) => lessonProgress(l).remaining > 0);
    return unfinished || pool[0] || vocab.lessons.find((l) => !isPending(l)) || vocab.lessons[0] || null;
  }

  /** Nếu bài đang học đã hết từ mới, tự chuyển sang bài kế tiếp chưa xong. */
  function advanceIfDone() {
    const cur = currentLesson();
    if (!cur || lessonProgress(cur).remaining > 0) return cur;
    const all = vocab.lessons.filter((l) => !isPending(l));
    const idx = all.indexOf(cur);
    const next = all.slice(idx + 1).find((l) => lessonProgress(l).remaining > 0) || all[idx + 1] || cur;
    if (next !== cur) {
      const list = new Set(progress.config[K.lessons] || []);
      list.add(next);
      progress.updateConfig({ [K.cur]: next, [K.lessons]: [...list].sort((a, b) => a - b) });
    }
    return next;
  }

  /** Lấy tối đa `size` từ mới tiếp theo của bài, tôn trọng chỉ tiêu ngày (trừ khi ignoreQuota). */
  function nextChunk(size, { lesson = currentLesson(), ignoreQuota = false } = {}) {
    if (!lesson) return [];
    const n = Math.max(1, Number(size) || progress.config.zhChunk || 5);
    const limit = ignoreQuota ? n : Math.min(n, progress.newLeftToday());
    if (limit <= 0) return [];
    return vocab.wordsOf([lesson])
      .filter((w) => progress.statusOf(w.id) === Status.NEW)
      .slice(0, limit);
  }

  /** Toàn bộ từ mới (chưa học) của bài: học hết cả bài một lượt rồi mới kiểm tra, không chia nhóm, không tính chỉ tiêu ngày. */
  function lessonChunk(lesson = currentLesson()) {
    if (!lesson) return [];
    return vocab.wordsOf([lesson]).filter((w) => notLearned(w.id));
  }

  /** Từ của bài chưa được chấm lần đầu (dùng khi kiểm tra cả bài). */
  function ungraded(lesson) {
    if (!lesson) return [];
    return vocab.wordsOf([lesson]).filter((w) => ungradedId(w.id));
  }

  /** Đổi kết quả kiểm tra nhanh thành lần chấm FSRS đầu tiên. */
  function firstGrade(result) {
    if (result && result.firstTry) return Grade.GOOD;
    if (result && (result.missesBeforeCorrect || 0) <= 1) return Grade.HARD;
    return Grade.AGAIN;
  }

  /** Các chữ Hán trong từ có trong HANZI_ZH mà chưa có thẻ ôn k:. */
  function newCharsOf(word) {
    const hanzi = window.HANZI_ZH || {};
    const seen = new Set();
    const out = [];
    for (const ch of (word && word.kanji) || '') {
      if (seen.has(ch) || !hanzi[ch]) continue;
      seen.add(ch);
      if (!progress.cardOf(progress.kanjiId(ch))) out.push(ch);
    }
    return out;
  }

  /** Tạo thẻ ôn k: cho các chữ mới trong từ đã học khi zhAutoChars bật; trả về danh sách chữ vừa thêm. */
  function addCharCards(word) {
    if (isJa || !progress.config.zhAutoChars) return [];
    if (!word || progress.statusOf(word.id) === Status.NEW) return [];
    const added = [];
    for (const ch of newCharsOf(word)) {
      const id = progress.kanjiId(ch);
      if (!progress.cardOf(id)) {
        progress.grade(id, Grade.GOOD);
        added.push(ch);
      }
    }
    return added;
  }

  /** Bổ sung thẻ ôn chữ Hán cho các từ đã học trước đó (khi người dùng bật zhAutoChars). */
  function backfillLearnedChars() {
    if (isJa || !progress.config.zhAutoChars) return [];
    const added = [];
    for (const w of vocab.all) {
      if (progress.statusOf(w.id) !== Status.NEW) {
        added.push(...addCharCards(w));
      }
    }
    return added;
  }

  /** Kế hoạch hôm nay cho zh: số từ đến hạn, số từ mới theo chỉ tiêu, và bài đang học. */
  function todayPlan() {
    const due = progress.dueIds().length;
    const lesson = currentLesson();
    const rem = lesson ? lessonProgress(lesson).remaining : 0;
    const newCount = Math.min(rem, progress.newLeftToday());
    return { due, newCount, lesson };
  }

  /** Hai việc hôm nay cho Mục tiêu hôm nay (tiếng Trung): ôn từ + học bài. */
  function todayGoal() {
    const { utils } = Minna.core;
    const log = progress.logOn(utils.todayKey());
    const due = progress.dueIds().length;
    const revDone = log.r || 0;
    const revTotal = revDone + due;
    const revComplete = due === 0;
    const revFrac = revTotal > 0 ? revDone / revTotal : 1;

    const lesson = currentLesson();
    const all = vocab.lessons.filter((l) => !isPending(l));
    const curIdx = lesson ? all.indexOf(lesson) : -1;
    const nextUnfinished = curIdx >= 0
      ? all.slice(curIdx + 1).find((l) => lessonProgress(l).remaining > 0) || all[curIdx + 1] || lesson
      : (all[0] || lesson);
    const curRem = lesson ? lessonProgress(lesson).remaining : 0;
    const nextLesson = curRem > 0 ? lesson : nextUnfinished;

    const hasCards = progress.cardCount ? progress.cardCount() > 0 : progress.schedule().length > 0;
    const lessonComplete = Boolean(
      (progress.lessonDoneToday && progress.lessonDoneToday() > 0) ||
      progress.newLeftToday() === 0 ||
      !lesson
    );
    const perDay = Math.max(1, progress.config.newPerDay || 10);
    const lessonFrac = lessonComplete ? 1 : Math.min(1, (log.n || 0) / perDay);
    const doneTasks = (revComplete ? 1 : 0) + (lessonComplete ? 1 : 0);

    let action = 'lesson';
    if (!hasCards) action = 'first';
    else if (!revComplete && !lessonComplete) action = 'review-then-lesson';
    else if (!revComplete && lessonComplete) action = 'review';
    else if (revComplete && !lessonComplete) action = 'lesson';
    else action = 'next-lesson';

    return {
      review: { due, done: revDone, frac: revFrac, complete: revComplete },
      lesson: { lesson, nextLesson, frac: lessonFrac, complete: lessonComplete },
      doneTasks,
      action,
    };
  }

  /** Tiến độ của một bài tính theo nhóm (chunk). */
  function lessonGroups(lesson) {
    if (!lesson) return { total: 0, done: 0, left: 0 };
    const prog = lessonProgress(lesson);
    if (!prog.total) return { total: 0, done: 0, left: 0 };
    const chunk = Math.max(1, Number(progress.config.zhChunk) || 5);
    const total = Math.ceil(prog.total / chunk);
    const done = prog.remaining === 0 ? total : Math.floor(prog.learned / chunk);
    return { total, done, left: Math.max(0, total - done) };
  }

  /** Tóm tắt một cấp HSK: tổng số bài, số bài đã xong, có phải cấp đang học không. */
  function levelSummary(groupKey) {
    const grp = vocab.groups.find((g) => g.key === groupKey) || vocab.groups[0];
    if (!grp) return { lessons: 0, done: 0, current: false };
    const lessons = grp.lessons.length;
    const done = grp.lessons.filter((l) => lessonProgress(l).remaining === 0).length;
    const cur = currentLesson();
    return { lessons, done, current: Boolean(cur && grp.lessons.includes(cur)) };
  }

  /** Bài kế tiếp không pending sau `lesson`, hoặc null nếu là bài cuối. */
  function nextLessonAfter(lesson) {
    const all = vocab.lessons.filter((l) => !isPending(l));
    const idx = all.indexOf(lesson);
    if (idx < 0 || idx + 1 >= all.length) return null;
    return all[idx + 1];
  }

  /** Xem trước mô tả cho 4 câu hỏi Tuỳ chọn học (không đụng DOM). */
  function optionsPreview(cfg = progress.config) {
    const cur = currentLesson();
    const grp = (cur && vocab.groupOf && vocab.groupOf(cur)) || vocab.groups[0];
    const unfin = grp ? grp.lessons.filter((l) => lessonProgress(l).remaining > 0).length : 0;
    const np = Number(cfg.newPerDay) || 10;
    const perDay = DAY_PACE[np] || (np / 10);
    const days = Math.ceil(unfin / Math.max(0.1, perDay));
    const timeStr = days < 14 ? `${days} ngày` : `${Math.round(days / 7)} tuần`;
    const finishText = `Học xong ${grp ? grp.name : 'HSK'} (${grp ? grp.lessons.length : 0} bài) trong khoảng ${timeStr}. Mỗi ngày còn có thêm phần ôn từ cũ.`;

    const write = cfg.zhWriteStep !== false;
    const n = cur ? vocab.wordsOf([cur]).length : 0;
    const all = n ? `hết ${n} từ của bài` : 'hết từ của bài';
    const flow = write
      ? `Làm quen ${all} → Viết chữ → Kiểm tra cả bài (làm ngay hoặc để sau) → Bài tiếp theo…`
      : `Làm quen ${all} → Kiểm tra cả bài (làm ngay hoặc để sau) → Bài tiếp theo…`;

    const firstWord = (cur && vocab.wordsOf([cur])[0]) || vocab.all[0] || { kanji: '谢谢', reading: 'xièxie', meaning: 'cảm ơn' };
    return {
      finishText,
      flow,
      sample: { mode: cfg.zhQuizMode || 'choice', word: firstWord },
    };
  }

  Minna.core.learnflow = {
    DAY_PACE,
    CHUNKS,
    QUIZ_LEVELS,
    lessonProgress,
    currentLesson,
    advanceIfDone,
    nextChunk,
    lessonChunk,
    ungraded,
    isLearned,
    todayPlan,
    todayGoal,
    lessonGroups,
    levelSummary,
    nextLessonAfter,
    optionsPreview,
    firstGrade,
    newCharsOf,
    addCharCards,
    backfillLearnedChars,
  };
})(window.Minna);
