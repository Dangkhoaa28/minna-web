/** Trang Từ vựng theo chủ đề (chỉ tiếng Nhật): lưới 21 chủ đề, bảng từ có hình và 4 trò chơi luyện tập. */
(function (Minna) {
  'use strict';

  const { byId, escapeHtml, shuffle, todayKey } = Minna.core.utils;
  const { progress, topics, Grade } = Minna.core;
  const { topicPic, speak, emptyState } = Minna.ui.components;

  const GROUPS = [
    { key: 'all', label: 'Tất cả' },
    { key: 'life', label: 'Đời sống' },
    { key: 'work', label: 'Công việc' },
    { key: 'nature', label: 'Thiên nhiên' },
  ];
  const GROUP_LABEL = { life: 'Đời sống', work: 'Công việc', nature: 'Thiên nhiên' };

  const state = {
    group: 'all',
    topicKey: null,
    revealed: new Set(),
    lastTappedId: null,
    mode: null, // null | 'cards' | 'pick' | 'listen' | 'match' | 'guided'
    game: null,
  };

  function getDueIds(topic) {
    const today = todayKey();
    return topic.words
      .filter((w) => {
        const c = progress.cardOf(w.id);
        return c && c.due <= today;
      })
      .map((w) => w.id);
  }

  function getUnlearned(topic) {
    return topic.words.filter((w) => !progress.cardOf(w.id));
  }

  /** Ghi nhận luyện tập tự do: không tạo thẻ mới; thẻ đến hạn thì chấm SRS; ghi sai/đúng vào Từ khó. */
  function recordFreeAnswer(w, ok) {
    const c = progress.cardOf(w.id);
    const today = todayKey();
    if (c && c.due <= today) {
      progress.grade(w.id, ok ? Grade.GOOD : Grade.AGAIN);
    } else if (progress.recordQuizAnswer) {
      progress.recordQuizAnswer(w.id, ok, { add: false });
    }
    if (ok) {
      if (progress.recordCorrect) progress.recordCorrect(w.id);
    } else if (progress.recordMistake) {
      progress.recordMistake(w.id, 'topic');
    }
  }

  function renderGrid(root) {
    const all = topics ? topics.list() : [];
    const items = state.group === 'all' ? all : all.filter((t) => t.group === state.group);

    const tabs = GROUPS.map((g) => {
      const active = g.key === state.group ? 'tab-active' : '';
      return `<button role="tab" class="tab ${active}" data-group="${escapeHtml(g.key)}">${escapeHtml(g.label)}</button>`;
    }).join('');

    const cards = items.map((t) => {
      const p = topics.progress(t.key);
      const pct = p.total ? Math.round((p.learned / p.total) * 100) : 0;
      const dueBadge = p.due > 0
        ? `<span class="badge badge-warning badge-xs font-semibold">${p.due} đến hạn</span>`
        : '';
      return `<button type="button" class="tp-card" style="background:${escapeHtml(t.bg)}" data-topic="${escapeHtml(t.key)}">`
        + `<div class="flex items-start justify-between gap-2 w-full">`
        + `<div><div class="font-bold text-base leading-snug">${escapeHtml(t.name)}</div>`
        + `<div class="text-xs opacity-75 mt-0.5">${escapeHtml(GROUP_LABEL[t.group] || t.group)}</div></div>`
        + dueBadge
        + `</div>`
        + `<div class="mt-3 w-full">`
        + `<div class="flex items-center justify-between text-xs font-medium opacity-80"><span>${p.learned} / ${p.total} từ</span><span>${pct}%</span></div>`
        + `<div class="tp-card-bar"><span style="width:${pct}%"></span></div>`
        + `</div>`
        + `<span class="tp-card-icon" aria-hidden="true">${escapeHtml(t.icon)}</span>`
        + `</button>`;
    }).join('');

    root.innerHTML = `
      <div class="flex flex-wrap items-end justify-between gap-3 mb-4">
        <div>
          <h1 class="text-2xl font-bold">Từ vựng theo chủ đề</h1>
          <p class="opacity-70 text-sm">21 chủ đề thực tế với hình minh hoạ và 4 trò chơi luyện nhớ nhanh.</p>
        </div>
        <div role="tablist" class="tabs tabs-box w-fit" id="tp-groups">${tabs}</div>
      </div>
      <div class="tp-grid">${cards || emptyState('Không có chủ đề nào.')}</div>
    `;

    root.querySelectorAll('[data-group]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.group = btn.dataset.group;
        render();
      });
    });
    root.querySelectorAll('[data-topic]').forEach((btn) => {
      btn.addEventListener('click', () => {
        Minna.router.go('topics', btn.dataset.topic);
      });
    });
  }

  function renderDetail(root, topic) {
    const p = topics.progress(topic.key);
    const dueIds = getDueIds(topic);
    const unlearned = getUnlearned(topic);
    const nextBatchCount = Math.min(5, unlearned.length);

    const primaryBtns = [];
    if (dueIds.length > 0) {
      primaryBtns.push(`<button type="button" class="btn btn-primary btn-sm sm:btn-md" id="tp-due-btn">Ôn ${dueIds.length} từ đến hạn</button>`);
    }
    if (nextBatchCount > 0) {
      const cls = dueIds.length === 0 ? 'btn-primary' : 'btn-outline btn-primary';
      primaryBtns.push(`<button type="button" class="btn ${cls} btn-sm sm:btn-md" id="tp-learn-btn">Học ${nextBatchCount} từ mới</button>`);
    }

    const cells = topic.words.map((w) => {
      const learned = !!progress.cardOf(w.id);
      const showMean = state.revealed.has(w.id);
      const jpMain = w.kanji || w.reading;
      const jpSub = w.kanji ? `<div class="text-xs opacity-70 jp">${escapeHtml(w.reading)}</div>` : '';
      return `<button type="button" class="tp-word-cell ${learned ? 'is-learned' : ''}" data-wid="${escapeHtml(w.id)}">`
        + (learned ? `<span class="tp-word-done" title="Đã học">✓</span>` : '')
        + topicPic(w, { size: 68, bg: topic.bg })
        + `<div class="font-bold text-base jp leading-tight mt-1">${escapeHtml(jpMain)}</div>`
        + jpSub
        + `<div class="text-xs text-primary font-medium mt-0.5 ${showMean ? '' : 'hidden'}">${escapeHtml(w.meaning)}</div>`
        + `</button>`;
    }).join('');

    root.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div class="flex items-center gap-2">
          <button type="button" class="btn btn-ghost btn-sm" id="tp-back">← Chủ đề</button>
          <span class="text-2xl" aria-hidden="true">${escapeHtml(topic.icon)}</span>
          <div>
            <h1 class="text-xl sm:text-2xl font-bold leading-tight">${escapeHtml(topic.name)}</h1>
            <div class="text-xs opacity-70">${p.learned} / ${p.total} từ đã học${p.due > 0 ? ` · ${p.due} đến hạn` : ''}</div>
          </div>
        </div>
        <div class="flex flex-wrap gap-2">${primaryBtns.join('')}</div>
      </div>

      <div class="card bg-base-100 shadow-sm mb-4">
        <div class="card-body p-3 sm:p-4">
          <div class="text-xs font-semibold uppercase tracking-wide opacity-60 mb-2">Luyện tập tự do (không tạo thẻ mới)</div>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button type="button" class="btn btn-outline btn-sm" data-game="cards">🎴 Lật thẻ</button>
            <button type="button" class="btn btn-outline btn-sm" data-game="pick">🖼 Nhìn hình chọn từ</button>
            <button type="button" class="btn btn-outline btn-sm" data-game="listen">🔊 Nghe chọn hình</button>
            <button type="button" class="btn btn-outline btn-sm" data-game="match">🔗 Ghép cặp</button>
          </div>
        </div>
      </div>

      <div class="flex items-center justify-between mb-2">
        <span class="text-xs opacity-65">Chạm vào từ để nghe phát âm · Chạm lần 2 để bật/tắt nghĩa tiếng Việt</span>
      </div>
      <div class="tp-words-grid">${cells}</div>
    `;

    root.querySelector('#tp-back').addEventListener('click', () => {
      Minna.router.go('topics');
    });
    const dueBtn = root.querySelector('#tp-due-btn');
    if (dueBtn) {
      dueBtn.addEventListener('click', () => {
        if (Minna.views.session && Minna.views.session.start) {
          Minna.views.session.start('review', dueIds);
        } else {
          startFreeGame(topic, 'cards', dueIds.map((id) => Minna.core.vocab.byId[id]).filter(Boolean));
        }
      });
    }
    const learnBtn = root.querySelector('#tp-learn-btn');
    if (learnBtn) {
      learnBtn.addEventListener('click', () => startGuided(topic, unlearned.slice(0, 5)));
    }
    root.querySelectorAll('[data-game]').forEach((btn) => {
      btn.addEventListener('click', () => startFreeGame(topic, btn.dataset.game, topic.words));
    });
    root.querySelectorAll('[data-wid]').forEach((cell) => {
      cell.addEventListener('click', () => {
        const wid = cell.dataset.wid;
        const w = topic.words.find((item) => item.id === wid);
        if (!w) return;
        speak(w);
        if (state.lastTappedId === wid) {
          if (state.revealed.has(wid)) state.revealed.delete(wid);
          else state.revealed.add(wid);
        } else {
          state.revealed.add(wid);
          state.lastTappedId = wid;
        }
        render();
      });
    });
  }

  function startFreeGame(topic, mode, pool) {
    const words = shuffle(pool && pool.length ? pool : topic.words);
    state.mode = mode;
    state.game = {
      topic,
      mode,
      words,
      idx: 0,
      flipped: false,
      answered: null, // { chosenId, ok }
      wrong: [],
      rightCount: 0,
      done: false,
      match: null,
    };
    if (mode === 'match') initMatchRound();
    render();
  }

  function initMatchRound() {
    const g = state.game;
    const chunk = g.words.slice(g.idx, g.idx + 5);
    g.match = {
      chunk,
      left: shuffle(chunk),
      right: shuffle(chunk),
      matched: new Set(),
      selLeft: null,
      selRight: null,
      shakeIds: new Set(),
    };
  }

  function startGuided(topic, batch) {
    if (!batch.length) return;
    state.mode = 'guided';
    state.game = {
      topic,
      batch,
      step: 'intro', // 'intro' | 'cards' | 'pick' | 'listen' | 'done'
      queue: [...batch],
      idx: 0,
      flipped: false,
      answered: null,
    };
    render();
  }

  function exitGame() {
    state.mode = null;
    state.game = null;
    render();
  }

  function renderGameHeader(title, countText) {
    return `<div class="flex items-center justify-between gap-2 mb-4">`
      + `<button type="button" class="btn btn-ghost btn-sm" id="tp-exit">← Về chủ đề</button>`
      + `<div class="font-semibold text-sm sm:text-base">${escapeHtml(title)}</div>`
      + `<span class="badge badge-outline">${escapeHtml(countText)}</span>`
      + `</div>`;
  }

  function renderResult(root, topic, total, rightCount, wrongList, mode) {
    const uniqueWrong = [];
    const seen = new Set();
    for (const w of wrongList) {
      if (!seen.has(w.id)) {
        seen.add(w.id);
        uniqueWrong.push(w);
      }
    }
    const wrongHtml = uniqueWrong.length
      ? `<div class="mt-4 text-left"><div class="text-xs font-semibold uppercase opacity-60 mb-2">Từ cần xem lại (${uniqueWrong.length})</div>`
        + `<div class="flex flex-wrap gap-2">${uniqueWrong.map((w) => `<span class="badge badge-error badge-outline gap-1 jp">${escapeHtml(w.kanji || w.reading)} · ${escapeHtml(w.meaning)}</span>`).join('')}</div></div>`
      : `<div class="mt-3 text-success font-medium">Xuất sắc! Bạn không sai từ nào.</div>`;

    root.innerHTML = `<div class="max-w-lg mx-auto card bg-base-100 shadow-md"><div class="card-body text-center">`
      + `<div class="text-3xl mb-1">${escapeHtml(topic.icon)}</div>`
      + `<h2 class="text-xl font-bold">Hoàn thành!</h2>`
      + `<div class="text-2xl font-bold text-primary mt-1">${rightCount} / ${total} đúng</div>`
      + wrongHtml
      + `<div class="flex flex-wrap justify-center gap-2 mt-5">`
      + (uniqueWrong.length ? `<button type="button" class="btn btn-primary btn-sm" id="tp-retry-wrong">Chơi lại từ sai</button>` : '')
      + `<button type="button" class="btn btn-outline btn-sm" id="tp-other-game">Trò khác</button>`
      + `<button type="button" class="btn btn-ghost btn-sm" id="tp-back-topic">Về chủ đề</button>`
      + `</div></div></div>`;

    const retry = root.querySelector('#tp-retry-wrong');
    if (retry) retry.addEventListener('click', () => startFreeGame(topic, mode, uniqueWrong));
    root.querySelector('#tp-other-game').addEventListener('click', exitGame);
    root.querySelector('#tp-back-topic').addEventListener('click', exitGame);
  }

  function renderCardsGame(root, g, isGuided) {
    const w = isGuided ? g.queue[g.idx] : g.words[g.idx];
    const total = isGuided ? g.queue.length : g.words.length;
    const title = isGuided ? `${g.topic.name} · Bước 2/4: Lật thẻ` : `${g.topic.name} · Lật thẻ`;

    const front = `<div class="card bg-base-100 shadow-md max-w-md mx-auto cursor-pointer" id="tp-card-box"><div class="card-body items-center text-center py-8 gap-3">`
      + topicPic(w, { size: 112, bg: g.topic.bg })
      + `<div class="text-3xl font-bold jp mt-2">${escapeHtml(w.kanji || w.reading)}</div>`
      + (w.kanji ? `<div class="text-base opacity-70 jp">${escapeHtml(w.reading)}</div>` : '')
      + `<button type="button" class="btn btn-circle btn-ghost btn-sm mt-1" id="tp-speak-card" title="Nghe phát âm">🔊</button>`
      + (g.flipped
        ? `<div class="divider my-1 w-full"></div><div class="text-xl font-semibold text-primary">${escapeHtml(w.meaning)}</div>`
        : `<div class="text-xs opacity-50 mt-2">Chạm thẻ hoặc nhấn Space để lật</div>`)
      + `</div></div>`;

    const actions = g.flipped
      ? `<div class="flex justify-center gap-3 mt-4">`
        + `<button type="button" class="btn btn-outline btn-error" id="tp-card-again">Chưa nhớ (1)</button>`
        + `<button type="button" class="btn btn-primary" id="tp-card-good">Đã nhớ (2)</button>`
        + `</div>`
      : `<div class="flex justify-center mt-4"><button type="button" class="btn btn-primary" id="tp-card-flip">Lật thẻ (Space)</button></div>`;

    root.innerHTML = `<div class="max-w-xl mx-auto">`
      + renderGameHeader(title, `${g.idx + 1} / ${total}`)
      + front
      + actions
      + `</div>`;

    root.querySelector('#tp-exit').addEventListener('click', exitGame);
    root.querySelector('#tp-speak-card').addEventListener('click', (e) => {
      e.stopPropagation();
      speak(w);
    });
    root.querySelector('#tp-card-box').addEventListener('click', () => {
      if (!g.flipped) {
        g.flipped = true;
        render();
      }
    });
    const flipBtn = root.querySelector('#tp-card-flip');
    if (flipBtn) flipBtn.addEventListener('click', () => { g.flipped = true; render(); });

    const againBtn = root.querySelector('#tp-card-again');
    const goodBtn = root.querySelector('#tp-card-good');
    if (againBtn) againBtn.addEventListener('click', () => answerCard(false));
    if (goodBtn) goodBtn.addEventListener('click', () => answerCard(true));
  }

  function answerCard(ok) {
    const g = state.game;
    const isGuided = state.mode === 'guided';
    const w = isGuided ? g.queue[g.idx] : g.words[g.idx];
    if (isGuided) {
      if (!ok) g.queue.push(w);
      g.idx++;
      g.flipped = false;
      if (g.idx >= g.queue.length) {
        g.step = 'pick';
        g.queue = shuffle(g.batch);
        g.idx = 0;
        g.answered = null;
      }
    } else {
      recordFreeAnswer(w, ok);
      if (ok) g.rightCount++;
      else g.wrong.push(w);
      g.idx++;
      g.flipped = false;
      if (g.idx >= g.words.length) g.done = true;
    }
    render();
    if (!g.done && state.mode !== 'guided') speak(g.words[g.idx]);
    else if (isGuided && g.step === 'cards') speak(g.queue[g.idx]);
    else if (isGuided && g.step === 'listen') speak(g.queue[g.idx]);
  }

  function renderChoiceGame(root, g, mode, isGuided) {
    const w = isGuided ? g.queue[g.idx] : g.words[g.idx];
    const total = isGuided ? g.queue.length : g.words.length;
    const stepLabel = isGuided ? (mode === 'pick' ? 'Bước 3/4: Nhìn hình chọn từ' : 'Bước 4/4: Nghe chọn hình') : (mode === 'pick' ? 'Nhìn hình chọn từ' : 'Nghe chọn hình');
    const title = `${g.topic.name} · ${stepLabel}`;

    if (!g.currentChoices || g.currentChoicesFor !== `${g.idx}:${w.id}`) {
      g.currentChoices = topics.makeChoices(w, 4, { needPic: mode === 'listen' && Boolean(w.pic) });
      g.currentChoicesFor = `${g.idx}:${w.id}`;
    }

    const promptHtml = mode === 'pick'
      ? `<div class="flex flex-col items-center gap-2 my-3">`
        + (w.pic
          ? topicPic(w, { size: 120, bg: g.topic.bg })
          : `<div class="text-2xl font-bold text-primary py-6 px-4">${escapeHtml(w.meaning)}</div>`)
        + (g.answered ? `<div class="text-sm font-medium text-primary">${escapeHtml(w.meaning)}</div>` : '')
        + `</div>`
      : `<div class="flex flex-col items-center gap-2 my-4">`
        + `<button type="button" class="btn btn-primary btn-lg gap-2" id="tp-listen-play">🔊 Nghe từ (Space)</button>`
        + (g.answered ? `<div class="text-base font-bold jp mt-1">${escapeHtml(w.kanji || w.reading)} · <span class="text-primary font-medium">${escapeHtml(w.meaning)}</span></div>` : '')
        + `</div>`;

    const choicesHtml = g.currentChoices.map((c, i) => {
      let cls = '';
      if (g.answered) {
        if (c.id === w.id) cls = 'is-right';
        else if (c.id === g.answered.chosenId) cls = 'is-wrong';
      }
      const body = mode === 'pick'
        ? `<div class="text-lg font-bold jp">${escapeHtml(c.kanji || c.reading)}</div>`
          + (c.kanji ? `<div class="text-xs opacity-70 jp">${escapeHtml(c.reading)}</div>` : '')
        : topicPic(c, { size: 72, bg: g.topic.bg })
          + (g.answered ? `<div class="text-xs font-semibold jp">${escapeHtml(c.kanji || c.reading)}</div>` : '');
      return `<button type="button" class="tp-choice-btn ${cls}" data-cid="${escapeHtml(c.id)}" ${g.answered ? 'disabled' : ''}>`
        + `<span class="badge badge-ghost badge-xs self-start">${i + 1}</span>`
        + body
        + `</button>`;
    }).join('');

    const nextBtn = g.answered
      ? `<div class="flex justify-center mt-4"><button type="button" class="btn btn-primary" id="tp-next">Tiếp theo →</button></div>`
      : '';

    root.innerHTML = `<div class="max-w-xl mx-auto">`
      + renderGameHeader(title, `${g.idx + 1} / ${total}`)
      + `<div class="card bg-base-100 shadow-sm mb-4"><div class="card-body items-center text-center py-5">${promptHtml}</div></div>`
      + `<div class="tp-choices">${choicesHtml}</div>`
      + nextBtn
      + `</div>`;

    root.querySelector('#tp-exit').addEventListener('click', exitGame);
    const playBtn = root.querySelector('#tp-listen-play');
    if (playBtn) playBtn.addEventListener('click', () => speak(w));

    root.querySelectorAll('[data-cid]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (g.answered) return;
        const chosenId = btn.dataset.cid;
        const ok = chosenId === w.id;
        g.answered = { chosenId, ok };
        speak(w);
        if (!isGuided) {
          recordFreeAnswer(w, ok);
          if (ok) g.rightCount++;
          else g.wrong.push(w);
        } else if (!ok) {
          g.queue.push(w);
        }
        render();
      });
    });

    const next = root.querySelector('#tp-next');
    if (next) next.addEventListener('click', () => advanceChoice(mode, isGuided));
  }

  function advanceChoice(mode, isGuided) {
    const g = state.game;
    g.idx++;
    g.answered = null;
    g.currentChoices = null;
    if (isGuided) {
      if (g.idx >= g.queue.length) {
        if (mode === 'pick') {
          g.step = 'listen';
          g.queue = shuffle(g.batch);
          g.idx = 0;
        } else {
          g.step = 'done';
          for (const bw of g.batch) {
            if (!progress.cardOf(bw.id)) progress.grade(bw.id, Grade.GOOD);
          }
        }
      }
    } else if (g.idx >= g.words.length) {
      g.done = true;
    }
    render();
    const cur = isGuided ? g.queue[g.idx] : g.words[g.idx];
    if (!g.done && cur && (mode === 'listen' || (isGuided && g.step === 'listen'))) speak(cur);
  }

  function renderMatchGame(root, g) {
    const m = g.match;
    const totalRounds = Math.ceil(g.words.length / 5);
    const curRound = Math.floor(g.idx / 5) + 1;
    const allMatched = m.matched.size >= m.chunk.length;

    const leftHtml = m.left.map((w) => {
      const matched = m.matched.has(w.id) ? 'is-matched' : '';
      const sel = m.selLeft === w.id ? 'is-selected' : '';
      const shake = m.shakeIds.has(`L:${w.id}`) ? 'is-shake' : '';
      return `<button type="button" class="tp-match-tile ${matched} ${sel} ${shake}" data-side="L" data-id="${escapeHtml(w.id)}">`
        + topicPic(w, { size: 52, bg: g.topic.bg })
        + `</button>`;
    }).join('');

    const rightHtml = m.right.map((w) => {
      const matched = m.matched.has(w.id) ? 'is-matched' : '';
      const sel = m.selRight === w.id ? 'is-selected' : '';
      const shake = m.shakeIds.has(`R:${w.id}`) ? 'is-shake' : '';
      return `<button type="button" class="tp-match-tile flex-col ${matched} ${sel} ${shake}" data-side="R" data-id="${escapeHtml(w.id)}">`
        + `<span class="font-bold jp">${escapeHtml(w.kanji || w.reading)}</span>`
        + (w.kanji ? `<span class="text-xs opacity-70 jp">${escapeHtml(w.reading)}</span>` : '')
        + `</button>`;
    }).join('');

    const footer = allMatched
      ? `<div class="flex justify-center gap-3 mt-5">`
        + (g.idx + 5 < g.words.length
          ? `<button type="button" class="btn btn-primary" id="tp-match-next">Vòng tiếp theo →</button>`
          : `<button type="button" class="btn btn-primary" id="tp-match-finish">Xem kết quả</button>`)
        + `</div>`
      : '';

    root.innerHTML = `<div class="max-w-xl mx-auto">`
      + renderGameHeader(`${g.topic.name} · Ghép cặp`, `Vòng ${curRound} / ${totalRounds}`)
      + `<p class="text-xs opacity-70 mb-3 text-center">Chọn hình bên trái rồi chọn từ tiếng Nhật tương ứng bên phải.</p>`
      + `<div class="tp-match-grid"><div class="tp-match-col">${leftHtml}</div><div class="tp-match-col">${rightHtml}</div></div>`
      + footer
      + `</div>`;

    root.querySelector('#tp-exit').addEventListener('click', exitGame);
    root.querySelectorAll('[data-side]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const side = btn.dataset.side;
        const id = btn.dataset.id;
        if (m.matched.has(id)) return;
        if (side === 'L') m.selLeft = (m.selLeft === id ? null : id);
        else m.selRight = (m.selRight === id ? null : id);

        if (m.selLeft && m.selRight) {
          const target = m.chunk.find((w) => w.id === m.selRight);
          if (m.selLeft === m.selRight) {
            m.matched.add(m.selLeft);
            m.selLeft = null;
            m.selRight = null;
            if (target) {
              speak(target);
              recordFreeAnswer(target, true);
              g.rightCount++;
            }
          } else {
            const lId = m.selLeft;
            const rId = m.selRight;
            m.selLeft = null;
            m.selRight = null;
            m.shakeIds = new Set([`L:${lId}`, `R:${rId}`]);
            if (target) {
              recordFreeAnswer(target, false);
              g.wrong.push(target);
            }
            setTimeout(() => {
              if (state.game && state.game.match === m) {
                m.shakeIds = new Set();
                render();
              }
            }, 340);
          }
        }
        render();
      });
    });

    const nextRound = root.querySelector('#tp-match-next');
    if (nextRound) {
      nextRound.addEventListener('click', () => {
        g.idx += 5;
        initMatchRound();
        render();
      });
    }
    const fin = root.querySelector('#tp-match-finish');
    if (fin) {
      fin.addEventListener('click', () => {
        g.done = true;
        render();
      });
    }
  }

  function renderGuided(root, g) {
    if (g.step === 'intro') {
      const rows = g.batch.map((w) => `<button type="button" class="flex items-center gap-3 p-3 rounded-xl border border-base-300 bg-base-100 text-left hover:border-primary transition" data-speak-id="${escapeHtml(w.id)}">`
        + topicPic(w, { size: 56, bg: g.topic.bg })
        + `<div class="flex-1 min-w-0">`
        + `<div class="font-bold text-lg jp">${escapeHtml(w.kanji || w.reading)}</div>`
        + (w.kanji ? `<div class="text-xs opacity-70 jp">${escapeHtml(w.reading)}</div>` : '')
        + `<div class="text-sm text-primary font-medium">${escapeHtml(w.meaning)}</div>`
        + `</div><span class="opacity-60">🔊</span></button>`).join('');

      root.innerHTML = `<div class="max-w-xl mx-auto">`
        + renderGameHeader(`${g.topic.name} · Bước 1/4: Làm quen`, `${g.batch.length} từ mới`)
        + `<div class="flex flex-col gap-2.5 mb-5">${rows}</div>`
        + `<div class="flex justify-center"><button type="button" class="btn btn-primary" id="tp-guided-start">Bắt đầu luyện →</button></div>`
        + `</div>`;

      root.querySelector('#tp-exit').addEventListener('click', exitGame);
      root.querySelectorAll('[data-speak-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const w = g.batch.find((item) => item.id === btn.dataset.speakId);
          if (w) speak(w);
        });
      });
      root.querySelector('#tp-guided-start').addEventListener('click', () => {
        g.step = 'cards';
        g.queue = [...g.batch];
        g.idx = 0;
        g.flipped = false;
        render();
        if (g.queue[0]) speak(g.queue[0]);
      });
      return;
    }
    if (g.step === 'cards') return renderCardsGame(root, g, true);
    if (g.step === 'pick') return renderChoiceGame(root, g, 'pick', true);
    if (g.step === 'listen') return renderChoiceGame(root, g, 'listen', true);

    const more = getUnlearned(g.topic).slice(0, 5);
    root.innerHTML = `<div class="max-w-lg mx-auto card bg-base-100 shadow-md"><div class="card-body text-center">`
      + `<div class="text-3xl mb-1">${escapeHtml(g.topic.icon)}</div>`
      + `<h2 class="text-xl font-bold">Đã học xong ${g.batch.length} từ mới!</h2>`
      + `<p class="text-sm opacity-75">Các từ này đã được đưa vào lịch ôn SRS của bạn.</p>`
      + `<div class="flex flex-wrap justify-center gap-2 mt-4">`
      + (more.length ? `<button type="button" class="btn btn-primary btn-sm" id="tp-guided-more">Học tiếp ${more.length} từ nữa</button>` : '')
      + `<button type="button" class="btn btn-outline btn-sm" id="tp-guided-back">Về chủ đề</button>`
      + `</div></div></div>`;
    const moreBtn = root.querySelector('#tp-guided-more');
    if (moreBtn) moreBtn.addEventListener('click', () => startGuided(g.topic, more));
    root.querySelector('#tp-guided-back').addEventListener('click', exitGame);
  }

  function render() {
    const root = byId('v-topics');
    if (!root) return;
    if (!state.topicKey) return renderGrid(root);
    const topic = topics ? topics.get(state.topicKey) : null;
    if (!topic) return renderGrid(root);
    if (!state.mode || !state.game) return renderDetail(root, topic);
    const g = state.game;
    if (state.mode === 'guided') return renderGuided(root, g);
    if (g.done) return renderResult(root, g.topic, g.words.length, g.rightCount, g.wrong, g.mode);
    if (g.mode === 'cards') return renderCardsGame(root, g, false);
    if (g.mode === 'pick' || g.mode === 'listen') return renderChoiceGame(root, g, g.mode, false);
    if (g.mode === 'match') return renderMatchGame(root, g);
  }

  function onShow(param) {
    const key = param || null;
    if (state.topicKey !== key) {
      state.topicKey = key;
      state.mode = null;
      state.game = null;
      state.lastTappedId = null;
    }
    render();
  }

  function onKey(e, isInteractive) {
    const g = state.game;
    if (!state.mode || !g || g.done) return;
    const isGuided = state.mode === 'guided';
    const curMode = isGuided ? g.step : g.mode;
    if (curMode === 'cards') {
      if ((e.code === 'Space' || e.key === ' ') && !g.flipped && !isInteractive) {
        e.preventDefault();
        g.flipped = true;
        render();
      } else if (g.flipped && e.key === '1') {
        answerCard(false);
      } else if (g.flipped && (e.key === '2' || e.key === 'Enter')) {
        answerCard(true);
      }
      return;
    }
    if (curMode === 'pick' || curMode === 'listen') {
      if (!g.answered && ['1', '2', '3', '4'].includes(e.key)) {
        const btns = document.querySelectorAll('#v-topics [data-cid]');
        const idx = Number(e.key) - 1;
        if (btns[idx]) btns[idx].click();
      } else if (curMode === 'listen' && !g.answered && (e.code === 'Space' || e.key === ' ') && !isInteractive) {
        e.preventDefault();
        const w = isGuided ? g.queue[g.idx] : g.words[g.idx];
        if (w) speak(w);
      } else if (g.answered && (e.key === 'Enter' || e.code === 'Space')) {
        e.preventDefault();
        advanceChoice(curMode, isGuided);
      }
    }
  }

  Minna.views.topics = {
    init() {},
    render(param) { onShow(param); },
    onKey,
  };
})(window.Minna);
