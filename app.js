/* ==========================================================
   MochiPop — Random Team Activity Generator Engine
   100% client-side, zero login, zero database, zero dependencies
   ========================================================== */

(function () {
  "use strict";

  const DATA = window.GAME_DATA;
  const GAME_KEYS = ["spin", "emoji", "thisOrThat", "wordRush"];
  const RING_CIRCUMFERENCE = 2 * Math.PI * 18; // r = 18

  // ----------------------------------------------------------
  // In-Memory State (no personal data stored)
  // ----------------------------------------------------------
  const state = {
    currentGame: null,
    soundOn: true,
    projectorMode: false,
    teamMode: false,

    soloScore: 0,
    teamAScore: 0,
    teamBScore: 0,
    streak: 0,

    // Non-repeating shuffled decks per game
    decks: {
      spin: [],
      emoji: [],
      thisOrThat: [],
      wordRush: []
    },
    playedCounts: {
      spin: 0,
      emoji: 0,
      thisOrThat: 0,
      wordRush: 0
    },

    // Timer state
    timerDuration: 30,
    timerRemaining: 30,
    timerRunning: false,
    timerEndTs: 0,
    timerInterval: null,

    // Per-game live round state
    spin: {
      angle: 0,
      spinning: false,
      selectedIndex: null,
      slices: []
    },
    emoji: {
      item: null,
      choices: [],
      answered: false,
      picked: null,
      hintShown: false,
      revealed: false
    },
    thisOrThat: {
      item: null,
      votesA: 0,
      votesB: 0
    },
    wordRush: {
      item: null,
      roundWords: 0,
      examplesShown: false
    }
  };

  // ----------------------------------------------------------
  // Cached DOM Elements
  // ----------------------------------------------------------
  const el = {
    brandHomeBtn: document.getElementById("brandHomeBtn"),
    homeView: document.getElementById("homeView"),
    gameStage: document.getElementById("gameStage"),
    stageCard: document.getElementById("stageCard"),
    backToMenuBtn: document.getElementById("backToMenuBtn"),
    generateGlobalBtn: document.getElementById("generateGlobalBtn"),

    // Score HUD
    soloScoreBox: document.getElementById("soloScoreBox"),
    teamScoreBox: document.getElementById("teamScoreBox"),
    soloScoreVal: document.getElementById("soloScoreVal"),
    teamAScoreVal: document.getElementById("teamAScoreVal"),
    teamBScoreVal: document.getElementById("teamBScoreVal"),
    scoreMinusBtn: document.getElementById("scoreMinusBtn"),
    scorePlusBtn: document.getElementById("scorePlusBtn"),
    teamAPlusBtn: document.getElementById("teamAPlusBtn"),
    teamBPlusBtn: document.getElementById("teamBPlusBtn"),
    streakBadge: document.getElementById("streakBadge"),
    streakVal: document.getElementById("streakVal"),

    // Toggles
    modeToggleBtn: document.getElementById("modeToggleBtn"),
    projectorToggleBtn: document.getElementById("projectorToggleBtn"),
    soundToggleBtn: document.getElementById("soundToggleBtn"),
    soundIcon: document.getElementById("soundIcon"),
    openResetBtn: document.getElementById("openResetBtn"),

    // Timer
    timerWidget: document.getElementById("timerWidget"),
    timerDisplay: document.getElementById("timerDisplay"),
    timerToggleBtn: document.getElementById("timerToggleBtn"),
    timerResetBtn: document.getElementById("timerResetBtn"),
    timerBarFill: document.getElementById("timerBarFill"),
    timerRingProgress: document.getElementById("timerRingProgress"),

    // Reset modal
    resetModalEl: document.getElementById("resetModal"),
    resetScoresOnlyBtn: document.getElementById("resetScoresOnlyBtn"),
    resetDecksOnlyBtn: document.getElementById("resetDecksOnlyBtn"),
    resetAllBtn: document.getElementById("resetAllBtn"),

    // Toast & Confetti
    toastStack: document.getElementById("toastStack"),
    confettiCanvas: document.getElementById("confettiCanvas")
  };

  let resetModal = null;
  if (window.bootstrap && window.bootstrap.Modal) {
    resetModal = new window.bootstrap.Modal(el.resetModalEl);
  }

  // ----------------------------------------------------------
  // Tiny Web Audio Synth (no external audio files needed!)
  // ----------------------------------------------------------
  let audioCtx = null;

  function ensureAudio() {
    if (!state.soundOn) return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, duration = 0.09, type = "sine", volume = 0.12, delay = 0) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  const sfx = {
    pop() {
      playTone(520, 0.07, "triangle", 0.1);
      playTone(680, 0.06, "sine", 0.08, 0.04);
    },
    tick() {
      playTone(760, 0.035, "triangle", 0.06);
    },
    correct() {
      playTone(523.25, 0.1, "triangle", 0.13, 0);
      playTone(659.25, 0.1, "triangle", 0.13, 0.08);
      playTone(783.99, 0.18, "triangle", 0.15, 0.16);
    },
    wrong() {
      playTone(260, 0.14, "sawtooth", 0.07, 0);
      playTone(210, 0.18, "sawtooth", 0.07, 0.1);
    },
    fanfare() {
      playTone(523.25, 0.1, "triangle", 0.12, 0);
      playTone(659.25, 0.1, "triangle", 0.12, 0.07);
      playTone(783.99, 0.12, "triangle", 0.12, 0.14);
      playTone(1046.5, 0.25, "triangle", 0.14, 0.21);
    },
    timerDone() {
      playTone(660, 0.12, "square", 0.08, 0);
      playTone(880, 0.12, "square", 0.08, 0.16);
      playTone(660, 0.2, "square", 0.09, 0.32);
    }
  };

  // ----------------------------------------------------------
  // Confetti Particle System
  // ----------------------------------------------------------
  const confettiCtx = el.confettiCanvas.getContext("2d");
  let confettiPieces = [];
  let confettiRaf = null;
  const CONFETTI_COLORS = ["#FF9EC8", "#BFA3FF", "#8BE5C4", "#FFD859", "#92CEFF", "#FFAE75"];

  function resizeConfetti() {
    el.confettiCanvas.width = window.innerWidth;
    el.confettiCanvas.height = window.innerHeight;
  }

  function burstConfetti(count = 65) {
    resizeConfetti();
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight * 0.38;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 5 + Math.random() * 11;
      confettiPieces.push({
        x: cx + (Math.random() - 0.5) * 140,
        y: cy + (Math.random() - 0.5) * 40,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 6,
        size: 7 + Math.random() * 8,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        rot: Math.random() * 360,
        vRot: (Math.random() - 0.5) * 14,
        life: 1,
        shape: Math.random() > 0.45 ? "rect" : "circle"
      });
    }
    if (!confettiRaf) stepConfetti();
  }

  function stepConfetti() {
    confettiCtx.clearRect(0, 0, el.confettiCanvas.width, el.confettiCanvas.height);
    confettiPieces = confettiPieces.filter((p) => p.life > 0.02);
    confettiPieces.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.36; // gravity
      p.vx *= 0.99;
      p.rot += p.vRot;
      p.life -= 0.012;

      confettiCtx.save();
      confettiCtx.globalAlpha = Math.max(0, p.life);
      confettiCtx.translate(p.x, p.y);
      confettiCtx.rotate((p.rot * Math.PI) / 180);
      confettiCtx.fillStyle = p.color;
      if (p.shape === "circle") {
        confettiCtx.beginPath();
        confettiCtx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        confettiCtx.fill();
      } else {
        confettiCtx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
      }
      confettiCtx.restore();
    });

    if (confettiPieces.length > 0) {
      confettiRaf = requestAnimationFrame(stepConfetti);
    } else {
      confettiRaf = null;
      confettiCtx.clearRect(0, 0, el.confettiCanvas.width, el.confettiCanvas.height);
    }
  }

  // ----------------------------------------------------------
  // Helpers: Toast, Shuffle, Deck Drawer, Safe Text
  // ----------------------------------------------------------
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function showToast(message) {
    const node = document.createElement("div");
    node.className = "kawaii-toast";
    node.textContent = message;
    el.toastStack.appendChild(node);
    setTimeout(() => {
      node.style.opacity = "0";
      node.style.transform = "translateY(10px) scale(0.95)";
      node.style.transition = "all 0.2s ease";
      setTimeout(() => node.remove(), 220);
    }, 2100);
  }

  function refillDeck(gameKey) {
    const len = DATA[gameKey].length;
    state.decks[gameKey] = shuffle(Array.from({ length: len }, (_, i) => i));
    state.playedCounts[gameKey] = 0;
  }

  function drawFromDeck(gameKey) {
    if (!state.decks[gameKey] || state.decks[gameKey].length === 0) {
      const hadPlayed = state.playedCounts[gameKey] > 0;
      refillDeck(gameKey);
      if (hadPlayed) {
        showToast("All prompts played! Reshuffled fresh deck ✨");
      }
    }
    const idx = state.decks[gameKey].pop();
    state.playedCounts[gameKey] += 1;
    return { index: idx, item: DATA[gameKey][idx] };
  }

  // ----------------------------------------------------------
  // Scoreboard
  // ----------------------------------------------------------
  function bumpElement(node) {
    node.classList.remove("bump");
    void node.offsetWidth;
    node.classList.add("bump");
    setTimeout(() => node.classList.remove("bump"), 220);
  }

  function renderScores() {
    el.soloScoreVal.textContent = state.soloScore;
    el.teamAScoreVal.textContent = state.teamAScore;
    el.teamBScoreVal.textContent = state.teamBScore;
    el.streakVal.textContent = state.streak;

    if (state.streak >= 2) {
      el.streakBadge.classList.remove("d-none");
    } else {
      el.streakBadge.classList.add("d-none");
    }

    el.soloScoreBox.classList.toggle("d-none", state.teamMode);
    el.soloScoreBox.classList.toggle("d-flex", !state.teamMode);
    el.teamScoreBox.classList.toggle("d-none", !state.teamMode);
    el.teamScoreBox.classList.toggle("d-flex", state.teamMode);
    el.modeToggleBtn.classList.toggle("active-toggle", state.teamMode);
    el.modeToggleBtn.setAttribute("aria-pressed", String(state.teamMode));
  }

  function addScore(delta, team = "solo") {
    if (team === "A") {
      state.teamAScore = Math.max(0, state.teamAScore + delta);
      bumpElement(el.teamAScoreVal);
    } else if (team === "B") {
      state.teamBScore = Math.max(0, state.teamBScore + delta);
      bumpElement(el.teamBScoreVal);
    } else {
      state.soloScore = Math.max(0, state.soloScore + delta);
      bumpElement(el.soloScoreVal);
    }
    renderScores();
  }

  function recordStreak(isWin) {
    if (isWin) {
      state.streak += 1;
    } else {
      state.streak = 0;
    }
    renderScores();
  }

  // ----------------------------------------------------------
  // Drift-Free Countdown Timer
  // ----------------------------------------------------------
  function formatTime(totalSeconds) {
    const clamped = Math.max(0, Math.ceil(totalSeconds));
    const m = Math.floor(clamped / 60);
    const s = clamped % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function renderTimer() {
    el.timerDisplay.textContent = formatTime(state.timerRemaining);
    const ratio = state.timerDuration > 0 ? Math.max(0, state.timerRemaining / state.timerDuration) : 0;
    el.timerBarFill.style.width = `${ratio * 100}%`;
    el.timerRingProgress.style.strokeDasharray = String(RING_CIRCUMFERENCE);
    el.timerRingProgress.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - ratio));

    const isWarn = state.timerRunning && state.timerRemaining > 0 && state.timerRemaining <= 5;
    const isDone = !state.timerRunning && state.timerRemaining <= 0;
    el.timerWidget.classList.toggle("timer-warning", isWarn);
    el.timerWidget.classList.toggle("timer-done", isDone);
    el.timerRingProgress.style.stroke = isWarn ? "#ff5d78" : "#8a64ff";

    el.timerToggleBtn.textContent = state.timerRunning
      ? "⏸ Pause"
      : state.timerRemaining <= 0
      ? "↻ Restart"
      : "▶ Start";

    document.querySelectorAll(".preset-pill").forEach((pill) => {
      pill.classList.toggle("active", Number(pill.dataset.seconds) === state.timerDuration);
    });
  }

  function setTimerDuration(seconds, autoStart = false) {
    pauseTimer();
    state.timerDuration = seconds;
    state.timerRemaining = seconds;
    renderTimer();
    if (autoStart) startTimer();
  }

  function startTimer() {
    if (state.timerRemaining <= 0) {
      state.timerRemaining = state.timerDuration;
    }
    state.timerRunning = true;
    state.timerEndTs = Date.now() + state.timerRemaining * 1000;
    clearInterval(state.timerInterval);
    let lastWholeSec = Math.ceil(state.timerRemaining);

    state.timerInterval = setInterval(() => {
      const left = (state.timerEndTs - Date.now()) / 1000;
      state.timerRemaining = Math.max(0, left);

      const wholeSec = Math.ceil(state.timerRemaining);
      if (wholeSec < lastWholeSec && wholeSec > 0 && wholeSec <= 5) {
        sfx.tick();
      }
      lastWholeSec = wholeSec;

      if (state.timerRemaining <= 0) {
        pauseTimer();
        sfx.timerDone();
        showToast("⏰ Time's up! Great round!");
      }
      renderTimer();
    }, 100);

    renderTimer();
  }

  function pauseTimer() {
    state.timerRunning = false;
    clearInterval(state.timerInterval);
    state.timerInterval = null;
    renderTimer();
  }

  function toggleTimer() {
    sfx.pop();
    if (state.timerRunning) {
      pauseTimer();
    } else {
      startTimer();
    }
  }

  function resetTimer() {
    sfx.pop();
    pauseTimer();
    state.timerRemaining = state.timerDuration;
    renderTimer();
  }

  // ----------------------------------------------------------
  // Navigation & Game Launcher (Starts in 1-2 Clicks!)
  // ----------------------------------------------------------
  function goHome() {
    state.currentGame = null;
    el.homeView.classList.remove("d-none");
    el.gameStage.classList.add("d-none");
    el.backToMenuBtn.classList.add("d-none");
    document.querySelectorAll(".tab-pill").forEach((b) => b.classList.remove("active-tab"));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openGame(gameKey, autoAction = false) {
    state.currentGame = gameKey;
    el.homeView.classList.add("d-none");
    el.gameStage.classList.remove("d-none");
    el.backToMenuBtn.classList.remove("d-none");

    document.querySelectorAll(".tab-pill").forEach((b) => {
      b.classList.toggle("active-tab", b.dataset.game === gameKey);
    });

    if (gameKey === "spin") {
      renderSpinGame();
      if (autoAction) {
        setTimeout(() => spinWheel(), 140);
      }
    } else if (gameKey === "emoji") {
      loadNextEmoji();
    } else if (gameKey === "thisOrThat") {
      loadNextThisOrThat();
    } else if (gameKey === "wordRush") {
      loadNextWordRush();
    }
  }

  function generateRandomActivity() {
    sfx.pop();
    const otherGames = GAME_KEYS.filter((g) => g !== state.currentGame);
    const pick = otherGames[Math.floor(Math.random() * otherGames.length)];
    openGame(pick, true);
    const labels = {
      spin: "Spin a Challenge",
      emoji: "Emoji Guess",
      thisOrThat: "This or That",
      wordRush: "Word Rush"
    };
    showToast(`🎲 Surprise game: ${labels[pick]}!`);
  }

  // ----------------------------------------------------------
  // GAME 1: SPIN A CHALLENGE (Animated Canvas Wheel)
  // ----------------------------------------------------------
  const WHEEL_SLICE_COUNT = 12;

  function buildWheelSlices() {
    // Pick 12 slices deterministically or freshly shuffled for visual delight
    const indices = shuffle(Array.from({ length: DATA.spin.length }, (_, i) => i)).slice(0, WHEEL_SLICE_COUNT);
    state.spin.slices = indices.map((i) => ({ index: i, ...DATA.spin[i] }));
  }

  function drawWheel() {
    const canvas = document.getElementById("wheelCanvas");
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const size = 420;
    if (canvas.width !== size * dpr) {
      canvas.width = size * dpr;
      canvas.height = size * dpr;
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);

    const cx = size / 2;
    const cy = size / 2;
    const radius = size / 2 - 6;
    const slices = state.spin.slices;
    const arc = (Math.PI * 2) / slices.length;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(state.spin.angle);

    slices.forEach((slice, i) => {
      const start = i * arc;
      const end = start + arc;

      // Slice fill
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, radius, start, end);
      ctx.closePath();
      ctx.fillStyle = slice.color;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#3A2E46";
      ctx.stroke();

      // Label
      ctx.save();
      ctx.rotate(start + arc / 2);
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#3A2E46";
      ctx.font = "700 17px Fredoka, Nunito, sans-serif";
      ctx.fillText(slice.label, radius - 22, 0);
      ctx.restore();
    });

    ctx.restore();
  }

  function renderSpinGame() {
    if (state.spin.slices.length === 0) buildWheelSlices();
    const selected = state.spin.selectedIndex !== null ? state.spin.slices[state.spin.selectedIndex] : null;

    el.stageCard.innerHTML = `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <span class="stage-header-badge" style="background: var(--pink);">🎡 Spin a Challenge</span>
        <span class="progress-counter">${DATA.spin.length} built-in challenges</span>
      </div>

      <div class="row g-4 align-items-center">
        <div class="col-12 col-lg-6 text-center">
          <div class="wheel-wrap mb-3">
            <div id="wheelPointer" class="wheel-pointer" aria-hidden="true"></div>
            <canvas id="wheelCanvas" class="wheel-canvas"></canvas>
            <button id="wheelHubBtn" class="wheel-hub-btn" type="button">SPIN!</button>
          </div>
          <div class="d-flex flex-wrap justify-content-center gap-2">
            <button id="spinActionBtn" class="btn-kawaii btn-pink" type="button">🎡 Spin the Wheel</button>
            <button id="shuffleWheelBtn" class="btn-kawaii btn-white btn-sm-kawaii" type="button">🔀 New Mix</button>
          </div>
        </div>

        <div class="col-12 col-lg-6">
          <div id="challengeCard" class="challenge-result-card ${selected ? "reveal-pop" : ""}">
            ${
              selected
                ? `
                  <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
                    <span class="game-count-pill" style="background:${selected.color};">${escapeHtml(selected.category)}</span>
                    <span class="game-count-pill">Suggested: ${selected.seconds}s</span>
                  </div>
                  <h3 class="prompt-headline mb-3">${escapeHtml(selected.prompt)}</h3>
                  <div class="d-flex flex-wrap gap-2 mt-auto">
                    <button id="challengeDoneBtn" class="btn-kawaii btn-mint" type="button">🎉 Challenge Done! (+1)</button>
                    <button id="challengeTimerBtn" class="btn-kawaii btn-sky" type="button">⏱ Start ${selected.seconds}s</button>
                  </div>
                `
                : `
                  <div class="text-center py-3">
                    <div style="font-size: 3.2rem; line-height: 1.1;" class="mb-2">✨🎡✨</div>
                    <h3 class="prompt-headline mb-2">Ready to spin?</h3>
                    <p class="mb-0" style="color: var(--ink-soft);">Tap <strong>SPIN!</strong> to land on a lighthearted challenge for the whole team.</p>
                  </div>
                `
            }
          </div>
        </div>
      </div>
    `;

    drawWheel();

    document.getElementById("wheelHubBtn").addEventListener("click", spinWheel);
    document.getElementById("spinActionBtn").addEventListener("click", spinWheel);
    document.getElementById("shuffleWheelBtn").addEventListener("click", () => {
      if (state.spin.spinning) return;
      sfx.pop();
      buildWheelSlices();
      state.spin.selectedIndex = null;
      renderSpinGame();
      showToast("Mixed in fresh wheel challenges! 🔀");
    });

    const doneBtn = document.getElementById("challengeDoneBtn");
    if (doneBtn) {
      doneBtn.addEventListener("click", () => {
        sfx.fanfare();
        burstConfetti(70);
        addScore(1, "solo");
        recordStreak(true);
        showToast("Awesome teamwork! +1 point 🎉");
        doneBtn.disabled = true;
        doneBtn.textContent = "✅ Completed!";
      });
    }

    const tBtn = document.getElementById("challengeTimerBtn");
    if (tBtn && selected) {
      tBtn.addEventListener("click", () => {
        sfx.pop();
        setTimerDuration(selected.seconds, true);
      });
    }
  }

  function spinWheel() {
    if (state.spin.spinning) return;
    if (state.spin.slices.length === 0) buildWheelSlices();

    state.spin.spinning = true;
    const hub = document.getElementById("wheelHubBtn");
    const btn = document.getElementById("spinActionBtn");
    const pointer = document.getElementById("wheelPointer");
    if (hub) hub.disabled = true;
    if (btn) btn.disabled = true;

    const startAngle = state.spin.angle;
    const extraTurns = (5 + Math.floor(Math.random() * 3)) * Math.PI * 2;
    const randomOffset = Math.random() * Math.PI * 2;
    const targetAngle = startAngle + extraTurns + randomOffset;
    const duration = 3200;
    const startTs = performance.now();
    const sliceArc = (Math.PI * 2) / state.spin.slices.length;
    let lastTickBucket = -1;

    function animate(now) {
      const t = Math.min(1, (now - startTs) / duration);
      // Smooth ease-out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      state.spin.angle = startAngle + (targetAngle - startAngle) * eased;
      drawWheel();

      // Pointer tick feedback per slice passing top (-PI/2)
      const normalized = ((-Math.PI / 2 - state.spin.angle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      const bucket = Math.floor(normalized / sliceArc);
      if (bucket !== lastTickBucket) {
        lastTickBucket = bucket;
        if (t < 0.96) sfx.tick();
        if (pointer) {
          pointer.classList.remove("tick");
          void pointer.offsetWidth;
          pointer.classList.add("tick");
        }
      }

      if (t < 1) {
        requestAnimationFrame(animate);
      } else {
        state.spin.spinning = false;
        state.spin.selectedIndex = bucket % state.spin.slices.length;
        sfx.fanfare();
        burstConfetti(40);
        renderSpinGame();
      }
    }

    requestAnimationFrame(animate);
  }

  // ----------------------------------------------------------
  // GAME 2: EMOJI GUESS
  // ----------------------------------------------------------
  function loadNextEmoji() {
    const { item } = drawFromDeck("emoji");
    state.emoji = {
      item,
      choices: shuffle(item.choices),
      answered: false,
      picked: null,
      hintShown: false,
      revealed: false
    };
    renderEmojiGame();
  }

  function renderEmojiGame() {
    const { item, choices, answered, picked, hintShown, revealed } = state.emoji;
    const total = DATA.emoji.length;
    const num = state.playedCounts.emoji;

    el.stageCard.innerHTML = `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <span class="stage-header-badge" style="background: var(--lavender);">🤔 Emoji Guess</span>
        <span class="progress-counter">Puzzle ${num} / ${total}</span>
      </div>

      <div class="emoji-stage-box text-center mb-4">
        <span class="game-count-pill d-inline-block mb-2">${escapeHtml(item.category)}</span>
        <div class="emoji-clue mb-2" role="img" aria-label="Emoji puzzle">${item.emojis}</div>
        <p class="mb-0" style="color: var(--ink-soft);">What does this emoji combo stand for?</p>
      </div>

      ${hintShown ? `<div class="hint-box text-center mb-3">💡 <strong>Hint:</strong> ${escapeHtml(item.hint)}</div>` : ""}

      <div class="row g-3 mb-3">
        ${choices
          .map(
            (choice, idx) => `
          <div class="col-12 col-md-6">
            <button
              class="choice-btn ${
                revealed && choice === item.answer ? "choice-correct" : ""
              } ${
                revealed && choice === picked && choice !== item.answer ? "choice-wrong" : ""
              } ${
                revealed && choice !== item.answer && choice !== picked ? "choice-dim" : ""
              }"
              data-choice="${idx}"
              type="button"
              ${answered || revealed ? "disabled" : ""}
            >
              ${escapeHtml(choice)}
            </button>
          </div>
        `
          )
          .join("")}
      </div>

      ${
        revealed || answered
          ? `<div class="answer-banner text-center mb-3">🎉 Answer: ${escapeHtml(item.answer)}</div>`
          : ""
      }

      <div class="d-flex flex-wrap justify-content-center gap-2">
        <button id="emojiHintBtn" class="btn-kawaii btn-yellow btn-sm-kawaii" type="button" ${hintShown || revealed ? "disabled" : ""}>
          💡 Hint
        </button>
        <button id="emojiRevealBtn" class="btn-kawaii btn-sky btn-sm-kawaii" type="button" ${revealed || answered ? "disabled" : ""}>
          👀 Reveal Answer
        </button>
        <button id="emojiNextBtn" class="btn-kawaii btn-lavender" type="button">
          Next Puzzle →
        </button>
      </div>
    `;

    el.stageCard.querySelectorAll(".choice-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (state.emoji.answered) return;
        const picked = state.emoji.choices[Number(btn.dataset.choice)];
        const isCorrect = picked === item.answer;
        state.emoji.answered = true;
        state.emoji.picked = picked;
        state.emoji.revealed = true;

        if (isCorrect) {
          btn.classList.add("choice-correct");
          sfx.correct();
          burstConfetti(75);
          addScore(1, "solo");
          recordStreak(true);
          showToast("Nailed it! +1 point ⭐");
        } else {
          btn.classList.add("choice-wrong");
          sfx.wrong();
          recordStreak(false);
          showToast(`Ooh, close! It was "${item.answer}".`);
        }

        // Disable all & highlight answer cleanly without losing wrong shake animation
        el.stageCard.querySelectorAll(".choice-btn").forEach((other) => {
          other.disabled = true;
          const text = state.emoji.choices[Number(other.dataset.choice)];
          if (text === item.answer) {
            other.classList.add("choice-correct");
          } else if (other !== btn) {
            other.classList.add("choice-dim");
          }
        });

        setTimeout(() => {
          if (state.currentGame === "emoji" && state.emoji.item === item) {
            renderEmojiGame();
          }
        }, 480);
      });
    });

    document.getElementById("emojiHintBtn").addEventListener("click", () => {
      sfx.pop();
      state.emoji.hintShown = true;
      renderEmojiGame();
    });

    document.getElementById("emojiRevealBtn").addEventListener("click", () => {
      sfx.pop();
      state.emoji.revealed = true;
      state.emoji.answered = true;
      renderEmojiGame();
    });

    document.getElementById("emojiNextBtn").addEventListener("click", () => {
      sfx.pop();
      loadNextEmoji();
    });
  }

  // ----------------------------------------------------------
  // GAME 3: THIS OR THAT (Live Group Vote Counter!)
  // ----------------------------------------------------------
  function loadNextThisOrThat() {
    const { item } = drawFromDeck("thisOrThat");
    state.thisOrThat = { item, votesA: 0, votesB: 0 };
    renderThisOrThatGame();
  }

  function renderThisOrThatGame() {
    const { item, votesA, votesB } = state.thisOrThat;
    const totalVotes = votesA + votesB;
    const pctA = totalVotes > 0 ? Math.round((votesA / totalVotes) * 100) : 50;
    const pctB = totalVotes > 0 ? 100 - pctA : 50;

    el.stageCard.innerHTML = `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <span class="stage-header-badge" style="background: var(--mint);">⚖️ This or That</span>
        <span class="progress-counter">${escapeHtml(item.category)} • ${state.playedCounts.thisOrThat} / ${DATA.thisOrThat.length}</span>
      </div>

      <h3 class="prompt-headline text-center mb-3">Tap to cast live votes!</h3>

      <div class="row g-3 align-items-stretch mb-3">
        <div class="col-12 col-md-5">
          <button id="voteABtn" class="vote-card vote-card-a" type="button">
            <span class="vote-emoji" aria-hidden="true">${item.a.emoji}</span>
            <span class="vote-label">${escapeHtml(item.a.label)}</span>
            <span class="vote-count-badge">${votesA} vote${votesA === 1 ? "" : "s"}${totalVotes ? ` (${pctA}%)` : ""}</span>
          </button>
        </div>

        <div class="col-12 col-md-2 d-flex align-items-center justify-content-center py-1">
          <span class="vs-pill">OR</span>
        </div>

        <div class="col-12 col-md-5">
          <button id="voteBBtn" class="vote-card vote-card-b" type="button">
            <span class="vote-emoji" aria-hidden="true">${item.b.emoji}</span>
            <span class="vote-label">${escapeHtml(item.b.label)}</span>
            <span class="vote-count-badge">${votesB} vote${votesB === 1 ? "" : "s"}${totalVotes ? ` (${pctB}%)` : ""}</span>
          </button>
        </div>
      </div>

      <div class="split-bar mb-3" aria-label="Vote split">
        <div class="split-a" style="width: ${pctA}%;"></div>
        <div class="split-b" style="width: ${pctB}%;"></div>
      </div>

      <div class="followup-box text-center mb-3">
        💬 <strong>Spark:</strong> ${escapeHtml(item.followUp)}
      </div>

      <div class="d-flex flex-wrap justify-content-center gap-2">
        <button id="totResetVotesBtn" class="btn-kawaii btn-white btn-sm-kawaii" type="button" ${totalVotes === 0 ? "disabled" : ""}>
          ↺ Clear Votes
        </button>
        <button id="totNextBtn" class="btn-kawaii btn-mint" type="button">
          Next Dilemma →
        </button>
      </div>
    `;

    document.getElementById("voteABtn").addEventListener("click", () => {
      sfx.pop();
      state.thisOrThat.votesA += 1;
      if (state.thisOrThat.votesA + state.thisOrThat.votesB === 1) {
        addScore(1, "solo");
      }
      renderThisOrThatGame();
    });

    document.getElementById("voteBBtn").addEventListener("click", () => {
      sfx.pop();
      state.thisOrThat.votesB += 1;
      if (state.thisOrThat.votesA + state.thisOrThat.votesB === 1) {
        addScore(1, "solo");
      }
      renderThisOrThatGame();
    });

    document.getElementById("totResetVotesBtn").addEventListener("click", () => {
      sfx.pop();
      state.thisOrThat.votesA = 0;
      state.thisOrThat.votesB = 0;
      renderThisOrThatGame();
    });

    document.getElementById("totNextBtn").addEventListener("click", () => {
      sfx.pop();
      loadNextThisOrThat();
    });
  }

  // ----------------------------------------------------------
  // GAME 4: WORD RUSH (Category + Secret Letter Speed Round!)
  // ----------------------------------------------------------
  function loadNextWordRush() {
    const { item } = drawFromDeck("wordRush");
    state.wordRush = {
      item,
      roundWords: 0,
      examplesShown: false
    };
    renderWordRushGame();
  }

  function renderWordRushGame() {
    const { item, roundWords, examplesShown } = state.wordRush;
    const diffClass =
      item.difficulty === "Easy"
        ? "diff-easy"
        : item.difficulty === "Medium"
        ? "diff-medium"
        : "diff-wild";

    el.stageCard.innerHTML = `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <span class="stage-header-badge" style="background: var(--yellow);">⚡ Word Rush</span>
        <div class="d-flex align-items-center gap-2">
          <span class="diff-pill ${diffClass}">${escapeHtml(item.difficulty)}</span>
          <span class="progress-counter">Round ${state.playedCounts.wordRush} / ${DATA.wordRush.length}</span>
        </div>
      </div>

      <div class="rush-stage text-center mb-4">
        <p class="mb-2 text-uppercase fw-bold" style="color: var(--ink-soft); letter-spacing: 0.06em;">
          Shout out words in this category starting with...
        </p>
        <div class="my-3">
          <span class="letter-badge">${escapeHtml(item.letter)}</span>
        </div>
        <h3 class="prompt-headline mb-3">${escapeHtml(item.category)}</h3>

        <div class="rush-counter-box">
          <span style="font-size: 1.4rem;">🗣️</span>
          <span class="rush-counter-num">${roundWords}</span>
          <span class="chip-label">word${roundWords === 1 ? "" : "s"} called</span>
        </div>
      </div>

      ${
        examplesShown
          ? `
            <div class="text-center mb-3">
              <div class="mb-1 fw-bold" style="color: var(--ink-soft);">Example answers:</div>
              ${item.examples.map((ex) => `<span class="example-chip">${escapeHtml(ex)}</span>`).join("")}
            </div>
          `
          : ""
      }

      <div class="d-flex flex-wrap justify-content-center gap-2">
        <button id="rushAddWordBtn" class="btn-kawaii btn-mint" type="button">
          ⚡ Got a Word! (+1)
        </button>
        <button id="rushStartTimerBtn" class="btn-kawaii btn-yellow" type="button">
          ⏱ ${state.timerRunning ? "Restart" : "Start"} 30s Rush
        </button>
        <button id="rushExamplesBtn" class="btn-kawaii btn-sky btn-sm-kawaii" type="button" ${examplesShown ? "disabled" : ""}>
          💡 Examples
        </button>
        <button id="rushNextBtn" class="btn-kawaii btn-pink" type="button">
          Next Round →
        </button>
      </div>
    `;

    document.getElementById("rushAddWordBtn").addEventListener("click", () => {
      sfx.correct();
      state.wordRush.roundWords += 1;
      addScore(1, "solo");
      if (state.wordRush.roundWords % 5 === 0) {
        burstConfetti(50);
        showToast(`🔥 ${state.wordRush.roundWords} words! Unstoppable!`);
      }
      renderWordRushGame();
    });

    document.getElementById("rushStartTimerBtn").addEventListener("click", () => {
      sfx.pop();
      setTimerDuration(30, true);
      renderWordRushGame();
    });

    document.getElementById("rushExamplesBtn").addEventListener("click", () => {
      sfx.pop();
      state.wordRush.examplesShown = true;
      renderWordRushGame();
    });

    document.getElementById("rushNextBtn").addEventListener("click", () => {
      sfx.pop();
      loadNextWordRush();
    });
  }

  // ----------------------------------------------------------
  // Wire Global Controls & Events
  // ----------------------------------------------------------
  function bindEvents() {
    el.brandHomeBtn.addEventListener("click", () => {
      sfx.pop();
      goHome();
    });

    el.backToMenuBtn.addEventListener("click", () => {
      sfx.pop();
      goHome();
    });

    el.generateGlobalBtn.addEventListener("click", generateRandomActivity);

    // Game Cards & Switcher Tabs
    document.querySelectorAll("[data-game]").forEach((btn) => {
      btn.addEventListener("click", () => {
        sfx.pop();
        openGame(btn.dataset.game, false);
      });
    });

    // Score buttons
    el.scorePlusBtn.addEventListener("click", () => {
      sfx.correct();
      addScore(1, "solo");
    });
    el.scoreMinusBtn.addEventListener("click", () => {
      sfx.pop();
      addScore(-1, "solo");
    });
    el.teamAPlusBtn.addEventListener("click", () => {
      sfx.correct();
      addScore(1, "A");
    });
    el.teamBPlusBtn.addEventListener("click", () => {
      sfx.correct();
      addScore(1, "B");
    });

    // Mode toggles
    el.modeToggleBtn.addEventListener("click", () => {
      sfx.pop();
      state.teamMode = !state.teamMode;
      renderScores();
      showToast(state.teamMode ? "2-Team mode ON: Peach vs Mint! 🍑🍵" : "Solo / Group score mode ON ⭐");
    });

    el.projectorToggleBtn.addEventListener("click", () => {
      sfx.pop();
      state.projectorMode = !state.projectorMode;
      document.body.classList.toggle("projector-mode", state.projectorMode);
      el.projectorToggleBtn.classList.toggle("active-toggle", state.projectorMode);
      el.projectorToggleBtn.setAttribute("aria-pressed", String(state.projectorMode));
      showToast(state.projectorMode ? "📺 Projector Mode ON — Big & crisp!" : "Projector Mode OFF");
    });

    el.soundToggleBtn.addEventListener("click", () => {
      state.soundOn = !state.soundOn;
      el.soundIcon.textContent = state.soundOn ? "🔊" : "🔇";
      el.soundToggleBtn.setAttribute("aria-pressed", String(state.soundOn));
      if (state.soundOn) sfx.pop();
      showToast(state.soundOn ? "Sound ON 🔊" : "Sound muted 🔇");
    });

    // Timer controls
    el.timerToggleBtn.addEventListener("click", toggleTimer);
    el.timerResetBtn.addEventListener("click", resetTimer);
    document.querySelectorAll(".preset-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        sfx.pop();
        setTimerDuration(Number(pill.dataset.seconds), false);
      });
    });

    // Reset modal actions
    el.openResetBtn.addEventListener("click", () => {
      sfx.pop();
      if (resetModal) {
        resetModal.show();
      } else {
        resetEverything();
      }
    });

    el.resetScoresOnlyBtn.addEventListener("click", () => {
      sfx.pop();
      state.soloScore = 0;
      state.teamAScore = 0;
      state.teamBScore = 0;
      state.streak = 0;
      renderScores();
      if (resetModal) resetModal.hide();
      showToast("Scores & streak reset to 0 ⭐");
    });

    el.resetDecksOnlyBtn.addEventListener("click", () => {
      sfx.pop();
      GAME_KEYS.forEach(refillDeck);
      if (state.currentGame === "spin") {
        buildWheelSlices();
        state.spin.selectedIndex = null;
        renderSpinGame();
      } else if (state.currentGame) {
        openGame(state.currentGame, false);
      }
      if (resetModal) resetModal.hide();
      showToast("All 4 question decks reshuffled! 🃏");
    });

    el.resetAllBtn.addEventListener("click", () => {
      resetEverything();
      if (resetModal) resetModal.hide();
    });

    // Keyboard shortcuts for effortless projector hosting
    document.addEventListener("keydown", (e) => {
      if (["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;
      const key = e.key.toLowerCase();

      if (key === "g") {
        generateRandomActivity();
      } else if (key === "p") {
        el.projectorToggleBtn.click();
      } else if (key === "m") {
        el.soundToggleBtn.click();
      } else if (key === "r") {
        resetTimer();
      } else if (key === "escape" && state.currentGame) {
        goHome();
      } else if (key === "n" && state.currentGame) {
        if (state.currentGame === "spin") spinWheel();
        if (state.currentGame === "emoji") loadNextEmoji();
        if (state.currentGame === "thisOrThat") loadNextThisOrThat();
        if (state.currentGame === "wordRush") loadNextWordRush();
      } else if (e.code === "Space" && e.target === document.body) {
        e.preventDefault();
        toggleTimer();
      }
    });

    window.addEventListener("resize", resizeConfetti);
  }

  function resetEverything() {
    sfx.pop();
    state.soloScore = 0;
    state.teamAScore = 0;
    state.teamBScore = 0;
    state.streak = 0;
    state.spin.selectedIndex = null;
    GAME_KEYS.forEach(refillDeck);
    buildWheelSlices();
    setTimerDuration(30, false);
    renderScores();
    goHome();
    showToast("All sparkling clean and reset! ✨");
  }

  // ----------------------------------------------------------
  // Init
  // ----------------------------------------------------------
  function init() {
    GAME_KEYS.forEach(refillDeck);
    buildWheelSlices();
    resizeConfetti();
    renderScores();
    renderTimer();
    bindEvents();
  }

  init();
})();
