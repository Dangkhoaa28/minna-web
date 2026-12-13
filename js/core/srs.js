/**
 * Lặp lại ngắt quãng bằng thuật toán FSRS (thư viện ts-fsrs, vendor/ts-fsrs.js).
 *
 * Mỗi thẻ lưu trong tiến độ:
 *   iv: số ngày đến lần ôn sau, due: ngày cần ôn (YYYY-MM-DD), r: số lần ôn, l: số lần quên, t: thời điểm cập nhật,
 *   s: độ bền trí nhớ (ngày), d: độ khó (1–10), st: trạng thái FSRS (0 mới, 1 đang học, 2 ôn tập, 3 học lại),
 *   lr: lần ôn gần nhất (ms), at: giờ cần ôn lại (ms, chỉ khi đang học lại sau khi quên), ls: bước học lại,
 *   dt: thời điểm chính xác tới lúc ôn (ms) = lúc chấm + iv ngày (thẻ cũ không có dt thì tính từ 0 giờ của ngày due).
 * Thẻ cũ (chỉ có iv, ef, r, l, due) được đổi sang FSRS ngay lần ôn kế tiếp, không mất tiến độ.
 */
(function (Minna) {
  'use strict';

  const F = window.FSRS;
  const DAY = 86400000;

  /** Bốn mức chấm điểm của FSRS: Quên (Again), Khó (Hard), Nhớ (Good), Rất dễ (Easy). */
  const Grade = Object.freeze({ AGAIN: 0, HARD: 1, GOOD: 2, EASY: 3 });
  const RATING = [F.Rating.Again, F.Rating.Hard, F.Rating.Good, F.Rating.Easy];
  const GRADES = [Grade.AGAIN, Grade.HARD, Grade.GOOD, Grade.EASY];

  /** Từ có khoảng cách ôn từ ngưỡng này trở lên được tính là "đã thuộc". */
  const KNOWN_INTERVAL = 14;

  /** Quên thì học lại sau 4 giờ; thẻ mới vào thẳng lịch ôn theo ngày. */
  const RELEARN_STEP = '4h';
  const scheduler = F.fsrs(F.generatorParameters({
    request_retention: 0.9,
    maximum_interval: 3650,
    enable_fuzz: false, // tắt để thời gian ghi trên nút khớp đúng lịch được hẹn
    learning_steps: [],
    relearning_steps: [RELEARN_STEP],
  }));

  const pad2 = (n) => String(n).padStart(2, '0');
  const keyOf = (ms) => { const d = new Date(ms); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; };
  const startOf = (key) => { const [y, m, d] = key.split('-').map(Number); return new Date(y, m - 1, d).getTime(); };
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

  function newCard() {
    return { iv: 0, r: 0, l: 0 };
  }

  /** Thẻ đang ở bước học lại theo giờ (sau khi quên)? */
  const isRelearning = (card) => !!(card && card.at && (card.st === F.State.Learning || card.st === F.State.Relearning));

  /** Đổi thẻ của app sang thẻ ts-fsrs. Thẻ cũ (SM-2) được ước lượng: độ bền = khoảng ôn, độ khó theo hệ số dễ. */
  function toFsrs(card, now) {
    if (!card || (card.s == null && !card.iv && !card.r && !card.l)) return F.createEmptyCard(new Date(now));
    if (card.s != null) {
      return {
        due: new Date(card.at || card.dt || startOf(card.due)),
        stability: card.s,
        difficulty: card.d,
        elapsed_days: 0,
        scheduled_days: card.iv || 0,
        learning_steps: card.ls || 0,
        reps: card.r || 0,
        lapses: card.l || 0,
        state: card.st,
        last_review: card.lr ? new Date(card.lr) : undefined,
      };
    }
    const iv = card.iv || 0;
    const due = card.due ? startOf(card.due) : now;
    const last = card.t || due - iv * DAY;
    return {
      due: new Date(due),
      stability: Math.max(iv, 0.5),
      difficulty: clamp(5 + (2.5 - (card.ef ?? 2.5)) * 4, 1, 10),
      elapsed_days: 0,
      scheduled_days: iv,
      learning_steps: 0,
      reps: card.r || 0,
      lapses: card.l || 0,
      state: F.State.Review,
      last_review: new Date(Math.min(last, now)),
    };
  }

  /** Đổi thẻ ts-fsrs về dạng lưu của app. */
  function fromFsrs(fc, now) {
    const at = fc.due.getTime();
    const shortTerm = fc.state === F.State.Learning || fc.state === F.State.Relearning;
    const out = {
      iv: shortTerm ? 0 : fc.scheduled_days,
      r: fc.reps,
      l: fc.lapses,
      due: keyOf(at),
      t: now,
      s: Math.round(fc.stability * 1000) / 1000,
      d: Math.round(fc.difficulty * 1000) / 1000,
      st: fc.state,
      lr: fc.last_review ? fc.last_review.getTime() : now,
    };
    if (shortTerm) { out.at = at; out.ls = fc.learning_steps; }
    return out;
  }

  function next(card, grade, now) {
    return scheduler.next(toFsrs(card, now), new Date(now), RATING[grade]).card;
  }

  /** Số ngày (có thể lẻ, ví dụ 0,17 = 4 giờ) đến lần ôn kế tiếp nếu chấm `grade` cho thẻ `card` (có thể null). */
  function nextInterval(card, grade, now = Date.now()) {
    const fc = next(card, grade, now);
    return fc.state === F.State.Review ? fc.scheduled_days : (fc.due.getTime() - now) / DAY;
  }

  /** Trả về thẻ mới sau khi chấm điểm (không sửa thẻ cũ). */
  function review(card, grade, todayKey, addDays, now = Date.now()) {
    const out = fromFsrs(next(card, grade, now), now);
    // Đếm mọi lần quên (FSRS chỉ đếm khi thẻ đang ở lịch ôn), để mục "từ hay quên" vẫn như trước.
    if (grade === Grade.AGAIN) out.l = ((card && card.l) || 0) + 1;
    // Ngày ôn tính theo lịch ngày của app (không phụ thuộc giờ trong ngày), trừ bước học lại theo giờ.
    if (!out.at && todayKey && addDays) out.due = addDays(todayKey, out.iv);
    // "Ôn lại sau 1 ngày" nghĩa là đủ 24 giờ kể từ lúc chấm, không phải 0 giờ của ngày mai.
    if (!out.at) out.dt = now + out.iv * DAY;
    return out;
  }

  /** Thẻ đã đến hạn ôn chưa: bước học lại so theo giờ, còn lại so theo ngày. */
  function isDue(card, todayKey, now = Date.now()) {
    if (!card) return false;
    if (isRelearning(card)) return card.at <= now;
    if (card.dt) return card.dt <= now;
    return card.due <= todayKey;
  }

  /** Mốc dùng để xếp thẻ theo hạn (ms). */
  function dueTime(card) {
    if (isRelearning(card)) return card.at;
    return card.dt || startOf(card.due);
  }

  /** "4 giờ", "1 ngày", "12 ngày", "2 tháng"... */
  function formatInterval(days) {
    if (days < 1 / 24) return `${Math.max(1, Math.round(days * 1440))} phút`;
    if (days < 1) return `${Math.round(days * 24)} giờ`;
    days = Math.round(days);
    if (days <= 1) return '1 ngày';
    if (days < 30) return `${days} ngày`;
    if (days < 365) return `${Math.round(days / 30)} tháng`;
    return `${Math.round(days / 365)} năm`;
  }

  /**
   * Trạng thái trí nhớ theo FSRS: s = độ bền (ngày), d = độ khó (1–10), r = khả năng còn nhớ lúc này (0–1).
   * Trả về null nếu thẻ chưa học.
   */
  function memory(card, now = Date.now()) {
    if (!card || (card.s == null && !card.iv && !card.r)) return null;
    const fc = toFsrs(card, now);
    const r = fc.last_review ? scheduler.get_retrievability(fc, new Date(now), false) : 1;
    return { s: fc.stability, d: fc.difficulty, r: Math.max(0, Math.min(1, r)) };
  }

  /** Khoảng ôn hiện tại của thẻ, dạng chữ ("12 ngày" hoặc "4 giờ"). */
  function intervalText(card) {
    if (isRelearning(card)) return formatInterval(Math.max(0, card.at - (card.lr || card.at)) / DAY);
    return formatInterval(card.iv || 0);
  }

  Minna.core.srs = {
    Grade, GRADES, memory, KNOWN_INTERVAL, RELEARN_STEP, newCard, nextInterval, review, isDue, dueTime, isRelearning,
    formatInterval, intervalText,
  };
})(window.Minna);
