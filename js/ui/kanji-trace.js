/** Ô luyện viết kanji tiếng Nhật theo nét mẫu KanjiVG (không chấm tự động). */
(function (Minna) {
  'use strict';

  function pathsOf(ch) {
    const k = window.KANJI && window.KANJI[ch];
    return (k && Array.isArray(k.p)) ? k.p : [];
  }

  function hasData(ch) {
    return pathsOf(ch).length > 0;
  }

  function mount(el, ch, opts = {}) {
    const paths = pathsOf(ch);
    const total = paths.length;
    if (!el || !total) return { play: () => {}, reset: () => {} };

    const size = 210;
    el.innerHTML = `<div class="kt-box" style="position:relative;width:${size}px;height:${size}px">
      <svg viewBox="0 0 109 109" width="${size}" height="${size}" class="kt-bg" aria-hidden="true">
        ${paths.map((d) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity="0.16"/>`).join('')}
      </svg>
      <svg viewBox="0 0 109 109" width="${size}" height="${size}" class="kt-anim" aria-hidden="true" style="position:absolute;inset:0;pointer-events:none"></svg>
      <canvas width="${size}" height="${size}" style="position:absolute;inset:0;touch-action:none;cursor:crosshair"></canvas>
    </div>`;

    const canvas = el.querySelector('canvas');
    const animSvg = el.querySelector('.kt-anim');
    const ctx = canvas.getContext('2d');
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 7;

    let drawing = false;
    let moved = false;
    let strokes = 0;
    let doneCalled = false;
    let animTimer = null;

    function pos(e) {
      const r = canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - r.left) / r.width) * size,
        y: ((e.clientY - r.top) / r.height) * size,
      };
    }

    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      drawing = true;
      moved = false;
      const p = pos(e);
      ctx.strokeStyle = getComputedStyle(el).color || '#1f2937';
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!drawing) return;
      moved = true;
      const p = pos(e);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    });

    const endStroke = () => {
      if (!drawing) return;
      drawing = false;
      if (!moved) return;
      strokes += 1;
      if (opts.onStroke) opts.onStroke(strokes, total);
      if (!doneCalled && strokes >= total) {
        doneCalled = true;
        if (opts.onDone) opts.onDone(strokes, total);
      }
    };
    canvas.addEventListener('pointerup', endStroke);
    canvas.addEventListener('pointercancel', endStroke);

    function reset() {
      clearTimeout(animTimer);
      animSvg.innerHTML = '';
      ctx.clearRect(0, 0, size, size);
      strokes = 0;
      doneCalled = false;
      if (opts.onStroke) opts.onStroke(0, total);
    }

    function play() {
      clearTimeout(animTimer);
      animSvg.innerHTML = '';
      let idx = 0;
      function nextStroke() {
        if (idx >= paths.length) return;
        const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        p.setAttribute('d', paths[idx]);
        p.setAttribute('fill', 'none');
        p.setAttribute('stroke', 'var(--color-primary, #2563eb)');
        p.setAttribute('stroke-width', '5');
        p.setAttribute('stroke-linecap', 'round');
        p.setAttribute('stroke-linejoin', 'round');
        animSvg.appendChild(p);
        const len = p.getTotalLength ? p.getTotalLength() : 120;
        p.style.strokeDasharray = `${len}`;
        p.style.strokeDashoffset = `${len}`;
        p.style.transition = 'stroke-dashoffset 0.45s ease';
        requestAnimationFrame(() => { p.style.strokeDashoffset = '0'; });
        idx += 1;
        animTimer = setTimeout(nextStroke, 520);
      }
      nextStroke();
    }

    return { play, reset };
  }

  Minna.ui.kanjiTrace = { hasData, mount };
})(window.Minna);
