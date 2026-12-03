/**
 * Tranh minh họa cho Mondai 3 (発話表現), nét đen kiểu tranh đề JLPT:
 * có bối cảnh (nhà, cửa hàng, tàu điện, lớp học...), người có dáng và quần áo, mũi tên ➡ chỉ người sẽ nói.
 *
 * Cảnh viết dạng 'bốicảnh|vật|ngườikia|dángtôi|dángngườikia|loạitôi':
 *   bối cảnh: street, genkan, room, dining, shop, train, classroom, park, night, office, restaurant, cinema, dark
 *   người: boy, girl, teacher, clerk, mother, grandma, grandpa, man, waiter, none
 *   dáng: down, front, wave, phone, point, pray, raise, hold, umbrella, bow
 */
(function (Minna) {
  'use strict';

  const W = 320;
  const H = 200;
  const FLOOR = 186;
  const INK = '#3b2f2f';
  const BG = '#9a8f84';

  /* ---------- người ---------- */

  const HAIR = {
    boy: (x, hy) => `<path d="M${x - 15} ${hy - 1} q-1 -17 15 -17 q16 0 15 17 q-6 -9 -14 -8 q-8 -1 -16 8 z" fill="${INK}"/>`,
    man: (x, hy) => `<path d="M${x - 15} ${hy - 2} q0 -15 15 -15 q15 0 15 15 q-4 -6 -15 -7 q-11 1 -15 7 z" fill="${INK}"/>`,
    girl: (x, hy, f) => `<path d="M${x - 16} ${hy + 6} q-3 -24 16 -24 q19 0 16 24 l-4 0 q0 -10 -4 -14 q-8 6 -20 4 q-3 4 -4 10 z" fill="${INK}"/><path d="M${x - f * 15} ${hy - 4} q${-f * 12} 4 ${-f * 8} 18"/>`,
    mother: (x, hy) => `<path d="M${x - 16} ${hy + 10} q-4 -28 16 -28 q20 0 16 28 l-4 -2 q0 -12 -3 -16 q-9 4 -19 0 q-3 6 -3 16 z" fill="${INK}"/>`,
    clerk: (x, hy, f) => `<path d="M${x - 15} ${hy - 2} q0 -15 15 -15 q15 0 15 15 z" fill="${INK}"/><path d="M${x - 16} ${hy - 6} h32 M${x + f * 16} ${hy - 6} h${f * 8}"/>`,
    grandma: (x, hy, f) => `<path d="M${x - 15} ${hy} q-1 -16 15 -16 q16 0 15 16 q-5 -8 -15 -8 q-10 0 -15 8 z" fill="#fff"/><circle cx="${x - f * 4}" cy="${hy - 19}" r="6" fill="#fff"/><path d="M${x - 6} ${hy - 6} q6 3 12 0"/>`,
    grandpa: (x, hy) => `<path d="M${x - 15} ${hy + 2} q-2 -8 2 -10 M${x + 15} ${hy + 2} q2 -8 -2 -10"/><path d="M${x - 6} ${hy + 10} q6 4 12 0"/>`,
  };
  HAIR.teacher = HAIR.man;
  HAIR.waiter = HAIR.man;

  function face(x, hy, f, kind) {
    const ex = x + f * 5;
    let s = `<circle cx="${ex - 6}" cy="${hy + 1}" r="1.6" fill="${INK}"/><circle cx="${ex + 5}" cy="${hy + 1}" r="1.6" fill="${INK}"/>`;
    s += `<path d="M${ex - 3} ${hy + 9} q3 2 6 0"/>`;
    if (kind === 'teacher') s += `<circle cx="${ex - 6}" cy="${hy + 1}" r="5"/><circle cx="${ex + 5}" cy="${hy + 1}" r="5"/><path d="M${ex - 1} ${hy + 1} h1"/>`;
    return s;
  }

  /** Vị trí khuỷu tay và bàn tay cho một dáng (f: 1 nhìn sang phải, -1 sang trái). */
  function armPose(pose, x, y, f) {
    const P = {
      down: [[x + f * 20, y - 78], [x + f * 22, y - 58]],
      front: [[x + f * 26, y - 84], [x + f * 42, y - 80]],
      hold: [[x + f * 24, y - 78], [x + f * 36, y - 74]],
      wave: [[x + f * 30, y - 100], [x + f * 30, y - 128]],
      raise: [[x + f * 20, y - 116], [x + f * 18, y - 142]],
      phone: [[x + f * 26, y - 96], [x + f * 12, y - 116]],
      point: [[x + f * 28, y - 100], [x + f * 44, y - 112]],
      pray: [[x + f * 18, y - 80], [x + f * 7, y - 92]],
      umbrella: [[x + f * 24, y - 86], [x + f * 20, y - 100]],
      bow: [[x + f * 18, y - 74], [x + f * 18, y - 54]],
    };
    return P[pose] || P.down;
  }

  const arm = (s, e, h) => `<path d="M${s[0]} ${s[1]} Q${e[0]} ${e[1]} ${h[0]} ${h[1]}" stroke-width="7" stroke="${INK}"/><path d="M${s[0]} ${s[1]} Q${e[0]} ${e[1]} ${h[0]} ${h[1]}" stroke-width="3.2" stroke="#fff"/><circle cx="${h[0]}" cy="${h[1]}" r="3.6" fill="#fff"/>`;

  function person(x, kind, f, pose) {
    const y = FLOOR;
    const bent = kind === 'grandma' || kind === 'grandpa';
    const bow = pose === 'bow';
    const drop = bent ? 8 : 0;
    const tilt = bent ? 6 * f : bow ? 6 * f : 0;
    const hy = y - 128 + drop + (bow ? 6 : 0);
    const hx = x + tilt * 1.4;
    const female = kind === 'girl' || kind === 'mother' || kind === 'grandma';
    const sh = y - 102 + drop;
    let body = '';
    body += `<path d="M${hx - 16} ${sh} q-3 22 -2 44 h32 q1 -22 -2 -44 q-14 -6 -28 0 z" fill="#fff"/>`;
    if (kind === 'teacher' || kind === 'man') body += `<path d="M${hx - 5} ${sh - 2} l5 10 l5 -10 M${hx} ${sh + 8} l-3 10 l3 8 l3 -8 z"/>`;
    if (kind === 'clerk' || kind === 'mother' || kind === 'waiter') body += `<path d="M${hx - 12} ${sh + 16} h24 v34 h-24 z" fill="#fff"/><path d="M${hx - 12} ${sh + 16} q12 -6 24 0"/>`;
    if (kind === 'waiter') body += `<path d="M${hx - 6} ${sh + 2} l6 4 l6 -4 v6 l-6 -2 l-6 2 z"/>`;
    const hip = sh + 44;
    if (female) {
      body += `<path d="M${hx - 15} ${hip} l-5 26 h40 l-5 -26 z" fill="#fff"/>`;
      body += `<path d="M${hx - 8} ${hip + 26} L${x - 9} ${y - 3} M${hx + 8} ${hip + 26} L${x + 9} ${y - 3}"/>`;
    } else {
      body += `<path d="M${hx - 14} ${hip} L${x - 13} ${y - 4} h10 L${hx} ${hip + 10} L${x + 3} ${y - 4} h10 L${hx + 14} ${hip} z" fill="#fff"/>`;
    }
    body += `<path d="M${x - 15} ${y} q0 -6 7 -6 h5 v6 z M${x + 3} ${y} v-6 h5 q7 0 7 6 z" fill="${INK}"/>`;
    const yy = y + drop;
    const [e1, h1] = armPose(pose, hx, yy, f);
    const both = pose === 'pray' || pose === 'hold' || pose === 'bow';
    const [e2, h2] = both ? armPose(pose, hx - f * 6, yy, f) : armPose('down', hx, yy, -f);
    body += arm([hx - f * 14, sh + 3], e2, h2);
    body += arm([hx + f * 14, sh + 3], e1, h1);
    if (bent) body += `<path d="M${h2[0]} ${h2[1]} L${h2[0] - f * 2} ${y}" stroke-width="3"/>`;
    const head = `<path d="M${hx} ${sh} v-6"/><circle cx="${hx}" cy="${hy}" r="15" fill="#fff"/>${face(hx, hy, f, kind)}${(HAIR[kind] || HAIR.man)(hx, hy, f)}`;
    return { svg: `<g>${body}${head}</g>`, hand: h1, head: [hx, hy] };
  }

  /** Mũi tên tô đặc chỉ xuống người nói. */
  function arrow(x, y) {
    return `<path d="M${x - 7} ${y - 30} h14 v14 h9 l-16 17 l-16 -17 h9 z" fill="${INK}" stroke="none"/>`;
  }

  /* ---------- bối cảnh (nét xám, vẽ trước) ---------- */

  const g = (inner) => `<g stroke="${BG}" stroke-width="1.8">${inner}</g>`;
  const SETTINGS = {
    street: () => g(`<path d="M0 ${FLOOR} H${W}"/><path d="M110 ${FLOOR} v-120 h90 v120 M122 80 h18 v16 h-18 z M150 80 h18 v16 h-18 z M178 80 h12 v16 h-12 z M122 110 h18 v16 h-18 z M150 110 h18 v16 h-18 z"/>`),
    genkan: () => g(`<path d="M0 ${FLOOR} H${W} M0 ${FLOOR - 10} H${W}"/><path d="M262 ${FLOOR - 10} v-150 h52 v150 M270 ${FLOOR - 10} v-140 h36 v140 M298 110 h4"/>`),
    room: () => g(`<path d="M0 ${FLOOR} H${W}"/><path d="M0 40 H${W}"/>`),
    dining: () => g(`<path d="M0 ${FLOOR} H${W}"/>`),
    shop: () => g(`<path d="M0 ${FLOOR} H${W}"/><path d="M196 20 v100 M196 40 h120 M196 70 h120 M196 100 h120"/><path d="M206 40 v-10 h12 v10 M226 40 v-14 h10 v14 M246 70 v-12 h14 v12 M268 70 v-10 h10 v10 M290 40 v-12 h14 v12"/>`),
    train: () => g(`<path d="M0 ${FLOOR} H${W}"/><path d="M0 26 H${W}"/><path d="M20 50 h80 v50 h-80 z M120 50 h80 v50 h-80 z M220 50 h80 v50 h-80 z"/><path d="M60 26 v12 M160 26 v12 M260 26 v12"/><circle cx="60" cy="43" r="5"/><circle cx="160" cy="43" r="5"/><circle cx="260" cy="43" r="5"/>`),
    classroom: () => g(`<path d="M0 ${FLOOR} H${W}"/><path d="M110 30 h110 v60 h-110 z M108 92 h114"/>`),
    park: () => g(`<path d="M0 ${FLOOR} H${W}"/><path d="M160 ${FLOOR} v-60 M150 ${FLOOR} q10 -6 20 0"/><path d="M160 126 q-36 4 -30 -26 q-10 -30 20 -36 q14 -20 32 0 q26 6 16 36 q4 28 -38 26 z"/>`),
    night: () => g(`<path d="M0 ${FLOOR} H${W}"/><path d="M130 30 h70 v56 h-70 z M165 30 v56 M130 58 h70"/>`) + `<path d="M182 38 a9 9 0 1 0 8 14 a7 7 0 1 1 -8 -14 z" fill="${INK}" stroke="none"/>`,
    office: () => g(`<path d="M0 ${FLOOR} H${W}"/><path d="M290 ${FLOOR} v-156 h-44 v156"/>`),
    restaurant: () => g(`<path d="M0 ${FLOOR} H${W}"/><path d="M40 30 q20 -10 40 0 M60 25 v-25 M160 30 q20 -10 40 0 M180 25 v-25"/>`),
    cinema: () => g(`<path d="M0 ${FLOOR} H${W}"/><path d="M126 20 h70 v94 h-70 z M136 34 h50 v50 h-50 z M140 92 h42 M140 102 h30"/>`) + `<path d="M150 74 l11 -26 l11 26 z" fill="${BG}" stroke="none"/>`,
    dark: () => g(`<path d="M0 ${FLOOR} H${W}"/>`) + `<g stroke="${BG}" stroke-width="1" opacity=".55">${Array.from({ length: 30 }, (_, i) => `<path d="M${i * 14 - 80} ${FLOOR} l70 -170"/>`).join('')}</g>`,
  };

  /* ---------- đồ vật (nét đậm) ---------- */

  const TABLE = '<path d="M112 128 h96 M118 128 v58 M202 128 v58" stroke-width="3"/>';
  const PROPS = {
    sun: () => `<circle cx="160" cy="30" r="11"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
      const r = (a * Math.PI) / 180;
      return `<path d="M${160 + Math.cos(r) * 16} ${30 + Math.sin(r) * 16} L${160 + Math.cos(r) * 23} ${30 + Math.sin(r) * 23}"/>`;
    }).join('')}`,
    bag: (h) => `<path d="M${h[0] - 2} ${h[1] + 2} h20 v15 h-20 z M${h[0] + 3} ${h[1] + 2} v-4 h10 v4" fill="#fff"/>`,
    schoolbag: (h) => `<path d="M${h[0] - 4} ${h[1]} h16 v20 h-16 z M${h[0] - 4} ${h[1] + 8} h16" fill="#fff"/>`,
    bowls: () => `${TABLE}<path d="M128 120 q10 12 20 0 z M172 120 q10 12 20 0 z" fill="#fff"/><path d="M134 114 q3 -5 0 -10 M140 114 q3 -5 0 -10 M180 114 q3 -5 0 -10 M186 114 q3 -5 0 -10" stroke-width="1.6"/><path d="M152 125 l16 -6 M152 127 l16 -4"/>`,
    emptybowls: () => `${TABLE}<path d="M128 120 q10 12 20 0 z M172 120 q10 12 20 0 z" fill="#fff"/><path d="M152 125 l16 -6 M152 127 l16 -4"/>`,
    gift: (h) => `<path d="M${h[0] - 20} ${h[1] - 8} h22 v20 h-22 z M${h[0] - 9} ${h[1] - 8} v20 M${h[0] - 20} ${h[1]} h22" fill="#fff"/><path d="M${h[0] - 9} ${h[1] - 8} q-8 -10 -10 -2 q2 4 10 2 q8 -10 10 -2 q-2 4 -10 2"/>`,
    ouch: () => `<text x="150" y="150" font-size="26" fill="${INK}" stroke="none">!</text><path d="M134 178 l8 -6 M150 170 v-8 M164 176 l8 -6" stroke-width="2"/>`,
    apples: () => `<path d="M186 122 h134 v64 M186 122 v64" stroke-width="3" fill="#fff"/>${[200, 220, 240].map((x) => `<circle cx="${x}" cy="112" r="9" fill="#fff"/><path d="M${x} 103 v-5"/>`).join('')}<path d="M258 122 v-16 h26 v16" fill="#fff"/><text x="271" y="118" font-size="9" text-anchor="middle" fill="${INK}" stroke="none">100円</text>`,
    book: (h) => `<path d="M${h[0] - 10} ${h[1] - 12} q-10 -4 -20 0 v18 q10 -4 20 0 q10 -4 20 0 v-18 q-10 -4 -20 0 z M${h[0] - 10} ${h[1] - 12} v18" fill="#fff"/>`,
    window: () => `<path d="M136 44 h60 v60 h-60 z M166 44 v60 M136 74 h60" stroke-width="2.4" fill="#fff"/><path d="M116 72 q4 -6 0 -12 q-4 -6 0 -12 M124 76 q4 -6 0 -12 q-4 -6 0 -12" stroke-width="2"/>`,
    rain: () => Array.from({ length: 22 }, (_, i) => `<path d="M${10 + i * 14} ${10 + (i % 3) * 14} l-5 12" stroke-width="1.6"/>`).join(''),
    umbrella: (h) => `<path d="M${h[0] - 28} ${h[1] - 34} q28 -28 56 0 q-7 -5 -14 0 q-7 -5 -14 0 q-7 -5 -14 0 q-7 -5 -14 0 z" fill="#fff"/><path d="M${h[0]} ${h[1] - 38} V${h[1] + 6}"/>`,
    blackboard: () => `<text x="165" y="66" font-size="16" text-anchor="middle" fill="${BG}" stroke="none">ぶんぽう</text><text x="132" y="122" font-size="30" fill="${INK}" stroke="none">?</text>`,
    card: (h) => `<path d="M${h[0] - 2} ${h[1] - 8} h20 v13 h-20 z M${h[0] + 2} ${h[1] - 3} h12" fill="#fff"/>`,
    phone: (h) => `<path d="M${h[0] - 4} ${h[1] - 10} h8 v18 h-8 z" fill="${INK}"/>`,
    sickbubble: (h) => `${PROPS.phone(h)}<path d="M150 56 q0 -32 64 -32 q64 0 64 32 q0 30 -64 30 q-14 0 -26 -4 l-26 12 l12 -18 q-24 -8 -24 -20 z" fill="#fff"/><path d="M180 70 h70 M180 70 v-8 M250 70 v-8" stroke-width="2"/><circle cx="190" cy="54" r="7" fill="#fff" stroke-width="2"/><path d="M198 58 h44 l6 10" stroke-width="2"/><path d="M228 32 v14 a3 3 0 1 0 4 0 v-14 z" stroke-width="1.6"/>`,
    cake: () => `${TABLE}<path d="M136 128 v-20 h48 v20 z" fill="#fff"/><path d="M136 116 q8 5 16 0 q8 5 16 0 q8 5 16 0"/><path d="M148 108 v-10 M160 108 v-10 M172 108 v-10"/><path d="M148 95 q-2 -3 0 -6 q2 3 0 6 M160 95 q-2 -3 0 -6 q2 3 0 6 M172 95 q-2 -3 0 -6 q2 3 0 6" fill="${INK}"/>`,
    signpost: () => `<path d="M160 ${FLOOR} v-110" stroke-width="3"/><path d="M126 64 h58 l10 10 l-10 10 h-58 z" fill="#fff"/><text x="156" y="79" font-size="12" text-anchor="middle" fill="${INK}" stroke="none">えき</text><text x="186" y="132" font-size="28" fill="${INK}" stroke="none">?</text>`,
    tea: (h) => `<path d="M${h[0] - 6} ${h[1] - 3} h24" stroke-width="2.6"/><path d="M${h[0]} ${h[1] - 4} q0 -13 6 -13 q6 0 6 13 z" fill="#fff"/><path d="M${h[0] + 3} ${h[1] - 22} q2 -4 0 -8 M${h[0] + 9} ${h[1] - 22} q2 -4 0 -8" stroke-width="1.6"/>`,
    desk: () => `<path d="M200 128 h116 M210 128 v58 M306 128 v58" stroke-width="3"/><path d="M226 120 h30 v8 h-30 z" fill="#fff"/>`,
    box: (h) => `<path d="M${h[0] - 26} ${h[1] - 26} h32 v30 h-32 z" fill="#fff"/><path d="M${h[0] - 26} ${h[1] - 26} l8 -8 h32 l-8 8 M${h[0] + 6} ${h[1] + 4} l8 -8 v-30"/><path d="M${h[0] - 36} ${h[1] - 46} l4 6 M${h[0] - 26} ${h[1] - 50} l2 7" stroke-width="2"/>`,
    camera: (h) => `<path d="M${h[0] - 2} ${h[1] - 10} h22 v15 h-22 z M${h[0] + 4} ${h[1] - 10} l2 -4 h8 l2 4" fill="#fff"/><circle cx="${h[0] + 9}" cy="${h[1] - 2}" r="5"/>`,
    glass: () => `${TABLE}<path d="M156 128 l-3 -22 h14 l-3 22 z" fill="#fff"/><path d="M126 120 q8 10 16 0 z" fill="#fff"/>`,
    clock: () => `<circle cx="160" cy="46" r="18" fill="#fff"/><path d="M160 46 v-12 M160 46 l10 4"/><path d="M160 30 v2 M160 60 v2 M144 46 h2 M174 46 h2" stroke-width="1.6"/><path d="M100 62 q-4 6 0 10 M108 58 q-4 6 0 10" stroke-width="1.6"/>`,
    shirts: () => `<path d="M126 48 h76" stroke-width="3"/>${[138, 164, 190].map((x, i) => `<path d="M${x} 48 v6"/><path d="M${x - 8} 56 l-8 4 l3 8 l5 -2 v24 h16 v-24 l5 2 l3 -8 l-8 -4 q-8 5 -16 0 z" fill="${i === 1 ? '#e6e0d8' : '#fff'}"/>`).join('')}`,
    eraser: () => `<path d="M110 134 h100 M118 134 v52 M202 134 v52" stroke-width="3"/><path d="M130 126 h56 v4 h-56 z" fill="#fff"/><path d="M188 126 h12 v-6 h-12 z" fill="#fff"/><text x="146" y="114" font-size="24" fill="${INK}" stroke="none">?</text>`,
    seat: () => `<path d="M112 140 h72 v-38 h-72 z M112 140 v46 M184 140 v46" stroke-width="3" fill="#fff"/>`,
    counter: () => `<path d="M0 118 h130 v68 M0 118 h130" stroke-width="3" fill="#fff"/><path d="M20 118 v-12 h16 v12 M90 118 v-14 h22 v14" fill="#fff"/>`,
    newshoes: () => `<path d="M236 168 l-6 -6 M244 164 v-8 M254 168 l6 -6 M224 180 h-8 M264 180 h8" stroke-width="2"/>`,
    lamp: () => `<path d="M160 0 v22" stroke-width="2"/><path d="M150 22 h20 l-2 6 q12 8 12 20 a20 20 0 0 1 -40 0 q0 -12 12 -20 z" fill="#fff"/>`,
  };

  // Đồ để trên bàn/quầy: vẽ trước người. Đồ cầm tay: gắn vào bàn tay.
  const BEHIND = new Set(['seat', 'bowls', 'emptybowls', 'cake', 'glass', 'eraser']);
  const FRONT = new Set(['apples', 'desk', 'counter']);
  const HELD_BY_ME = new Set(['bag', 'schoolbag', 'umbrella', 'card', 'phone', 'tea', 'camera', 'sickbubble']);
  const HELD_BY_OTHER = new Set(['gift', 'book', 'box']);

  /** SVG cho cảnh. */
  function sceneSvg(spec) {
    const [setting = 'room', prop = '', other = 'none', mePose = 'down', otherPose = 'down', meKind = 'boy'] = String(spec || '').split('|');
    const parts = [(SETTINGS[setting] || SETTINGS.room)()];
    const meX = meKind === 'clerk' ? 70 : 78;
    const me = person(meX, meKind, 1, mePose);
    const you = other && other !== 'none' ? person(244, other, -1, otherPose) : null;
    const draw = PROPS[prop];
    if (draw && BEHIND.has(prop)) parts.push(draw());
    parts.push(me.svg, you ? you.svg : '');
    if (draw && !BEHIND.has(prop)) {
      if (FRONT.has(prop)) parts.push(draw());
      else if (HELD_BY_ME.has(prop)) parts.push(draw(me.hand));
      else if (HELD_BY_OTHER.has(prop)) parts.push(draw((you || me).hand));
      else parts.push(draw());
    }
    parts.push(arrow(me.head[0], me.head[1] - 26));
    return `<svg viewBox="0 0 ${W} ${H}" class="lscene-svg" role="img" aria-label="Tranh tình huống">
      <g fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${parts.join('')}</g>
    </svg>`;
  }

  Minna.ui.listenScenes = { sceneSvg, PROPS, SETTINGS };
})(window.Minna);
