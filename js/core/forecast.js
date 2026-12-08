/**
 * Lõi tính toán cho 2 khối cuối trang Hôm nay (tiếng Trung):
 * - Lịch ôn tuần này (`weekLoad`)
 * - Chặng đường học các cấp HSK (`roadmap`, `defaultPace`)
 */
(function (Minna) {
  'use strict';

  const { todayKey, addDays, shortDate, dayStart } = Minna.core.utils;
  const { progress, vocab, learnflow } = Minna.core;

  const SECONDS_PER_WORD = 8;
  const LEVELS = { light: 2, heavy: 5 }; // ngưỡng phút: Nhẹ < 2 phút (N < 15), Nặng >= 5 phút (N >= 35)
  const PACES = [5, 10, 15, 20];
  const LESSON_PACES = [1, 2, 3, 5];
  const DEFAULT_LESSONS_PER_WEEK = 3;
  const WEEKDAYS = ['CN', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];

  function levelOf(n, minutes) {
    if (!n) return 'rest';
    if ((n * SECONDS_PER_WORD) / 60 < LEVELS.light) return 'light';
    if (minutes >= LEVELS.heavy) return 'heavy';
    return 'medium';
  }

  function dayLabel(dateKey, idx) {
    if (idx === 0) return 'Hôm nay';
    return WEEKDAYS[new Date(dayStart(dateKey)).getDay()];
  }

  /** Tải ôn tập `days` ngày tới (mặc định 7 ngày). */
  function weekLoad(days = 7) {
    const today = todayKey();
    const overdue = progress.overdueCount ? progress.overdueCount() : 0;
    const out = [];
    for (let i = 0; i < days; i++) {
      const day = addDays(today, i);
      const n = progress.dueCountOn(day, i === 0);
      const minutes = n > 0 ? Math.max(1, Math.ceil((n * SECONDS_PER_WORD) / 60)) : 0;
      out.push({
        day,
        label: dayLabel(day, i),
        date: shortDate(day),
        n,
        overdue: i === 0 ? overdue : 0,
        minutes,
        level: levelOf(n, minutes),
      });
    }
    return out;
  }

  /** Chặng đường học qua từng cấp với tốc độ `pace` từ mới/ngày. */
  function roadmap(pace, now = Date.now()) {
    const p = Math.max(1, Number(pace) || progress.config.newPerDay || 10);
    const curLesson = learnflow && learnflow.currentLesson ? learnflow.currentLesson() : null;
    const curGroup = curLesson && vocab.groupOf ? vocab.groupOf(curLesson) : null;

    const raw = vocab.groups.map((g) => {
      const words = vocab.wordsOf(g.lessons);
      const c = progress.countByStatus(words);
      const total = words.length;
      const learned = total - c.new;
      const remaining = c.new;
      const pct = total ? Math.round((learned / total) * 100) : 0;
      return { key: g.key, name: g.name, total, learned, remaining, pct };
    });

    let curIdx = curGroup ? raw.findIndex((g) => g.key === curGroup.key) : -1;
    if (curIdx >= 0 && raw[curIdx].remaining === 0) {
      const firstUnfinished = raw.findIndex((g) => g.remaining > 0);
      curIdx = firstUnfinished;
    } else if (curIdx < 0) {
      curIdx = raw.findIndex((g) => g.remaining > 0);
    }

    let cumRemaining = 0;
    let passedCurrent = false;
    const nodes = raw.map((g, idx) => {
      let state = 'next';
      if (g.remaining === 0 && g.total > 0) {
        state = 'done';
      } else if (idx === curIdx) {
        state = 'current';
        passedCurrent = true;
      } else if (!passedCurrent && curIdx > idx) {
        state = 'next';
      }

      let finish = null;
      if (state !== 'done') {
        if (state === 'current' || passedCurrent || curIdx < 0) {
          cumRemaining += g.remaining;
          finish = new Date(now + Math.ceil(cumRemaining / p) * 86400000);
        } else {
          finish = new Date(now + Math.ceil(g.remaining / p) * 86400000);
        }
      }
      return {
        key: g.key,
        name: g.name,
        total: g.total,
        learned: g.learned,
        pct: g.pct,
        state,
        finish,
      };
    });

    const current = nodes.find((n) => n.state === 'current') || null;
    const currentRaw = curIdx >= 0 ? raw[curIdx] : null;
    const daysLeft = currentRaw ? Math.ceil(currentRaw.remaining / p) : 0;

    return { current, nodes, daysLeft, pace: p };
  }

  /** Tốc độ thực tế 14 ngày qua và nút mặc định gần nhất trong [5, 10, 15, 20]. */
  function defaultPace() {
    const avg = progress.averageNewPerDay(14);
    const actual = avg ? Math.round(avg * 10) / 10 : null;
    const target = actual !== null ? actual : (progress.config.newPerDay || 10);
    let pick = PACES[0];
    let bestDiff = Infinity;
    for (const p of PACES) {
      const diff = Math.abs(p - target);
      if (diff < bestDiff) {
        bestDiff = diff;
        pick = p;
      }
    }
    return { actual, pick };
  }

  /** Chặng đường học theo bài với tốc độ `perWeek` bài/tuần. */
  function roadmapLessons(perWeek, now = Date.now()) {
    const p = Math.max(1, Number(perWeek) || DEFAULT_LESSONS_PER_WEEK);
    const curLesson = learnflow && learnflow.currentLesson ? learnflow.currentLesson() : null;
    const curGroup = curLesson && vocab.groupOf ? vocab.groupOf(curLesson) : null;

    const raw = vocab.groups.map((g) => {
      const lessons = g.lessons.length;
      const doneLessons = g.lessons.filter((l) => learnflow.lessonProgress(l).remaining === 0).length;
      const remainingLessons = lessons - doneLessons;
      return { key: g.key, name: g.name, lessons, doneLessons, remainingLessons };
    });

    let curIdx = curGroup ? raw.findIndex((g) => g.key === curGroup.key) : -1;
    if (curIdx >= 0 && raw[curIdx].remainingLessons === 0) {
      curIdx = raw.findIndex((g) => g.remainingLessons > 0);
    } else if (curIdx < 0) {
      curIdx = raw.findIndex((g) => g.remainingLessons > 0);
    }

    let cumLessons = 0;
    let passedCurrent = false;
    const nodes = raw.map((g, idx) => {
      let state = 'next';
      if (g.remainingLessons === 0 && g.lessons > 0) {
        state = 'done';
      } else if (idx === curIdx) {
        state = 'current';
        passedCurrent = true;
      }
      let finish = null;
      if (state !== 'done') {
        if (state === 'current' || passedCurrent || curIdx < 0) {
          cumLessons += g.remainingLessons;
          finish = new Date(now + Math.ceil((cumLessons * 7) / p) * 86400000);
        } else {
          finish = new Date(now + Math.ceil((g.remainingLessons * 7) / p) * 86400000);
        }
      }
      return {
        key: g.key,
        name: g.name,
        lessons: g.lessons,
        doneLessons: g.doneLessons,
        state,
        finish,
      };
    });

    const current = nodes.find((n) => n.state === 'current') || null;
    const currentRaw = curIdx >= 0 ? raw[curIdx] : null;
    const weeksLeft = currentRaw ? Math.ceil(currentRaw.remainingLessons / p) : 0;
    return { current, nodes, weeksLeft, perWeek: p };
  }

  /** Tốc độ học xong bài thực tế 4 tuần qua (28 ngày) và nút gần nhất trong [1, 2, 3, 5]. */
  function defaultLessonPace() {
    const today = todayKey();
    let totalDone = 0;
    for (let i = 0; i < 28; i++) {
      totalDone += progress.logOn(addDays(today, -i)).ld || 0;
    }
    if (!totalDone) return { actual: null, pick: DEFAULT_LESSONS_PER_WEEK };
    const actual = Math.round((totalDone / 4) * 10) / 10;
    let pick = LESSON_PACES[0];
    let bestDiff = Infinity;
    for (const p of LESSON_PACES) {
      const diff = Math.abs(p - actual);
      if (diff <= bestDiff) {
        bestDiff = diff;
        pick = p;
      }
    }
    return { actual, pick };
  }

  Minna.core.forecast = {
    SECONDS_PER_WORD,
    LEVELS,
    PACES,
    LESSON_PACES,
    DEFAULT_LESSONS_PER_WEEK,
    weekLoad,
    roadmap,
    defaultPace,
    roadmapLessons,
    defaultLessonPace,
  };
})(window.Minna);
