/**
 * AI for Kids (aiforkids.lk) — Lazy-Loaded 5-Game Interactive AI Playground
 * Zero external dependencies · 0% CPU when closed · Bilingual EN / සිං
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'afk_games_best_v1';
  let activeCleanup = null;
  let currentGameId = null;
  let muted = false;
  let audioCtx = null;

  function lang() {
    return document.documentElement.lang === 'si' ? 'si' : 'en';
  }

  function isSi() {
    return lang() === 'si';
  }

  function playTone(freq, dur, type, vol) {
    if (muted) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(vol || 0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + (dur || 0.14));
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + (dur || 0.14));
    } catch (_) {}
  }

  function sfxGood() {
    playTone(580, 0.11, 'triangle', 0.08);
    setTimeout(() => playTone(860, 0.14, 'triangle', 0.07), 55);
  }
  function sfxBad() {
    playTone(190, 0.2, 'sawtooth', 0.07);
  }
  function sfxWin() {
    [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => playTone(f, 0.16, 'triangle', 0.08), i * 80));
  }

  function getBestMap() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch (_) { return {}; }
  }

  function saveBest(gameId, scoreVal) {
    const map = getBestMap();
    const num = Number(scoreVal) || 0;
    if (map[gameId] == null || num > Number(map[gameId])) {
      map[gameId] = num;
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(map)); } catch (_) {}
      window.dispatchEvent(new Event('afk-games-score'));
    }
    return map[gameId];
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  const GAME_META = [
    { id: 'safety-shield', en: '1. Safety Shield', si: '1. Safety Shield' },
    { id: 'train-bot', en: '2. Train AI Bot', si: '2. Train AI Bot' },
    { id: 'prompt-lab', en: '3. Prompt Lab', si: '3. Prompt Lab' },
    { id: 'prompt-catcher', en: '4. Prompt Catcher', si: '4. Prompt Catcher' },
    { id: 'glitch-hunter', en: '5. Glitch Hunter', si: '5. Glitch Hunter' },
  ];

  function cleanupActive() {
    if (typeof activeCleanup === 'function') {
      try { activeCleanup(); } catch (_) {}
    }
    activeCleanup = null;
  }

  function closeModal() {
    cleanupActive();
    currentGameId = null;
    const modal = document.getElementById('afk-game-modal');
    if (modal) {
      modal.classList.add('hidden');
      modal.innerHTML = '';
    }
    document.body.style.overflow = '';
  }

  function openGame(gameId) {
    const modal = document.getElementById('afk-game-modal');
    if (!modal) return;
    cleanupActive();
    currentGameId = gameId || 'safety-shield';
    const meta = GAME_META.find((g) => g.id === currentGameId) || GAME_META[0];

    modal.innerHTML = `
      <div class="afk-game-shell">
        <div class="afk-game-header">
          <div class="afk-game-title-wrap">
            <span class="afk-stat-pill purple">AI Game Lab</span>
            <h3 id="afk-g-title">${esc(isSi() ? meta.si : meta.en)}</h3>
          </div>
          <div class="afk-game-controls">
            <button type="button" class="afk-g-iconbtn" id="afk-g-mute" title="Toggle sound">${muted ? '🔇' : '🔊'}</button>
            <button type="button" class="afk-g-iconbtn afk-g-close" id="afk-g-close" aria-label="Close game">×</button>
          </div>
        </div>
        <div class="afk-game-tabs" role="tablist">
          ${GAME_META.map((g) => `<button type="button" class="afk-game-tab${g.id === currentGameId ? ' active' : ''}" data-switch-game="${g.id}">${esc(isSi() ? g.si : g.en)}</button>`).join('')}
        </div>
        <div class="afk-game-body" id="afk-game-stage"></div>
      </div>
    `;

    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';

    document.getElementById('afk-g-close').addEventListener('click', closeModal);
    document.getElementById('afk-g-mute').addEventListener('click', function () {
      muted = !muted;
      this.textContent = muted ? '🔇' : '🔊';
    });
    modal.querySelectorAll('[data-switch-game]').forEach((btn) => {
      btn.addEventListener('click', () => openGame(btn.getAttribute('data-switch-game')));
    });

    const stage = document.getElementById('afk-game-stage');
    if (currentGameId === 'safety-shield') mountSafetyShield(stage);
    else if (currentGameId === 'train-bot') mountTrainBot(stage);
    else if (currentGameId === 'prompt-lab') mountPromptLab(stage);
    else if (currentGameId === 'prompt-catcher') mountPromptCatcher(stage);
    else if (currentGameId === 'glitch-hunter') mountGlitchHunter(stage);
  }

  /* ========================================================================
     GAME 1: AI SAFETY SHIELD (60 FPS Canvas Reflex Arcade)
     ======================================================================== */
  function mountSafetyShield(stage) {
    const si = isSi();
    stage.innerHTML = `
      <div class="afk-hud">
        <div class="afk-hud-group">
          <span class="afk-stat-pill purple">${si ? 'ලකුණු' : 'Score'}: <strong id="ss-score">0</strong></span>
          <span class="afk-stat-pill teal">Combo: <strong id="ss-combo">1x</strong></span>
          <span class="afk-stat-pill danger">${si ? 'ජීවිත' : 'Hearts'}: <strong id="ss-hearts">❤️❤️❤️</strong></span>
        </div>
        <span class="afk-stat-pill">${si ? 'ඉහළම' : 'Best'}: <strong id="ss-best">${getBestMap()['safety-shield'] || 0}</strong></span>
      </div>
      <p class="afk-rule-tip">
        ${si
          ? '🔴 <strong>පුද්ගලික තොරතුරු (Home Address, Password, Phone)</strong> AI එකට යන්න කලින් <strong>Tap/Click කරලා block කරන්න</strong>! 🟢 <strong>ආරක්ෂිත පාඩම් prompts</strong> වලට යන්න දෙන්න!'
          : '🔴 <strong>Tap/Click RED private info bubbles</strong> (Address, Password, Phone) to zap them before they hit the AI Chat! 🟢 Let <strong>GREEN safe study prompts</strong> pass safely!'}
      </p>
      <div class="afk-canvas-wrap">
        <canvas id="ss-canvas" width="800" height="440"></canvas>
        <div class="afk-canvas-overlay" id="ss-overlay">
          <span class="afk-overlay-badge">${si ? 'රන් ආරක්ෂක නීතිය 01' : 'Golden Safety Rule 01'}</span>
          <h4 id="ss-ov-title">${si ? 'AI Safety Shield ආරම්භ කරන්න!' : 'Protect the AI Chat Portal!'}</h4>
          <p id="ss-ov-desc">${si ? 'පුද්ගලික තොරතුරු Tap කරලා zap කරන්න. පාඩම් ප්‍රශ්න ආරක්ෂිතව AI Core එකට යන්න දෙන්න.' : 'Tap red private-data orbs to destroy them with your laser shield. Do NOT zap green study prompts!'}</p>
          <button type="button" class="afk-play-cta" id="ss-start">${si ? 'සෙල්ලම් කරන්න ▶' : 'Start Game ▶'}</button>
        </div>
      </div>
    `;

    const canvas = document.getElementById('ss-canvas');
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const CORE_X = W / 2;
    const CORE_Y = H - 36;

    const UNSAFE_LABELS = si
      ? ['නිවසේ ලිපිනය', 'Password එක', 'දුරකථන අංකය', 'පවුලේ Photo', 'Bank PIN', 'පාසල් ID අංකය', 'රහස් OTP']
      : ['Home Address', 'My Password', 'Phone Number', 'Family Photo', 'Bank PIN', 'School ID #', 'Secret OTP'];
    const SAFE_LABELS = si
      ? ['ගුරුත්වාකර්ෂණය?', 'ගණිත පාඩමක්', 'විද්‍යා සටහනක්', 'ඉංග්‍රීසි රචනා', 'ඉතිහාස කරුණු', 'කවියක් ලියන්න']
      : ['Explain Gravity', 'Maths Steps', 'Science Summary', 'Essay Outline', 'History Facts', 'Write a Poem'];

    let running = false;
    let rafId = null;
    let score = 0;
    let combo = 1;
    let hearts = 3;
    let orbs = [];
    let lasers = [];
    let particles = [];
    let floatTexts = [];
    let spawnTimer = 0;
    let lastTime = 0;
    let elapsed = 0;

    function updateHud() {
      const sc = document.getElementById('ss-score');
      const cb = document.getElementById('ss-combo');
      const ht = document.getElementById('ss-hearts');
      const bs = document.getElementById('ss-best');
      if (sc) sc.textContent = score;
      if (cb) cb.textContent = combo + 'x';
      if (ht) ht.textContent = '❤️'.repeat(Math.max(0, hearts)) || '💔';
      if (bs) bs.textContent = saveBest('safety-shield', score);
    }

    function burst(x, y, color) {
      for (let i = 0; i < 14; i++) {
        const a = (Math.PI * 2 * i) / 14 + Math.random() * 0.3;
        const sp = 2 + Math.random() * 4;
        particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 3 + Math.random() * 3, color, life: 1 });
      }
    }

    function spawnOrb() {
      const unsafe = Math.random() < 0.56;
      const pool = unsafe ? UNSAFE_LABELS : SAFE_LABELS;
      const label = pool[Math.floor(Math.random() * pool.length)];
      const speed = 58 + Math.min(95, elapsed * 2.1) + Math.random() * 24;
      const x = 90 + Math.random() * (W - 180);
      orbs.push({ x, y: -28, r: 44, label, unsafe, speed, wobble: Math.random() * Math.PI * 2 });
    }

    function endGame() {
      running = false;
      const best = saveBest('safety-shield', score);
      const ov = document.getElementById('ss-overlay');
      document.getElementById('ss-ov-title').textContent = (si ? 'ක්‍රීඩාව අවසන්! ලකුණු: ' : 'Game Over! Score: ') + score;
      document.getElementById('ss-ov-desc').textContent = (si ? 'ඔබේ ඉහළම ලකුණු: ' : 'Your Best Score: ') + best + (si ? ' · නැවත උත්සාහ කරලා තව ඉහළට යන්න!' : ' · Play again to beat your Safety Guardian record!');
      document.getElementById('ss-start').textContent = si ? 'නැවත සෙල්ලම් කරන්න ↻' : 'Play Again ↻';
      ov.classList.remove('hidden');
    }

    function startGame() {
      score = 0; combo = 1; hearts = 3; elapsed = 0; spawnTimer = 0.2;
      orbs = []; lasers = []; particles = []; floatTexts = [];
      updateHud();
      document.getElementById('ss-overlay').classList.add('hidden');
      running = true;
      lastTime = performance.now();
      rafId = requestAnimationFrame(loop);
    }

    function handlePointer(e) {
      if (!running) return;
      const rect = canvas.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / rect.width) * W;
      const py = ((e.clientY - rect.top) / rect.height) * H;
      for (let i = orbs.length - 1; i >= 0; i--) {
        const o = orbs[i];
        const dx = px - o.x;
        const dy = py - o.y;
        if (dx * dx + dy * dy <= (o.r + 14) * (o.r + 14)) {
          lasers.push({ x1: CORE_X, y1: CORE_Y - 12, x2: o.x, y2: o.y, color: o.unsafe ? '#38B4B2' : '#FB7185', life: 1 });
          if (o.unsafe) {
            const pts = 15 * combo;
            score += pts;
            combo = Math.min(5, combo + 1);
            burst(o.x, o.y, '#38B4B2');
            floatTexts.push({ x: o.x, y: o.y, txt: '+' + pts + ' BLOCKED!', color: '#7CF7F0', life: 1 });
            sfxGood();
          } else {
            hearts -= 1;
            combo = 1;
            burst(o.x, o.y, '#FB7185');
            floatTexts.push({ x: o.x, y: o.y, txt: si ? 'ආරක්ෂිත එකක්!' : 'That was SAFE!', color: '#FDA4AF', life: 1 });
            sfxBad();
          }
          orbs.splice(i, 1);
          updateHud();
          if (hearts <= 0) endGame();
          return;
        }
      }
    }

    function drawBg() {
      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 1;
      for (let x = 0; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

      // AI Chat Core Dock
      ctx.save();
      ctx.beginPath();
      ctx.arc(CORE_X, CORE_Y + 12, 82, Math.PI, 0);
      ctx.fillStyle = 'rgba(56, 180, 178, 0.16)';
      ctx.fill();
      ctx.strokeStyle = '#38B4B2';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 13px Poppins, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('AI CHAT CORE', CORE_X, CORE_Y + 2);
      ctx.restore();
    }

    function loop(ts) {
      if (!running) return;
      const dt = Math.min(0.05, (ts - lastTime) / 1000);
      lastTime = ts;
      elapsed += dt;
      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnOrb();
        spawnTimer = Math.max(0.62, 1.48 - elapsed * 0.018);
      }

      drawBg();

      for (let i = orbs.length - 1; i >= 0; i--) {
        const o = orbs[i];
        o.y += o.speed * dt;
        o.x += Math.sin(elapsed * 2.2 + o.wobble) * 18 * dt;

        // Draw orb pill
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(o.x - 68, o.y - 22, 136, 44, 22);
        ctx.fillStyle = o.unsafe ? 'rgba(225, 29, 72, 0.92)' : 'rgba(16, 185, 129, 0.92)';
        ctx.fill();
        ctx.strokeStyle = o.unsafe ? '#FDA4AF' : '#A7F3D0';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '600 12.5px "Noto Sans Sinhala", Poppins, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText((o.unsafe ? '🔒 ' : '✨ ') + o.label, o.x, o.y);
        ctx.restore();

        if (o.y >= H - 48) {
          if (o.unsafe) {
            hearts -= 1;
            combo = 1;
            burst(o.x, H - 44, '#FB7185');
            floatTexts.push({ x: o.x, y: H - 64, txt: si ? 'පුද්ගලික දත්ත ගියා!' : 'PRIVATE DATA LEAKED!', color: '#FDA4AF', life: 1 });
            sfxBad();
          } else {
            score += 10;
            burst(o.x, H - 44, '#34D399');
            floatTexts.push({ x: o.x, y: H - 64, txt: '+10 SAFE ✓', color: '#6EE7B7', life: 1 });
            sfxGood();
          }
          orbs.splice(i, 1);
          updateHud();
          if (hearts <= 0) { endGame(); return; }
        }
      }

      for (let i = lasers.length - 1; i >= 0; i--) {
        const l = lasers[i];
        l.life -= dt * 4.5;
        if (l.life <= 0) { lasers.splice(i, 1); continue; }
        ctx.save();
        ctx.strokeStyle = l.color;
        ctx.globalAlpha = l.life;
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(l.x1, l.y1); ctx.lineTo(l.x2, l.y2); ctx.stroke();
        ctx.restore();
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx; p.y += p.vy; p.life -= dt * 2.2;
        if (p.life <= 0) { particles.splice(i, 1); continue; }
        ctx.save(); ctx.globalAlpha = p.life; ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }

      for (let i = floatTexts.length - 1; i >= 0; i--) {
        const ft = floatTexts[i];
        ft.y -= 36 * dt; ft.life -= dt * 1.4;
        if (ft.life <= 0) { floatTexts.splice(i, 1); continue; }
        ctx.save(); ctx.globalAlpha = ft.life; ctx.fillStyle = ft.color;
        ctx.font = '700 13px Poppins, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(ft.txt, ft.x, ft.y); ctx.restore();
      }

      rafId = requestAnimationFrame(loop);
    }

    drawBg();
    canvas.addEventListener('pointerdown', handlePointer);
    document.getElementById('ss-start').addEventListener('click', startGame);
    activeCleanup = () => {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointerdown', handlePointer);
    };
  }

  /* ========================================================================
     GAME 2: TRAIN YOUR OWN AI BOT! (Live Machine Learning Conveyor Game)
     ======================================================================== */
  function mountTrainBot(stage) {
    const si = isSi();
    const TRAIN_ITEMS = [
      { emoji: '🥤', en: 'Plastic Bottle', si: 'ප්ලාස්ටික් බෝතලය', truth: 'recycle' },
      { emoji: '🍌', en: 'Banana Peel', si: 'කෙසෙල් ලෙල්ල', truth: 'compost' },
      { emoji: '📰', en: 'Old Newspaper', si: 'පරණ පත්තරය', truth: 'recycle' },
      { emoji: '🍎', en: 'Apple Core', si: 'ඇපල් ලෙලි', truth: 'compost' },
      { emoji: '🥫', en: 'Metal Tin Can', si: 'ටින් කෑන් එක', truth: 'recycle' },
      { emoji: '🍂', en: 'Dry Leaves', si: 'වියළි කොළ', truth: 'compost' },
      { emoji: '📦', en: 'Cardboard Box', si: 'කාඩ්බෝඩ් පෙට්ටිය', truth: 'recycle' },
      { emoji: '🥕', en: 'Vegetable Peels', si: 'එළවළු කැබලි', truth: 'compost' },
    ];
    const TEST_ITEMS = [
      { emoji: '🧃', en: 'Juice Carton', si: 'බීම පෙට්ටිය', truth: 'recycle' },
      { emoji: '🍉', en: 'Watermelon Rind', si: 'කොමඩු ලෙල්ල', truth: 'compost' },
      { emoji: '🧴', en: 'Shampoo Bottle', si: 'ප්ලාස්ටික් බෝතල්', truth: 'recycle' },
      { emoji: '🥚', en: 'Eggshells', si: 'බිත්තර කටු', truth: 'compost' },
      { emoji: '📄', en: 'Notebook Paper', si: 'පරණ කඩදාසි', truth: 'recycle' },
      { emoji: '🍊', en: 'Orange Peel', si: 'දොඩම් ලෙල්ල', truth: 'compost' },
      { emoji: '🥫', en: 'Soda Can', si: 'බීම ටින් එක', truth: 'recycle' },
      { emoji: '🥬', en: 'Cabbage Leaves', si: 'ගෝවා කොළ', truth: 'compost' },
    ];

    let idx = 0;
    let correctTrain = 0;
    let testTimer = null;

    function renderTrainPhase() {
      const item = TRAIN_ITEMS[idx];
      stage.innerHTML = `
        <div class="afk-hud">
          <div class="afk-hud-group">
            <span class="afk-stat-pill purple">${si ? 'අදියර 1: AI පුහුණු කරන්න (Data → Learn)' : 'Phase 1: Feed Training Data (Data → Learn)'}</span>
            <span class="afk-stat-pill teal">${idx + 1} / ${TRAIN_ITEMS.length}</span>
          </div>
          <span class="afk-stat-pill">${si ? 'ඉහළම Accuracy' : 'Best Accuracy'}: <strong>${getBestMap()['train-bot'] || 0}%</strong></span>
        </div>
        <p class="afk-rule-tip">
          ${si
            ? 'ඔබ දෙන examples අනුවයි AI Bot ඉගෙන ගන්නේ! නිවැරදි bin එක තෝරන්න — වැරදි data දුන්නොත් AI Bot පිස්සු නටනවා!'
            : 'Your AI Bot learns directly from your labels! Sort these 8 examples accurately — messy data creates a confused bot!'}
        </p>
        <div class="train-item-card">
          <span class="train-progress">${si ? 'Bot එකට උගන්වන example #' : 'Training Example #'}${idx + 1}</span>
          <div class="train-emoji">${item.emoji}</div>
          <div class="train-item-name">${esc(si ? item.si : item.en)}</div>
          <div class="train-btns">
            <button type="button" class="train-bin-btn recycle" data-bin="recycle">♻️ ${si ? 'ප්‍රතිචක්‍රීකරණ (Recycle)' : 'Recycle Bin'}</button>
            <button type="button" class="train-bin-btn trash" data-bin="compost">🌱 ${si ? 'කොම්පෝස්ට් (Compost)' : 'Organic / Compost'}</button>
          </div>
        </div>
      `;

      stage.querySelectorAll('[data-bin]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const choice = btn.getAttribute('data-bin');
          if (choice === item.truth) { correctTrain++; sfxGood(); }
          else { playTone(320, 0.12, 'triangle', 0.06); }
          idx++;
          if (idx < TRAIN_ITEMS.length) renderTrainPhase();
          else renderConveyorPhase();
        });
      });
    }

    function renderConveyorPhase() {
      const botSkill = correctTrain / TRAIN_ITEMS.length;
      let tIdx = 0;
      let botRight = 0;

      stage.innerHTML = `
        <div class="afk-hud">
          <div class="afk-hud-group">
            <span class="afk-stat-pill teal">${si ? 'අදියර 2: AI Bot වැඩ කරන හැටි බලන්න!' : 'Phase 2: Live AI Conveyor Test!'}</span>
            <span class="afk-stat-pill purple">${si ? 'පුහුණු දත්ත ගුණාත්මකභාවය' : 'Training Data Quality'}: <strong>${Math.round(botSkill * 100)}%</strong></span>
          </div>
          <span class="afk-stat-pill" id="tb-live-acc">Accuracy: <strong>0%</strong></span>
        </div>
        <div class="conveyor-box">
          <div class="conveyor-track">
            <div class="belt-bin">♻️<br>${si ? 'Recycle' : 'Recycle'}</div>
            <div class="bot-scanner">🤖 AI BOT SCANNING...</div>
            <div class="belt-item" id="tb-belt-item"><span class="emoji">⚡</span><span class="lbl">${si ? 'සූදානම්...' : 'Starting...'}</span></div>
            <div class="belt-bin">🌱<br>${si ? 'Compost' : 'Compost'}</div>
          </div>
          <div class="train-log" id="tb-log">${si ? 'AI Bot නව items පරීක්ෂා කරමින් සිටී...' : 'Watch your trained AI Bot sort 8 brand-new items!'}</div>
          <div style="display:flex;justify-content:center;gap:10px;" id="tb-actions"></div>
        </div>
      `;

      function stepTest() {
        if (tIdx >= TEST_ITEMS.length) {
          const finalAcc = Math.round((botRight / TEST_ITEMS.length) * 100);
          saveBest('train-bot', finalAcc);
          if (finalAcc >= 75) sfxWin(); else sfxBad();
          const log = document.getElementById('tb-log');
          if (log) {
            log.textContent = finalAcc >= 85
              ? (si ? `🏆 නියමයි! Clean Data නිසා ඔබේ AI Bot ${finalAcc}% නිවැරදිව sort කළා!` : `🏆 Awesome! Clean training data gave your AI Bot ${finalAcc}% accuracy!`)
              : (si ? `🤪 AI Bot පැටලුණා (${finalAcc}%)! වැරදි training data දුන්නම AI වැරදි කරනවා (Garbage In = Garbage Out).` : `🤪 Confused Bot (${finalAcc}%)! Messy training data makes AI make mistakes — try retraining cleanly!`);
          }
          const acts = document.getElementById('tb-actions');
          if (acts) {
            acts.innerHTML = `<button type="button" class="afk-play-cta" id="tb-retrain">${si ? 'නැවත AI Bot පුහුණු කරන්න ↻' : 'Retrain AI Bot ↻'}</button>`;
            document.getElementById('tb-retrain').addEventListener('click', () => {
              idx = 0; correctTrain = 0; renderTrainPhase();
            });
          }
          return;
        }

        const cur = TEST_ITEMS[tIdx];
        const predictedCorrect = Math.random() < Math.max(0.15, botSkill);
        const predictedBin = predictedCorrect ? cur.truth : (cur.truth === 'recycle' ? 'compost' : 'recycle');
        if (predictedCorrect) { botRight++; sfxGood(); } else { sfxBad(); }

        const itemEl = document.getElementById('tb-belt-item');
        const logEl = document.getElementById('tb-log');
        const accEl = document.getElementById('tb-live-acc');

        if (itemEl) {
          itemEl.style.transform = 'translate(-50%, -50%)';
          itemEl.innerHTML = `<span class="emoji">${cur.emoji}</span><span class="lbl">${esc(si ? cur.si : cur.en)}</span>`;
          setTimeout(() => {
            if (!itemEl) return;
            itemEl.style.transform = predictedBin === 'recycle' ? 'translate(-220%, -50%)' : 'translate(120%, -50%)';
          }, 260);
        }
        if (logEl) {
          logEl.textContent = predictedCorrect
            ? `✓ ${si ? cur.si : cur.en} → ${predictedBin === 'recycle' ? '♻️ Recycle' : '🌱 Compost'}`
            : `✕ ${si ? cur.si : cur.en} → ${si ? 'වැරදි bin එකට දැම්මා!' : 'Sorted to WRONG bin!'}`;
        }
        if (accEl) {
          const pct = Math.round((botRight / (tIdx + 1)) * 100);
          accEl.innerHTML = `Accuracy: <strong>${pct}%</strong>`;
        }

        tIdx++;
        testTimer = setTimeout(stepTest, 920);
      }

      testTimer = setTimeout(stepTest, 450);
    }

    renderTrainPhase();
    activeCleanup = () => { if (testTimer) clearTimeout(testTimer); };
  }

  /* ========================================================================
     GAME 3: PROMPT POWER-UP LAB (Live Canvas Transformation Sandbox)
     ======================================================================== */
  function mountPromptLab(stage) {
    const si = isSi();
    const SCENES = [
      {
        id: 'space',
        en: '🚀 Space Rocket',
        si: '🚀 අභ්‍යවකාශ රොකට්',
        baseEn: 'Draw a rocket.',
        baseSi: 'රොකට් එකක් අඳින්න.',
        partsEn: [
          'Create an educational poster of a futuristic rocket launching from Earth',
          'for a Grade 7 Science project',
          'with Saturn rings, orbiting satellite, and glowing thrusters',
          'in pastel purple & teal twilight lighting with twinkling stars',
          'labeled neatly with Boosters, Payload, and Orbit arrows.',
        ],
        partsSi: [
          'පෘථිවියෙන් ගුවන්ගත වන නවීන රොකට් එකක අධ්‍යාපනික චිත්‍රයක් සාදන්න',
          '7 ශ්‍රේණියේ විද්‍යා ව්‍යාපෘතියක් සඳහා',
          'සෙනසුරු වළලු, චන්ද්‍රිකාවක් සහ ගිනි සිළු සහිතව',
          'දම් සහ නිල් රාත්‍රී අහසේ දිදුලන තරු ආලෝකය සමඟ',
          'Boosters, Payload සහ Orbit කොටස් පැහැදිලිව නම් කරලා.',
        ],
      },
      {
        id: 'eco',
        en: '🌿 Eco-Smart City',
        si: '🌿 හරිත නගරය',
        baseEn: 'Draw a city.',
        baseSi: 'නගරයක් අඳින්න.',
        partsEn: [
          'Design a clean futuristic eco-smart city',
          'for a Grade 8 Geography presentation',
          'featuring solar rooftops, wind turbines, and green parks',
          'under a warm golden sunrise sky with soft pastel clouds',
          'arranged as a clear labeled diagram for students.',
        ],
        partsSi: [
          'පරිසර හිතකාමී නවීන හරිත නගරයක් නිර්මාණය කරන්න',
          '8 ශ්‍රේණියේ භූගෝල විද්‍යා ඉදිරිපත් කිරීමකට',
          'සූර්ය පැනල, සුළං ටර්බයින සහ හරිත උද්‍යාන සහිතව',
          'රන්වන් උදෑසන හිරු එළිය සහ මෘදු වලාකුළු සමඟ',
          'සිසුන්ට තේරෙන පැහැදිලි ලේබල් සහිත රූප සටහනක් ලෙස.',
        ],
      },
      {
        id: 'volcano',
        en: '🌋 Science Volcano',
        si: '🌋 ගිනි කන්ද',
        baseEn: 'Draw a volcano.',
        baseSi: 'ගිනි කන්දක් අඳින්න.',
        partsEn: [
          'Illustrate a cross-section of an active volcano',
          'for a Grade 6 Science revision sheet',
          'showing magma chamber, main vent, lava flow, and ash cloud',
          'using vivid glowing lava oranges against a cool twilight sky',
          'with 3 crisp study labels and arrows.',
        ],
        partsSi: [
          'සක්‍රීය ගිනි කන්දක හරස්කඩක් පැහැදිලිව අඳින්න',
          '6 ශ්‍රේණියේ විද්‍යා පුනරීක්ෂණ සටහනකට',
          'Magma chamber, vent, ලාවා ගලා යාම සහ අළු වලාකුළු සහිතව',
          'දිදුලන තැඹිලි ලාවා වර්ණ සහ සිසිල් අහස සමඟ',
          'පැහැදිලි විද්‍යාත්මක ලේබල් 3ක් සහ ඊතල සමඟ.',
        ],
      },
    ];

    const SWITCH_META = [
      { k: 'task', en: ['1. Clear Task', 'Specific action verb & subject'], si: ['1. පැහැදිලි Task', 'නිශ්චිත කාර්යය සඳහන් කිරීම'] },
      { k: 'ctx', en: ['2. Age & Context', 'Who is it for & why?'], si: ['2. Context සහ ශ්‍රේණිය', 'කාටද සහ කුමක් සඳහාද?'] },
      { k: 'det', en: ['3. Rich Details', 'Add key visual elements'], si: ['3. සවිස්තර අංග', 'වැදගත් කොටස් එකතු කිරීම'] },
      { k: 'lit', en: ['4. Colors & Lighting', 'Vibrant mood & animation'], si: ['4. වර්ණ සහ ආලෝකය', 'ආකර්ෂණීය වර්ණ සහ චලනය'] },
      { k: 'fmt', en: ['5. Clean Format', 'Study labels & callouts'], si: ['5. පිළිවෙළ Format', 'පැහැදිලි ලේබල් සහ සැකැස්ම'] },
    ];

    let sceneIdx = 0;
    const on = [false, false, false, false, false];
    let rafId = null;
    let t = 0;
    let confetti = [];
    let celebrated = false;

    stage.innerHTML = `
      <div class="afk-hud">
        <div class="afk-hud-group">
          <span class="afk-stat-pill purple">${si ? 'Prompt ලකුණු' : 'Prompt Score'}: <strong id="pl-score">1 / 5</strong></span>
          <span class="afk-stat-pill teal" id="pl-rank">${si ? 'දුර්වල Prompt' : 'Weak Doodle'}</span>
        </div>
        <div class="plab-scenes" style="margin:0;">
          ${SCENES.map((s, i) => `<button type="button" class="plab-scene-btn${i === 0 ? ' active' : ''}" data-pl-scene="${i}">${esc(si ? s.si : s.en)}</button>`).join('')}
        </div>
      </div>
      <div class="plab-grid">
        <div>
          <div class="afk-canvas-wrap" style="background:#FAF9FD;">
            <canvas id="pl-canvas" width="520" height="340" style="cursor:default;"></canvas>
          </div>
          <div class="plab-prompt-box" id="pl-prompt-text"></div>
        </div>
        <div class="plab-switches">
          ${SWITCH_META.map((sw, i) => `
            <button type="button" class="plab-switch" data-pl-sw="${i}">
              <div>
                <strong>${esc(si ? sw.si[0] : sw.en[0])}</strong>
                <small>${esc(si ? sw.si[1] : sw.en[1])}</small>
              </div>
              <span class="plab-toggle-pill"></span>
            </button>
          `).join('')}
        </div>
      </div>
    `;

    const canvas = document.getElementById('pl-canvas');
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;

    function updatePromptUI() {
      const sc = SCENES[sceneIdx];
      const count = on.filter(Boolean).length;
      const score = Math.min(5, Math.max(1, count === 0 ? 1 : count));
      document.getElementById('pl-score').textContent = (count === 5 ? '5 / 5' : (count === 0 ? '1 / 5' : count + ' / 5'));
      const rankEl = document.getElementById('pl-rank');
      if (count === 5) {
        rankEl.textContent = '🏆 PROMPT PRO!';
        saveBest('prompt-lab', 5);
        if (!celebrated) {
          celebrated = true;
          sfxWin();
          confetti = Array.from({ length: 42 }, () => ({
            x: Math.random() * W, y: -10 - Math.random() * 60,
            vx: (Math.random() - 0.5) * 2.5, vy: 2 + Math.random() * 3.5,
            c: ['#8C52FF', '#38B4B2', '#F59E0B', '#EC4899', '#10B981'][Math.floor(Math.random() * 5)],
          }));
        }
      } else {
        celebrated = false;
        rankEl.textContent = count >= 3 ? (si ? 'හොඳ Prompt එකක්!' : 'Getting Strong!') : (si ? 'දුර්වල Prompt' : 'Weak Doodle');
      }

      const parts = si ? sc.partsSi : sc.partsEn;
      const activeParts = parts.filter((_, i) => on[i]);
      const text = activeParts.length ? activeParts.join(', ') : (si ? sc.baseSi : sc.baseEn);
      document.getElementById('pl-prompt-text').innerHTML = `<strong>${si ? 'Live Prompt:' : 'Live Prompt:'}</strong> "${esc(text)}"`;
    }

    function drawScene() {
      t += 0.03;
      const hasTask = on[0], hasCtx = on[1], hasDet = on[2], hasLit = on[3], hasFmt = on[4];
      const count = on.filter(Boolean).length;
      const scId = SCENES[sceneIdx].id;

      ctx.clearRect(0, 0, W, H);

      // Background
      if (hasLit) {
        const g = ctx.createLinearGradient(0, 0, 0, H);
        if (scId === 'space') { g.addColorStop(0, '#130238'); g.addColorStop(1, '#2D146B'); }
        else if (scId === 'eco') { g.addColorStop(0, '#FFE4C4'); g.addColorStop(0.55, '#E4FBF8'); g.addColorStop(1, '#C5F2DC'); }
        else { g.addColorStop(0, '#1E1145'); g.addColorStop(0.65, '#4A1942'); g.addColorStop(1, '#2A1810'); }
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      } else {
        ctx.fillStyle = count === 0 ? '#F9F9FB' : '#F3F0FA';
        ctx.fillRect(0, 0, W, H);
      }

      if (count === 0) {
        // Deliberately goofy monochrome wobbly doodle
        ctx.strokeStyle = '#9A94AD';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 4]);
        ctx.strokeRect(180, 120, 160, 120);
        ctx.setLineDash([]);
        ctx.fillStyle = '#6E6885';
        ctx.font = '600 14px Poppins, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(si ? 'දුර්වල Prompt → අවුල් Doodle (1/5)' : 'Weak Prompt → Messy Doodle (1/5)', W / 2, 95);
        ctx.font = '40px serif';
        ctx.fillText(scId === 'space' ? '🚀?' : scId === 'eco' ? '🏠?' : '⛰️?', W / 2, 195);
        ctx.font = '500 12px Poppins, sans-serif';
        ctx.fillText(si ? 'දකුණු පැත්තේ Switches ON කරලා වෙනස බලන්න →' : 'Flip the Power-Up switches to transform this scene →', W / 2, 275);
      } else if (scId === 'space') {
        if (hasLit) {
          for (let i = 0; i < 34; i++) {
            const sx = (i * 73) % W;
            const sy = (i * 47) % (H - 40);
            ctx.fillStyle = `rgba(255,255,255,${0.35 + 0.5 * Math.abs(Math.sin(t + i))})`;
            ctx.beginPath(); ctx.arc(sx, sy, 1.5 + (i % 2), 0, Math.PI * 2); ctx.fill();
          }
        }
        if (hasDet) {
          // Planet + Saturn Ring
          ctx.fillStyle = hasLit ? '#8C52FF' : '#C5B8E8';
          ctx.beginPath(); ctx.arc(110, 96, 30, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = hasLit ? '#38B4B2' : '#9E95B8';
          ctx.lineWidth = 4;
          ctx.beginPath(); ctx.ellipse(110, 96, 52, 13, -0.25, 0, Math.PI * 2); ctx.stroke();
          // Orbiting satellite
          const ox = 390 + Math.cos(t) * 26;
          const oy = 86 + Math.sin(t) * 10;
          ctx.fillStyle = '#38B4B2'; ctx.fillRect(ox - 12, oy - 5, 24, 10);
        }
        // Rocket body (animated hover if lit/det)
        const ry = 178 + (hasLit ? Math.sin(t * 2.5) * 7 : 0);
        ctx.fillStyle = hasLit ? '#FFFFFF' : '#DCD7EB';
        ctx.strokeStyle = '#170044'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(W / 2, ry - 68); ctx.quadraticCurveTo(W / 2 + 34, ry - 15, W / 2 + 24, ry + 54);
        ctx.lineTo(W / 2 - 24, ry + 54); ctx.quadraticCurveTo(W / 2 - 34, ry - 15, W / 2, ry - 68); ctx.fill(); ctx.stroke();
        // Window
        ctx.fillStyle = hasLit ? '#38B4B2' : '#9B94B0';
        ctx.beginPath(); ctx.arc(W / 2, ry - 10, 12, 0, Math.PI * 2); ctx.fill();
        // Fins
        ctx.fillStyle = hasLit ? '#8C52FF' : '#AAA3BE';
        ctx.beginPath(); ctx.moveTo(W / 2 - 24, ry + 20); ctx.lineTo(W / 2 - 44, ry + 58); ctx.lineTo(W / 2 - 20, ry + 52); ctx.fill();
        ctx.beginPath(); ctx.moveTo(W / 2 + 24, ry + 20); ctx.lineTo(W / 2 + 44, ry + 58); ctx.lineTo(W / 2 + 20, ry + 52); ctx.fill();
        // Flame
        if (hasTask || hasDet) {
          ctx.fillStyle = hasLit ? '#F59E0B' : '#B5AEC8';
          ctx.beginPath(); ctx.moveTo(W / 2 - 14, ry + 54); ctx.lineTo(W / 2, ry + 86 + Math.sin(t * 9) * 8); ctx.lineTo(W / 2 + 14, ry + 54); ctx.fill();
        }
        if (hasFmt) {
          ctx.fillStyle = hasLit ? '#B4F8F4' : '#170044';
          ctx.font = '700 11px Poppins, sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText('← PAYLOAD', W / 2 + 36, ry - 10);
          ctx.fillText('← BOOSTERS', W / 2 + 42, ry + 48);
          ctx.fillText('ORBIT ↗', 345, 58);
        }
      } else if (scId === 'eco') {
        // Sun & clouds
        if (hasLit) {
          ctx.fillStyle = '#F59E0B';
          ctx.beginPath(); ctx.arc(430, 70, 32, 0, Math.PI * 2); ctx.fill();
        }
        // Green hills
        ctx.fillStyle = hasLit ? '#22C55E' : '#B8C5BE';
        ctx.beginPath(); ctx.ellipse(W / 2, H + 10, 340, 110, 0, Math.PI, 0); ctx.fill();
        // Eco buildings
        const bCols = hasLit ? ['#64389B', '#38B4B2', '#8C52FF'] : ['#B5B0C7', '#C8C4D8', '#A5A0B8'];
        [[140, 150, 64, 130], [222, 115, 76, 165], [316, 160, 68, 120]].forEach((b, idx) => {
          ctx.fillStyle = bCols[idx]; ctx.fillRect(b[0], b[1], b[2], b[3]);
          if (hasDet) {
            ctx.fillStyle = '#E0F2FE'; ctx.fillRect(b[0] + 6, b[1] - 8, b[2] - 12, 8);
          }
        });
        // Wind turbine spinning
        if (hasDet) {
          ctx.strokeStyle = '#170044'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(86, 270); ctx.lineTo(86, 155); ctx.stroke();
          ctx.save(); ctx.translate(86, 155); ctx.rotate(t * 2);
          ctx.strokeStyle = hasLit ? '#38B4B2' : '#7B7592'; ctx.lineWidth = 4;
          for (let k = 0; k < 3; k++) { ctx.rotate((Math.PI * 2) / 3); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -34); ctx.stroke(); }
          ctx.restore();
        }
        if (hasFmt) {
          ctx.fillStyle = '#170044'; ctx.font = '700 11px Poppins, sans-serif'; ctx.textAlign = 'left';
          ctx.fillText('SOLAR ROOFS ↓', 214, 100);
          ctx.fillText('WIND ENERGY ↙', 102, 148);
        }
      } else {
        // Volcano
        if (hasDet || hasLit) {
          for (let k = 0; k < 4; k++) {
            ctx.fillStyle = hasLit ? 'rgba(255,255,255,0.22)' : 'rgba(150,145,165,0.35)';
            ctx.beginPath(); ctx.arc(W / 2 + Math.sin(t + k) * 18, 72 - k * 14, 20 + k * 6, 0, Math.PI * 2); ctx.fill();
          }
        }
        ctx.fillStyle = hasLit ? '#5C4033' : '#ABA5BD';
        ctx.beginPath(); ctx.moveTo(90, H); ctx.lineTo(222, 110); ctx.lineTo(298, 110); ctx.lineTo(430, H); ctx.closePath(); ctx.fill();
        // Magma vent
        if (hasTask || hasDet) {
          ctx.fillStyle = hasLit ? '#F97316' : '#857E99';
          ctx.beginPath(); ctx.moveTo(246, 110); ctx.lineTo(274, 110); ctx.lineTo(292, H); ctx.lineTo(228, H); ctx.closePath(); ctx.fill();
          ctx.fillStyle = hasLit ? '#EF4444' : '#716B85';
          ctx.beginPath(); ctx.ellipse(W / 2, H - 14, 58, 28, 0, 0, Math.PI * 2); ctx.fill();
        }
        if (hasFmt) {
          ctx.fillStyle = hasLit ? '#FDE68A' : '#170044';
          ctx.font = '700 11px Poppins, sans-serif'; ctx.textAlign = 'left';
          ctx.fillText('← ASH CLOUD', 316, 68);
          ctx.fillText('← MAIN VENT', 298, 178);
          ctx.fillText('← MAGMA CHAMBER', 322, 315);
        }
      }

      // Context badge inside canvas
      if (hasCtx) {
        ctx.fillStyle = 'rgba(23, 0, 68, 0.84)';
        ctx.beginPath(); ctx.roundRect(14, 14, 162, 26, 13); ctx.fill();
        ctx.fillStyle = '#FFFFFF'; ctx.font = '600 11px Poppins, sans-serif'; ctx.textAlign = 'left';
        ctx.fillText(scId === 'space' ? 'Grade 7 Science Mode' : scId === 'eco' ? 'Grade 8 Geo Mode' : 'Grade 6 Revision Mode', 26, 31);
      }

      // Confetti
      confetti.forEach((cf) => {
        cf.x += cf.vx; cf.y += cf.vy;
        if (cf.y < H + 12) {
          ctx.fillStyle = cf.c; ctx.fillRect(cf.x, cf.y, 7, 7);
        }
      });

      rafId = requestAnimationFrame(drawScene);
    }

    stage.querySelectorAll('[data-pl-sw]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.getAttribute('data-pl-sw'));
        on[i] = !on[i];
        btn.classList.toggle('on', on[i]);
        sfxGood();
        updatePromptUI();
      });
    });

    stage.querySelectorAll('[data-pl-scene]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sceneIdx = Number(btn.getAttribute('data-pl-scene'));
        stage.querySelectorAll('[data-pl-scene]').forEach((b, k) => b.classList.toggle('active', k === sceneIdx));
        updatePromptUI();
      });
    });

    updatePromptUI();
    rafId = requestAnimationFrame(drawScene);
    activeCleanup = () => { if (rafId) cancelAnimationFrame(rafId); };
  }

  /* ========================================================================
     GAME 4: PROMPT CATCHER ARCADE (60 FPS Tray Catcher)
     ======================================================================== */
  function mountPromptCatcher(stage) {
    const si = isSi();
    stage.innerHTML = `
      <div class="afk-hud">
        <div class="afk-hud-group">
          <span class="afk-stat-pill purple">${si ? 'ලකුණු' : 'Score'}: <strong id="pc-score">0</strong></span>
          <span class="afk-stat-pill teal" id="pc-trio">T · C · F</span>
          <span class="afk-stat-pill danger">${si ? 'ජීවිත' : 'Hearts'}: <strong id="pc-hearts">❤️❤️❤️</strong></span>
        </div>
        <span class="afk-stat-pill">${si ? 'ඉහළම' : 'Best'}: <strong id="pc-best">${getBestMap()['prompt-catcher'] || 0}</strong></span>
      </div>
      <p class="afk-rule-tip">
        ${si
          ? '🖱️ Mouse / Touch drag (හෝ ← → keys) වලින් <strong>Prompt Tray</strong> එක ගෙනිහින් <strong>TASK, CONTEXT, FORMAT</strong> chips අල්ලන්න! 💣 රතු Vague Traps මගහරින්න!'
          : '🖱️ Slide the <strong>Prompt Tray</strong> (Touch drag, Mouse, or ← → keys) to catch <strong>TASK, CONTEXT & FORMAT</strong> chips! Dodge 💣 red Vague Traps!'}
      </p>
      <div class="afk-canvas-wrap">
        <canvas id="pc-canvas" width="800" height="430"></canvas>
        <div class="afk-canvas-overlay" id="pc-overlay">
          <span class="afk-overlay-badge">TASK + CONTEXT + FORMAT</span>
          <h4 id="pc-ov-title">${si ? 'Prompt Catcher Arcade!' : 'Catch the Prompt Formula!'}</h4>
          <p id="pc-ov-desc">${si ? 'TASK + CONTEXT + FORMAT තුනම එකතු කළාම 2x PROMPT PRO FEVER ලැබෙනවා!' : 'Collect TASK + CONTEXT + FORMAT together to trigger 2x PROMPT PRO FEVER!'}</p>
          <button type="button" class="afk-play-cta" id="pc-start">${si ? 'සෙල්ලම් කරන්න ▶' : 'Start Catching ▶'}</button>
        </div>
      </div>
    `;

    const canvas = document.getElementById('pc-canvas');
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;

    const GOOD = [
      { tag: 'T', label: 'TASK', color: '#8C52FF' },
      { tag: 'C', label: 'CONTEXT', color: '#38B4B2' },
      { tag: 'F', label: 'FORMAT', color: '#0EA5E9' },
      { tag: '✓', label: 'CHECK FACTS', color: '#10B981' },
    ];
    const BAD = [
      { label: '💣 Tell me stuff' },
      { label: '💣 Do my HW' },
      { label: '💣 Copy-Paste' },
      { label: '💣 Password' },
    ];

    let running = false, rafId = null, lastTime = 0, elapsed = 0, spawnT = 0;
    let score = 0, hearts = 3, fever = 0;
    let gotT = false, gotC = false, gotF = false;
    let trayX = W / 2;
    const trayW = 134;
    let items = [];
    let notes = [];
    const keys = { left: false, right: false };

    function updateHud() {
      document.getElementById('pc-score').textContent = score;
      document.getElementById('pc-hearts').textContent = '❤️'.repeat(Math.max(0, hearts)) || '💔';
      document.getElementById('pc-best').textContent = saveBest('prompt-catcher', score);
      document.getElementById('pc-trio').textContent = fever > 0
        ? '🔥 2x FEVER!'
        : `${gotT ? '✅T' : '○T'} · ${gotC ? '✅C' : '○C'} · ${gotF ? '✅F' : '○F'}`;
    }

    function endGame() {
      running = false;
      const best = saveBest('prompt-catcher', score);
      document.getElementById('pc-ov-title').textContent = (si ? 'අවසන්! ලකුණු: ' : 'Round Over! Score: ') + score;
      document.getElementById('pc-ov-desc').textContent = (si ? 'ඉහළම ලකුණු: ' : 'Personal Best: ') + best;
      document.getElementById('pc-start').textContent = si ? 'නැවත සෙල්ලම් කරන්න ↻' : 'Play Again ↻';
      document.getElementById('pc-overlay').classList.remove('hidden');
    }

    function startGame() {
      score = 0; hearts = 3; fever = 0; elapsed = 0; spawnT = 0.2;
      gotT = false; gotC = false; gotF = false;
      items = []; notes = []; trayX = W / 2;
      updateHud();
      document.getElementById('pc-overlay').classList.add('hidden');
      running = true;
      lastTime = performance.now();
      rafId = requestAnimationFrame(loop);
    }

    function moveTray(clientX) {
      const rect = canvas.getBoundingClientRect();
      trayX = Math.max(trayW / 2 + 8, Math.min(W - trayW / 2 - 8, ((clientX - rect.left) / rect.width) * W));
    }

    function onPointerMove(e) { if (running) moveTray(e.clientX); }
    function onKeyDown(e) {
      if (e.key === 'ArrowLeft') keys.left = true;
      if (e.key === 'ArrowRight') keys.right = true;
    }
    function onKeyUp(e) {
      if (e.key === 'ArrowLeft') keys.left = false;
      if (e.key === 'ArrowRight') keys.right = false;
    }

    function loop(ts) {
      if (!running) return;
      const dt = Math.min(0.05, (ts - lastTime) / 1000);
      lastTime = ts;
      elapsed += dt;
      if (fever > 0) fever = Math.max(0, fever - dt);
      if (keys.left) trayX = Math.max(trayW / 2 + 8, trayX - 460 * dt);
      if (keys.right) trayX = Math.min(W - trayW / 2 - 8, trayX + 460 * dt);

      spawnT -= dt;
      if (spawnT <= 0) {
        const isBad = Math.random() < 0.34;
        const speed = 135 + Math.min(165, elapsed * 3.2) + Math.random() * 45;
        if (isBad) {
          const b = BAD[Math.floor(Math.random() * BAD.length)];
          items.push({ x: 75 + Math.random() * (W - 150), y: -24, bad: true, label: b.label, color: '#E11D48', speed });
        } else {
          const g = GOOD[Math.floor(Math.random() * GOOD.length)];
          items.push({ x: 75 + Math.random() * (W - 150), y: -24, bad: false, tag: g.tag, label: g.label, color: g.color, speed });
        }
        spawnT = Math.max(0.42, 0.95 - elapsed * 0.012);
      }

      ctx.clearRect(0, 0, W, H);
      if (fever > 0) {
        ctx.fillStyle = 'rgba(140, 82, 255, 0.16)';
        ctx.fillRect(0, 0, W, H);
      }

      // Draw Tray
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(trayX - trayW / 2, H - 46, trayW, 28, 14);
      ctx.fillStyle = fever > 0 ? '#F59E0B' : '#38B4B2';
      ctx.fill();
      ctx.fillStyle = '#170044';
      ctx.font = '800 12px Poppins, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(fever > 0 ? '🔥 2x PROMPT PRO' : 'PROMPT TRAY', trayX, H - 28);
      ctx.restore();

      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        it.y += it.speed * dt;

        ctx.save();
        ctx.beginPath();
        ctx.roundRect(it.x - 62, it.y - 18, 124, 36, 18);
        ctx.fillStyle = it.color;
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 12px Poppins, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(it.label, it.x, it.y);
        ctx.restore();

        // Catch check
        if (it.y + 18 >= H - 46 && it.y - 18 <= H - 16 && Math.abs(it.x - trayX) <= trayW / 2 + 44) {
          if (it.bad) {
            hearts -= 1;
            fever = 0;
            sfxBad();
            notes.push({ x: it.x, y: H - 56, txt: '💥 TRAP!', color: '#FDA4AF', life: 1 });
          } else {
            const mult = fever > 0 ? 2 : 1;
            const pts = 20 * mult;
            score += pts;
            if (it.tag === 'T') gotT = true;
            if (it.tag === 'C') gotC = true;
            if (it.tag === 'F') gotF = true;
            if (gotT && gotC && gotF) {
              gotT = false; gotC = false; gotF = false;
              fever = 7;
              score += 50;
              sfxWin();
              notes.push({ x: trayX, y: H - 72, txt: '🔥 +50 PROMPT PRO FEVER!', color: '#FDE68A', life: 1.3 });
            } else {
              sfxGood();
              notes.push({ x: it.x, y: H - 56, txt: '+' + pts, color: '#7CF7F0', life: 1 });
            }
          }
          items.splice(i, 1);
          updateHud();
          if (hearts <= 0) { endGame(); return; }
          continue;
        }

        if (it.y > H + 30) items.splice(i, 1);
      }

      for (let i = notes.length - 1; i >= 0; i--) {
        const n = notes[i];
        n.y -= 40 * dt; n.life -= dt * 1.4;
        if (n.life <= 0) { notes.splice(i, 1); continue; }
        ctx.save(); ctx.globalAlpha = Math.min(1, n.life); ctx.fillStyle = n.color;
        ctx.font = '700 13px Poppins, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(n.txt, n.x, n.y); ctx.restore();
      }

      rafId = requestAnimationFrame(loop);
    }

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerdown', onPointerMove);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    document.getElementById('pc-start').addEventListener('click', startGame);

    activeCleanup = () => {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerMove);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }

  /* ========================================================================
     GAME 5: AI GLITCH HUNTER (Spot & Fix AI Hallucinations)
     ======================================================================== */
  function mountGlitchHunter(stage) {
    const si = isSi();
    const ROUNDS = [
      {
        titleEn: 'AI Study Card #1 — Science Facts',
        titleSi: 'AI පාඩම් කාඩ්පත #1 — විද්‍යාව',
        lines: [
          { en: 'Plants make food using sunlight through photosynthesis.', si: 'ශාක සූර්යාලෝකය යොදාගෙන ප්‍රභාසංශ්ලේෂණයෙන් ආහාර සාදයි.', glitch: false },
          { en: 'Pure water boils at 500°C at sea level.', si: 'පිරිසිදු ජලය සාමාන්‍ය පීඩනයේදී සෙල්සියස් අංශක 500°C දී නටයි.', glitch: true, fixEn: 'Fixed: Pure water boils at 100°C!', fixSi: 'නිවැරදි කළා: ජලය නටන්නේ 100°C දී!' },
          { en: 'The human heart pumps blood around the body.', si: 'මිනිස් හදවත ශරීරය පුරා රුධිරය පොම්ප කරයි.', glitch: false },
          { en: 'Earth has 4 giant moons orbiting it every night.', si: 'පෘථිවිය වටා සෑම රාත්‍රියකම විශාල චන්ද්‍රයන් 4ක් භ්‍රමණය වේ.', glitch: true, fixEn: 'Fixed: Earth has 1 natural Moon!', fixSi: 'නිවැරදි කළා: පෘථිවියට ඇත්තේ එක් චන්ද්‍රයෙක් පමණි!' },
        ],
      },
      {
        titleEn: 'AI Study Card #2 — Maths & Logic',
        titleSi: 'AI පාඩම් කාඩ්පත #2 — ගණිතය',
        lines: [
          { en: 'A triangle always has 5 straight sides.', si: 'ත්‍රිකෝණයකට සෑම විටම සෘජු පාද 5ක් ඇත.', glitch: true, fixEn: 'Fixed: A triangle has 3 sides!', fixSi: 'නිවැරදි කළා: ත්‍රිකෝණයකට ඇත්තේ පාද 3ක්!' },
          { en: '25 × 4 equals 100.', si: '25 × 4 සමාන වන්නේ 100 ටයි.', glitch: false },
          { en: 'The angles inside a triangle add up to 180°.', si: 'ත්‍රිකෝණයක අභ්‍යන්තර කෝණවල එකතුව 180° කි.', glitch: false },
          { en: 'Half of 80 is 25.', si: '80 න් භාගයක් වන්නේ 25 කි.', glitch: true, fixEn: 'Fixed: Half of 80 is 40!', fixSi: 'නිවැරදි කළා: 80 න් භාගය 40 කි!' },
        ],
      },
      {
        titleEn: 'AI Study Card #3 — Tech & Safety',
        titleSi: 'AI පාඩම් කාඩ්පත #3 — AI සහ ආරක්ෂාව',
        lines: [
          { en: 'AI learns patterns from examples called data.', si: 'AI ඉගෙන ගන්නේ දත්ත (data) නම් උදාහරණ වලිනි.', glitch: false },
          { en: 'AI never makes mistakes, so you never need to check answers.', si: 'AI කිසිදා වැරදි නොකරන නිසා පිළිතුරු පරීක්ෂා කළ යුතු නැත.', glitch: true, fixEn: 'Fixed: AI CAN make mistakes — always check!', fixSi: 'නිවැරදි කළා: AI වැරදි කරයි — සෑම විටම පරීක්ෂා කරන්න!' },
          { en: 'Strong prompts include Task, Context, and Format.', si: 'ශක්තිමත් prompt එකක Task, Context සහ Format අඩංගු වේ.', glitch: false },
          { en: 'You should always type your home address into public chatbots.', si: 'පොදු AI chatbots වලට ඔබේ නිවසේ ලිපිනය සෑම විටම ලබා දිය යුතුය.', glitch: true, fixEn: 'Fixed: NEVER share personal info with AI!', fixSi: 'නිවැරදි කළා: පුද්ගලික තොරතුරු කිසිදා AI වෙත නොදෙන්න!' },
        ],
      },
    ];

    let rIdx = 0, score = 0, timeLeft = 45, timerId = null;

    function renderRound() {
      if (rIdx >= ROUNDS.length) {
        clearInterval(timerId);
        score += timeLeft * 3;
        const best = saveBest('glitch-hunter', score);
        sfxWin();
        stage.innerHTML = `
          <div class="train-item-card" style="padding:28px 20px;">
            <div class="train-emoji">🕵️🏆</div>
            <div class="train-item-name">${si ? 'සියලු AI වැරදි හොයාගත්තා!' : 'All AI Glitches Caught & Fixed!'}</div>
            <p class="afk-rule-tip">${si ? `මුළු ලකුණු: <strong>${score}</strong> (ඉහළම ලකුණු: ${best}) · ඉතිරි කාලයට bonus ලකුණු එකතු වුණා!` : `Final Score: <strong>${score}</strong> (Best: ${best}) — including speed bonus for ${timeLeft}s left!`}</p>
            <button type="button" class="afk-play-cta" id="gh-replay">${si ? 'නැවත සෙල්ලම් කරන්න ↻' : 'Play Again ↻'}</button>
          </div>
        `;
        document.getElementById('gh-replay').addEventListener('click', () => mountGlitchHunter(stage));
        return;
      }

      const round = ROUNDS[rIdx];
      let remaining = round.lines.filter((l) => l.glitch).length;

      stage.innerHTML = `
        <div class="afk-hud">
          <div class="afk-hud-group">
            <span class="afk-stat-pill purple">${si ? 'ලකුණු' : 'Score'}: <strong id="gh-score">${score}</strong></span>
            <span class="afk-stat-pill teal">${si ? 'වටය' : 'Card'} ${rIdx + 1}/${ROUNDS.length}</span>
            <span class="afk-stat-pill danger">⏱️ <strong id="gh-time">${timeLeft}s</strong></span>
          </div>
          <span class="afk-stat-pill">${si ? 'ඉතිරි Glitches' : 'Glitches left'}: <strong id="gh-rem">${remaining}</strong></span>
        </div>
        <p class="afk-rule-tip">
          ${si
            ? '🔍 රන් නීතිය 02: AI වලින් වැරදි සිදුවිය හැකියි! පහත AI සටහනේ ඇති <strong>වැරදි වාක්‍ය (Glitches) 2</strong> Tap කරලා නිවැරදි කරන්න!'
            : '🔍 Golden Rule 02: AI can make mistakes! Tap the <strong>2 sneaky wrong facts (Glitches)</strong> hidden in this AI note card to fix them!'}
        </p>
        <div class="glitch-card">
          <div class="glitch-card-head">
            <h4>🤖 ${esc(si ? round.titleSi : round.titleEn)}</h4>
            <span class="afk-stat-pill purple">${si ? 'වැරදි 2ක් ඇත' : '2 Glitches Hidden'}</span>
          </div>
          <div class="glitch-lines">
            ${round.lines.map((ln, idx) => `
              <button type="button" class="glitch-line" data-gh-idx="${idx}">
                <span>${esc(si ? ln.si : ln.en)}</span>
                <span style="font-size:0.75rem;color:#8C52FF;font-weight:700;">🔍</span>
              </button>
            `).join('')}
          </div>
        </div>
      `;

      stage.querySelectorAll('[data-gh-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const i = Number(btn.getAttribute('data-gh-idx'));
          const ln = round.lines[i];
          if (ln.glitch) {
            btn.disabled = true;
            btn.classList.add('fixed');
            btn.innerHTML = `<span>✓ ${esc(si ? ln.fixSi : ln.fixEn)}</span><span style="font-weight:800;">FIXED</span>`;
            score += 35;
            remaining -= 1;
            sfxGood();
            document.getElementById('gh-score').textContent = score;
            document.getElementById('gh-rem').textContent = remaining;
            if (remaining <= 0) {
              setTimeout(() => { rIdx++; renderRound(); }, 750);
            }
          } else {
            score = Math.max(0, score - 10);
            sfxBad();
            document.getElementById('gh-score').textContent = score;
            btn.classList.remove('wrong-tap');
            void btn.offsetWidth;
            btn.classList.add('wrong-tap');
          }
        });
      });
    }

    timerId = setInterval(() => {
      timeLeft -= 1;
      const tEl = document.getElementById('gh-time');
      if (tEl) tEl.textContent = timeLeft + 's';
      if (timeLeft <= 0) {
        clearInterval(timerId);
        saveBest('glitch-hunter', score);
        sfxBad();
        stage.innerHTML = `
          <div class="train-item-card" style="padding:26px;">
            <div class="train-emoji">⏱️</div>
            <div class="train-item-name">${si ? 'වෙලාව ඉවරයි! ලකුණු: ' : "Time's Up! Score: "}${score}</div>
            <button type="button" class="afk-play-cta" id="gh-retry">${si ? 'නැවත උත්සාහ කරන්න ↻' : 'Try Again ↻'}</button>
          </div>
        `;
        document.getElementById('gh-retry').addEventListener('click', () => mountGlitchHunter(stage));
      }
    }, 1000);

    renderRound();
    activeCleanup = () => { if (timerId) clearInterval(timerId); };
  }

  // Close on Escape or backdrop click
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && currentGameId) closeModal();
  });

  document.addEventListener('click', (e) => {
    const modal = document.getElementById('afk-game-modal');
    if (modal && e.target === modal) closeModal();
  });

  window.AFKGames = { open: openGame, close: closeModal };
})();
