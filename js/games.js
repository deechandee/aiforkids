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
    { id: 'prompt-lab', en: '2. Prompt Lab', si: '2. Prompt Lab' },
    { id: 'prompt-catcher', en: '3. Prompt Catcher', si: '3. Prompt Catcher' },
    { id: 'turbo-racer', en: '4. AI Turbo Racer', si: '4. AI Turbo Racer' },
    { id: 'cyber-hero', en: '5. Cyber Hero', si: '5. Cyber Hero' },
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

    const isPortraitArcade = currentGameId === 'safety-shield' || currentGameId === 'prompt-catcher' || currentGameId === 'turbo-racer' || currentGameId === 'cyber-hero';
    modal.innerHTML = `
      <div class="afk-game-shell${isPortraitArcade ? ' is-portrait-arcade' : ''}">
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
    const activeTab = modal.querySelector('.afk-game-tab.active');
    if (activeTab && typeof activeTab.scrollIntoView === 'function') {
      try { activeTab.scrollIntoView({ inline: 'center', block: 'nearest' }); } catch (_) {}
    }

    const stage = document.getElementById('afk-game-stage');
    if (currentGameId === 'safety-shield') mountSafetyShield(stage);
    else if (currentGameId === 'prompt-lab') mountPromptLab(stage);
    else if (currentGameId === 'prompt-catcher') mountPromptCatcher(stage);
    else if (currentGameId === 'turbo-racer') mountTurboRacer(stage);
    else if (currentGameId === 'cyber-hero') mountCyberHero(stage);
    else mountSafetyShield(stage);
  }

  /* ========================================================================
     GAME 1: AI SAFETY SHIELD (60 FPS Canvas Reflex Arcade)
     ======================================================================== */
  function mountSafetyShield(stage) {
    const si = isSi();
    const mobile = window.innerWidth <= 820 || window.innerHeight > window.innerWidth;
    const cw = mobile ? 400 : 800;
    const ch = mobile ? 660 : 440;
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
          ? '🔴 <strong>පුද්ගලික තොරතුරු</strong> Tap කරලා block කරන්න! 🟢 <strong>ආරක්ෂිත පාඩම් prompts</strong> යන්න දෙන්න!'
          : '🔴 <strong>Tap RED private info</strong> (Address, Password, Phone) to zap! 🟢 Let <strong>GREEN safe prompts</strong> pass!'}
      </p>
      <div class="afk-canvas-wrap">
        <canvas id="ss-canvas" width="${cw}" height="${ch}"></canvas>
        <div class="afk-canvas-overlay" id="ss-overlay">
          <span class="afk-overlay-badge">${si ? 'රන් ආරක්ෂක නීතිය 01' : 'Golden Safety Rule 01'}</span>
          <h4 id="ss-ov-title">${si ? 'AI Safety Shield ආරම්භ කරන්න!' : 'Protect the AI Chat Portal!'}</h4>
          <p id="ss-ov-desc">${si ? 'පුද්ගලික තොරතුරු Tap කරලා zap කරන්න. පාඩම් ප්‍රශ්න ආරක්ෂිතව AI Core එකට යන්න දෙන්න.' : 'Tap red private-data orbs to destroy them with your laser shield. Do NOT zap green study prompts!'}</p>
          <button type="button" class="afk-play-cta" id="ss-start">${si ? 'සෙල්ලම් කරන්න ▶' : 'Start Game ▶'}</button>
        </div>
      </div>
    `;

    const canvas = document.getElementById('ss-canvas');
    function syncCanvasSize() {
      if (!mobile || !canvas.parentElement) return;
      const r = canvas.parentElement.getBoundingClientRect();
      if (r.width > 100 && r.height > 200) {
        canvas.width = 400;
        canvas.height = Math.max(580, Math.round((400 * r.height) / r.width));
      }
    }
    syncCanvasSize();
    const ctx = canvas.getContext('2d');
    let W = canvas.width;
    let H = canvas.height;
    let CORE_X = W / 2;
    let CORE_Y = H - (mobile ? 46 : 36);
    const pillW = mobile ? 176 : 136;
    const pillH = mobile ? 54 : 44;
    const hitR = mobile ? 68 : 58;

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
      const speed = (mobile ? 82 : 58) + Math.min(95, elapsed * 2.1) + Math.random() * 24;
      const padX = pillW / 2 + 12;
      const x = padX + Math.random() * Math.max(20, W - padX * 2);
      orbs.push({ x, y: -32, r: hitR, label, unsafe, speed, wobble: Math.random() * Math.PI * 2 });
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
      syncCanvasSize();
      W = canvas.width; H = canvas.height; CORE_X = W / 2; CORE_Y = H - (mobile ? 46 : 36);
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
        ctx.roundRect(o.x - pillW / 2, o.y - pillH / 2, pillW, pillH, pillH / 2);
        ctx.fillStyle = o.unsafe ? 'rgba(225, 29, 72, 0.94)' : 'rgba(16, 185, 129, 0.94)';
        ctx.fill();
        ctx.strokeStyle = o.unsafe ? '#FDA4AF' : '#A7F3D0';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = (mobile ? '700 15.5px' : '600 12.5px') + ' "Noto Sans Sinhala", Poppins, sans-serif';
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
     GAME 2: PROMPT POWER-UP LAB (Live Canvas Transformation Sandbox)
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
    const mobile = window.innerWidth <= 820 || window.innerHeight > window.innerWidth;
    const cw = mobile ? 400 : 800;
    const ch = mobile ? 660 : 430;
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
          ? '👆 ඇඟිල්ලෙන් / Mouse වලින් <strong>Prompt Tray</strong> එක ගෙනිහින් <strong>TASK, CONTEXT, FORMAT</strong> chips අල්ලන්න! 💣 රතු Traps මගහරින්න!'
          : '👆 Slide the <strong>Prompt Tray</strong> (Drag / Mouse / ← →) to catch <strong>TASK, CONTEXT & FORMAT</strong>! Dodge 💣 red Traps!'}
      </p>
      <div class="afk-canvas-wrap">
        <canvas id="pc-canvas" width="${cw}" height="${ch}"></canvas>
        <div class="afk-canvas-overlay" id="pc-overlay">
          <span class="afk-overlay-badge">TASK + CONTEXT + FORMAT</span>
          <h4 id="pc-ov-title">${si ? 'Prompt Catcher Arcade!' : 'Catch the Prompt Formula!'}</h4>
          <p id="pc-ov-desc">${si ? 'TASK + CONTEXT + FORMAT තුනම එකතු කළාම 2x PROMPT PRO FEVER ලැබෙනවා!' : 'Collect TASK + CONTEXT + FORMAT together to trigger 2x PROMPT PRO FEVER!'}</p>
          <button type="button" class="afk-play-cta" id="pc-start">${si ? 'සෙල්ලම් කරන්න ▶' : 'Start Catching ▶'}</button>
        </div>
      </div>
    `;

    const canvas = document.getElementById('pc-canvas');
    function syncCanvasSize() {
      if (!mobile || !canvas.parentElement) return;
      const r = canvas.parentElement.getBoundingClientRect();
      if (r.width > 100 && r.height > 200) {
        canvas.width = 400;
        canvas.height = Math.max(580, Math.round((400 * r.height) / r.width));
      }
    }
    syncCanvasSize();
    const ctx = canvas.getContext('2d');
    let W = canvas.width;
    let H = canvas.height;
    const chipW = mobile ? 152 : 124;
    const chipH = mobile ? 46 : 36;
    const trayH = mobile ? 38 : 28;
    let trayY = H - (mobile ? 58 : 46);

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
    const trayW = mobile ? 148 : 134;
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
      syncCanvasSize();
      W = canvas.width; H = canvas.height; trayY = H - (mobile ? 58 : 46);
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
        const speed = (mobile ? 170 : 135) + Math.min(165, elapsed * 3.2) + Math.random() * 45;
        const padX = chipW / 2 + 10;
        const sx = padX + Math.random() * Math.max(20, W - padX * 2);
        if (isBad) {
          const b = BAD[Math.floor(Math.random() * BAD.length)];
          items.push({ x: sx, y: -28, bad: true, label: b.label, color: '#E11D48', speed });
        } else {
          const g = GOOD[Math.floor(Math.random() * GOOD.length)];
          items.push({ x: sx, y: -28, bad: false, tag: g.tag, label: g.label, color: g.color, speed });
        }
        spawnT = Math.max(0.45, 0.96 - elapsed * 0.012);
      }

      ctx.clearRect(0, 0, W, H);
      if (fever > 0) {
        ctx.fillStyle = 'rgba(140, 82, 255, 0.16)';
        ctx.fillRect(0, 0, W, H);
      }

      // Draw Tray
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(trayX - trayW / 2, trayY, trayW, trayH, trayH / 2);
      ctx.fillStyle = fever > 0 ? '#F59E0B' : '#38B4B2';
      ctx.fill();
      ctx.fillStyle = '#170044';
      ctx.font = (mobile ? '800 14px' : '800 12px') + ' Poppins, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(fever > 0 ? '🔥 2x PROMPT PRO' : 'PROMPT TRAY', trayX, trayY + trayH / 2);
      ctx.restore();

      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        it.y += it.speed * dt;

        ctx.save();
        ctx.beginPath();
        ctx.roundRect(it.x - chipW / 2, it.y - chipH / 2, chipW, chipH, chipH / 2);
        ctx.fillStyle = it.color;
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = (mobile ? '700 14.5px' : '700 12px') + ' Poppins, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(it.label, it.x, it.y);
        ctx.restore();

        // Catch check
        if (it.y + chipH / 2 >= trayY && it.y - chipH / 2 <= trayY + trayH && Math.abs(it.x - trayX) <= trayW / 2 + chipW * 0.34) {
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
     GAME 4: AI TURBO RACER (3-Lane Neon Car Highway + Auto-Pilot Nitro!)
     ======================================================================== */
  function mountTurboRacer(stage) {
    const si = isSi();
    const mobile = window.innerWidth <= 820 || window.innerHeight > window.innerWidth;
    const cw = mobile ? 400 : 800;
    const ch = mobile ? 660 : 440;

    stage.innerHTML = `
      <div class="afk-hud">
        <div class="afk-hud-group">
          <span class="afk-stat-pill purple">${si ? 'ලකුණු' : 'Score'}: <strong id="tr-score">0</strong></span>
          <span class="afk-stat-pill teal" id="tr-nitro">⚡ 0/3</span>
          <span class="afk-stat-pill danger">${si ? 'වේගය' : 'Speed'}: <strong id="tr-spd">90 km/h</strong></span>
        </div>
        <span class="afk-stat-pill">${si ? 'ඉහළම' : 'Best'}: <strong id="tr-best">${getBestMap()['turbo-racer'] || 0}</strong></span>
      </div>
      <p class="afk-rule-tip">
        ${si
          ? '🚗 වමට / දකුණට Tap, Swipe (හෝ ← → keys) කරලා traffic මගහරින්න! ⚡ AI Turbo Chips 3ක් අල්ලලා <strong>AUTO-PILOT NITRO</strong> ගන්න!'
          : '🚗 Tap Left/Right, Swipe, or use ← → keys to weave through traffic! Collect 3 ⚡ AI Chips for <strong>AUTO-PILOT NITRO</strong>!'}
      </p>
      <div class="afk-canvas-wrap">
        <canvas id="tr-canvas" width="${cw}" height="${ch}"></canvas>
        <div class="afk-canvas-overlay" id="tr-overlay">
          <span class="afk-overlay-badge">🚗 3-LANE AI HIGHWAY</span>
          <h4 id="tr-ov-title">${si ? 'AI Turbo Racer!' : 'AI Turbo Racer!'}</h4>
          <p id="tr-ov-desc">${si ? 'වම/දකුණ Tap හෝ Swipe කරලා වාහන මගහරින්න. ⚡ AI Chips 3ක් අරන් AUTO-PILOT NITRO boost එක ගන්න!' : 'Tap Left/Right or Swipe to switch lanes and dodge traffic. Grab 3 ⚡ AI Chips to activate Auto-Pilot Nitro!'}</p>
          <button type="button" class="afk-play-cta" id="tr-start">${si ? 'ධාවනය අරඹන්න ▶' : 'Start Race ▶'}</button>
        </div>
      </div>
    `;

    const canvas = document.getElementById('tr-canvas');
    function syncCanvasSize() {
      if (!mobile || !canvas.parentElement) return;
      const r = canvas.parentElement.getBoundingClientRect();
      if (r.width > 100 && r.height > 200) {
        canvas.width = 400;
        canvas.height = Math.max(580, Math.round((400 * r.height) / r.width));
      }
    }
    syncCanvasSize();
    const ctx = canvas.getContext('2d');
    let W = canvas.width;
    let H = canvas.height;

    function roadMetrics() {
      const roadW = mobile ? W * 0.86 : 420;
      const roadX = (W - roadW) / 2;
      const laneW = roadW / 3;
      const laneX = [roadX + laneW * 0.5, roadX + laneW * 1.5, roadX + laneW * 2.5];
      return { roadW, roadX, laneW, laneX };
    }

    let running = false, rafId = null, lastTime = 0;
    let score = 0, dist = 0, nitroChips = 0, nitroTime = 0, speed = 260;
    let lane = 1, carX = 0, roadScroll = 0, spawnTimer = 0;
    let obstacles = [], chips = [], sparks = [], floatTxt = [];
    let touchStartX = null;

    function updateHud() {
      const sc = document.getElementById('tr-score');
      const ni = document.getElementById('tr-nitro');
      const sp = document.getElementById('tr-spd');
      const bs = document.getElementById('tr-best');
      if (sc) sc.textContent = Math.floor(score);
      if (ni) ni.textContent = nitroTime > 0 ? '🔥 AUTO-PILOT!' : `⚡ ${nitroChips}/3`;
      if (sp) sp.textContent = Math.round((speed * (nitroTime > 0 ? 1.8 : 1)) / 2.6) + ' km/h';
      if (bs) bs.textContent = saveBest('turbo-racer', Math.floor(score));
    }

    function burst(x, y, col) {
      for (let i = 0; i < 14; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = 2 + Math.random() * 4.5;
        sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: col, life: 1 });
      }
    }

    function drawCar(x, y, w, h, bodyColor, isPlayer, isNitro) {
      ctx.save();
      ctx.translate(x, y);
      // Glow under player car
      if (isPlayer) {
        ctx.fillStyle = isNitro ? 'rgba(245, 158, 11, 0.35)' : 'rgba(56, 180, 178, 0.28)';
        ctx.beginPath();
        ctx.ellipse(0, 0, w * 0.72, h * 0.62, 0, 0, Math.PI * 2);
        ctx.fill();
        // AI LiDAR sensor cone during Auto-Pilot
        if (isNitro) {
          const lg = ctx.createLinearGradient(0, -h / 2, 0, -h / 2 - 140);
          lg.addColorStop(0, 'rgba(56, 180, 178, 0.45)');
          lg.addColorStop(1, 'rgba(56, 180, 178, 0)');
          ctx.fillStyle = lg;
          ctx.beginPath();
          ctx.moveTo(-w * 0.3, -h / 2);
          ctx.lineTo(-w * 1.15, -h / 2 - 140);
          ctx.lineTo(w * 1.15, -h / 2 - 140);
          ctx.lineTo(w * 0.3, -h / 2);
          ctx.closePath();
          ctx.fill();
        }
        // Exhaust turbo flame
        ctx.fillStyle = isNitro ? '#F59E0B' : '#38B4B2';
        const fl = (isNitro ? 26 : 12) + Math.random() * 8;
        ctx.beginPath();
        ctx.moveTo(-w * 0.22, h / 2);
        ctx.lineTo(0, h / 2 + fl);
        ctx.lineTo(w * 0.22, h / 2);
        ctx.fill();
      }
      // Wheels
      ctx.fillStyle = '#0F0720';
      ctx.fillRect(-w / 2 - 4, -h * 0.34, 5, h * 0.22);
      ctx.fillRect(w / 2 - 1, -h * 0.34, 5, h * 0.22);
      ctx.fillRect(-w / 2 - 4, h * 0.14, 5, h * 0.22);
      ctx.fillRect(w / 2 - 1, h * 0.14, 5, h * 0.22);
      // Chassis
      ctx.beginPath();
      ctx.roundRect(-w / 2, -h / 2, w, h, 14);
      ctx.fillStyle = isNitro ? '#F59E0B' : bodyColor;
      ctx.fill();
      ctx.strokeStyle = isPlayer ? '#FFFFFF' : 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 2;
      ctx.stroke();
      // Windshield
      ctx.beginPath();
      ctx.roundRect(-w * 0.34, isPlayer ? -h * 0.22 : h * 0.04, w * 0.68, h * 0.26, 6);
      ctx.fillStyle = '#170044';
      ctx.fill();
      // Headlights
      ctx.fillStyle = isPlayer ? '#FEF08A' : '#FDA4AF';
      ctx.fillRect(-w * 0.36, isPlayer ? -h / 2 + 2 : h / 2 - 6, w * 0.22, 4);
      ctx.fillRect(w * 0.14, isPlayer ? -h / 2 + 2 : h / 2 - 6, w * 0.22, 4);
      ctx.restore();
    }

    function endGame() {
      running = false;
      const best = saveBest('turbo-racer', Math.floor(score));
      sfxBad();
      document.getElementById('tr-ov-title').textContent = (si ? 'Crash! ලකුණු: ' : 'Race Over! Score: ') + Math.floor(score);
      document.getElementById('tr-ov-desc').textContent = (si ? 'ඔබේ ඉහළම ලකුණු: ' : 'Personal Best: ') + best + (si ? ' · නැවත තරඟ කරලා වාර්තාව බිඳින්න!' : ' · Race again and beat your speed record!');
      document.getElementById('tr-start').textContent = si ? 'නැවත ධාවනය ↻' : 'Race Again ↻';
      document.getElementById('tr-overlay').classList.remove('hidden');
    }

    function startGame() {
      syncCanvasSize();
      W = canvas.width; H = canvas.height;
      const rm = roadMetrics();
      lane = 1; carX = rm.laneX[1];
      score = 0; dist = 0; nitroChips = 0; nitroTime = 0; speed = mobile ? 320 : 270;
      obstacles = []; chips = []; sparks = []; floatTxt = []; spawnTimer = 0.4;
      updateHud();
      document.getElementById('tr-overlay').classList.add('hidden');
      running = true;
      lastTime = performance.now();
      rafId = requestAnimationFrame(loop);
    }

    function shiftLane(dir) {
      if (!running || nitroTime > 0) return;
      const next = Math.max(0, Math.min(2, lane + dir));
      if (next !== lane) {
        lane = next;
        playTone(440 + lane * 80, 0.06, 'sine', 0.05);
      }
    }

    function onPointerDown(e) {
      if (!running) return;
      touchStartX = e.clientX;
    }
    function onPointerUp(e) {
      if (!running || touchStartX == null) return;
      const dx = e.clientX - touchStartX;
      touchStartX = null;
      if (Math.abs(dx) > 26) {
        shiftLane(dx > 0 ? 1 : -1);
      } else {
        const rect = canvas.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / rect.width;
        shiftLane(relX < 0.5 ? -1 : 1);
      }
    }
    function onKeyDown(e) {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') shiftLane(-1);
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') shiftLane(1);
    }

    function loop(ts) {
      if (!running) return;
      const dt = Math.min(0.05, (ts - lastTime) / 1000);
      lastTime = ts;

      const rm = roadMetrics();
      const carW = mobile ? 50 : 48;
      const carH = mobile ? 86 : 80;
      const playerY = H - (mobile ? 102 : 76);

      const mult = nitroTime > 0 ? 1.85 : 1;
      const curSpeed = speed * mult;
      speed = Math.min(mobile ? 560 : 480, speed + dt * 6.5);
      dist += curSpeed * dt;
      score += dt * (nitroTime > 0 ? 45 : 18);
      if (nitroTime > 0) nitroTime = Math.max(0, nitroTime - dt);

      // Smart Auto-Pilot steering during Nitro!
      if (nitroTime > 0) {
        const dangerLanes = new Set();
        obstacles.forEach((o) => {
          if (o.y > playerY - 260 && o.y < playerY + 50) dangerLanes.add(o.lane);
        });
        if (dangerLanes.has(lane)) {
          const safe = [0, 1, 2].find((l) => !dangerLanes.has(l));
          if (safe != null) lane = safe;
        }
      }

      const targetX = rm.laneX[lane];
      carX += (targetX - carX) * Math.min(1, dt * 16);

      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        const used = new Set();
        const count = Math.random() < 0.36 ? 2 : 1;
        const colors = ['#E11D48', '#F97316', '#3B82F6', '#A855F7'];
        for (let k = 0; k < count; k++) {
          let l = Math.floor(Math.random() * 3);
          while (used.has(l)) l = (l + 1) % 3;
          used.add(l);
          obstacles.push({
            lane: l,
            y: -60 - k * 30,
            color: colors[Math.floor(Math.random() * colors.length)],
          });
        }
        // Spawn ⚡ AI Turbo Chip in a guaranteed FREE lane!
        if (Math.random() < 0.58) {
          const freeLane = [0, 1, 2].find((l) => !used.has(l));
          if (freeLane != null) chips.push({ lane: freeLane, y: -55 });
        }
        spawnTimer = Math.max(0.54, 1.15 - (speed - 260) * 0.0016) / (nitroTime > 0 ? 1.35 : 1);
      }

      // Draw Highway
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#120330';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#1D1040';
      ctx.fillRect(rm.roadX, 0, rm.roadW, H);

      // Glowing Neon Road Borders
      ctx.fillStyle = nitroTime > 0 ? '#F59E0B' : '#38B4B2';
      ctx.fillRect(rm.roadX - 5, 0, 5, H);
      ctx.fillRect(rm.roadX + rm.roadW, 0, 5, H);

      // Scrolling Lane Dashes
      roadScroll = (roadScroll + curSpeed * dt) % 64;
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      for (let d = 1; d <= 2; d++) {
        const lx = rm.roadX + rm.laneW * d - 2;
        for (let y = -64 + roadScroll; y < H; y += 64) {
          ctx.fillRect(lx, y, 4, 34);
        }
      }

      // Chips
      for (let i = chips.length - 1; i >= 0; i--) {
        const c = chips[i];
        c.y += curSpeed * dt;
        const cx = rm.laneX[c.lane];
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, c.y, 19, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(56, 180, 178, 0.28)';
        ctx.fill();
        ctx.strokeStyle = '#7CF7F0';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 16px Poppins, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('⚡', cx, c.y + 1);
        ctx.restore();

        if (Math.abs(cx - carX) < carW * 0.72 && Math.abs(c.y - playerY) < carH * 0.56) {
          score += 35;
          burst(cx, c.y, '#7CF7F0');
          if (nitroTime <= 0) {
            nitroChips++;
            if (nitroChips >= 3) {
              nitroChips = 0;
              nitroTime = 4.6;
              sfxWin();
              floatTxt.push({ x: carX, y: playerY - 56, txt: '🔥 AUTO-PILOT NITRO!', c: '#FDE68A', life: 1.4 });
            } else {
              sfxGood();
              floatTxt.push({ x: cx, y: c.y, txt: '+35 ⚡', c: '#7CF7F0', life: 1 });
            }
          } else {
            sfxGood();
            floatTxt.push({ x: cx, y: c.y, txt: '+35 NITRO!', c: '#FDE68A', life: 1 });
          }
          chips.splice(i, 1);
          continue;
        }
        if (c.y > H + 30) chips.splice(i, 1);
      }

      // Obstacles
      for (let i = obstacles.length - 1; i >= 0; i--) {
        const o = obstacles[i];
        o.y += curSpeed * 0.84 * dt;
        const ox = rm.laneX[o.lane];
        drawCar(ox, o.y, carW * 0.94, carH * 0.92, o.color, false, false);

        if (Math.abs(ox - carX) < carW * 0.72 && Math.abs(o.y - playerY) < carH * 0.74) {
          if (nitroTime > 0) {
            burst(ox, o.y, '#F59E0B');
            score += 50;
            sfxGood();
            floatTxt.push({ x: ox, y: o.y, txt: '+50 SMASH!', c: '#FDE68A', life: 1 });
            obstacles.splice(i, 1);
            continue;
          } else {
            burst(carX, playerY, '#FB7185');
            updateHud();
            endGame();
            return;
          }
        }
        if (o.y > H + 70) obstacles.splice(i, 1);
      }

      // Draw Player Car
      drawCar(carX, playerY, carW, carH, '#8C52FF', true, nitroTime > 0);

      // Sparks & Float Texts
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.x += p.vx; p.y += p.vy; p.life -= dt * 2.3;
        if (p.life <= 0) { sparks.splice(i, 1); continue; }
        ctx.save(); ctx.globalAlpha = p.life; ctx.fillStyle = p.c;
        ctx.beginPath(); ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
      for (let i = floatTxt.length - 1; i >= 0; i--) {
        const f = floatTxt[i];
        f.y -= 44 * dt; f.life -= dt * 1.25;
        if (f.life <= 0) { floatTxt.splice(i, 1); continue; }
        ctx.save(); ctx.globalAlpha = Math.min(1, f.life); ctx.fillStyle = f.c;
        ctx.font = '800 15px Poppins, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(f.txt, f.x, f.y); ctx.restore();
      }

      updateHud();
      rafId = requestAnimationFrame(loop);
    }

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('keydown', onKeyDown);
    document.getElementById('tr-start').addEventListener('click', startGame);

    activeCleanup = () => {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
    };
  }

  /* ========================================================================
     GAME 5: CYBER HERO: SKY DASH (Superhero Jet-Fly & Mega Laser Blast!)
     ======================================================================== */
  function mountCyberHero(stage) {
    const si = isSi();
    const mobile = window.innerWidth <= 820 || window.innerHeight > window.innerWidth;
    const cw = mobile ? 400 : 800;
    const ch = mobile ? 660 : 440;

    stage.innerHTML = `
      <div class="afk-hud">
        <div class="afk-hud-group">
          <span class="afk-stat-pill purple">${si ? 'ලකුණු' : 'Score'}: <strong id="ch-score">0</strong></span>
          <span class="afk-stat-pill teal" id="ch-power">⚡ 0/3</span>
          <span class="afk-stat-pill danger">${si ? 'ජීවිත' : 'Hearts'}: <strong id="ch-hearts">❤️❤️❤️</strong></span>
        </div>
        <span class="afk-stat-pill">${si ? 'ඉහළම' : 'Best'}: <strong id="ch-best">${getBestMap()['cyber-hero'] || 0}</strong></span>
      </div>
      <p class="afk-rule-tip">
        ${si
          ? '🦸 Screen එක <strong>Hold (හෝ Space)</strong> කරලා ඉහළට පියාඹන්න! Drones මගහැරලා ⚡ Power Orbs 3ක් අරන් <strong>MEGA LASER BLAST</strong> ගන්න!'
          : '🦸 <strong>Hold anywhere (or Space)</strong> to jet-fly UP, release to glide! Collect 3 ⚡ Power Orbs for <strong>MEGA LASER BLAST</strong>!'}
      </p>
      <div class="afk-canvas-wrap">
        <canvas id="ch-canvas" width="${cw}" height="${ch}"></canvas>
        <div class="afk-canvas-overlay" id="ch-overlay">
          <span class="afk-overlay-badge">🦸 SUPERHERO SKY ACTION</span>
          <h4 id="ch-ov-title">${si ? 'Cyber Hero: Sky Dash!' : 'Cyber Hero: Sky Dash!'}</h4>
          <p id="ch-ov-desc">${si ? 'Hold කරලා අහසේ පියාඹන්න — රතු drones මගහැරලා ⚡ Orbs 3ක් අල්ලලා Laser Blast mode එකෙන් drones කුඩු කරන්න!' : 'Hold screen (or Space) to fly your Cyber Hero! Dodge red Glitch Drones and grab 3 ⚡ Orbs to unleash Mega Laser Blast!'}</p>
          <button type="button" class="afk-play-cta" id="ch-start">${si ? 'පියාඹන්න ▶' : 'Launch Hero ▶'}</button>
        </div>
      </div>
    `;

    const canvas = document.getElementById('ch-canvas');
    function syncCanvasSize() {
      if (!mobile || !canvas.parentElement) return;
      const r = canvas.parentElement.getBoundingClientRect();
      if (r.width > 100 && r.height > 200) {
        canvas.width = 400;
        canvas.height = Math.max(580, Math.round((400 * r.height) / r.width));
      }
    }
    syncCanvasSize();
    const ctx = canvas.getContext('2d');
    let W = canvas.width;
    let H = canvas.height;

    let running = false, rafId = null, lastTime = 0, elapsed = 0;
    let score = 0, hearts = 3, powerOrbs = 0, megaTime = 0, invuln = 0;
    let heroX = mobile ? 92 : 140, heroY = H * 0.45, heroVy = 0, thrusting = false;
    let drones = [], pickups = [], bolts = [], sparks = [], texts = [];
    let spawnDroneT = 0, spawnPickT = 0, boltT = 0, cityScroll = 0;

    function updateHud() {
      const sc = document.getElementById('ch-score');
      const pw = document.getElementById('ch-power');
      const ht = document.getElementById('ch-hearts');
      const bs = document.getElementById('ch-best');
      if (sc) sc.textContent = Math.floor(score);
      if (pw) pw.textContent = megaTime > 0 ? '🔥 MEGA BLAST!' : `⚡ ${powerOrbs}/3`;
      if (ht) ht.textContent = '❤️'.repeat(Math.max(0, hearts)) || '💔';
      if (bs) bs.textContent = saveBest('cyber-hero', Math.floor(score));
    }

    function burst(x, y, col) {
      for (let i = 0; i < 14; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = 2 + Math.random() * 4.5;
        sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: col, life: 1 });
      }
    }

    function drawSkyline() {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#10022E');
      g.addColorStop(0.65, '#250A5E');
      g.addColorStop(1, '#12384A');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      // Stars
      for (let i = 0; i < 26; i++) {
        const sx = ((i * 89) - cityScroll * 0.25) % W;
        const sy = (i * 53) % (H * 0.65);
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.fillRect(sx < 0 ? sx + W : sx, sy, 2, 2);
      }

      // Parallax Neon Buildings
      const bW = 54;
      const offset = cityScroll % bW;
      for (let i = -1; i <= Math.ceil(W / bW) + 1; i++) {
        const bx = i * bW - offset;
        const bh = 65 + (((i + Math.floor(cityScroll / bW)) * 37) % 105);
        ctx.fillStyle = 'rgba(14, 4, 38, 0.72)';
        ctx.fillRect(bx, H - bh, bW - 6, bh);
        ctx.fillStyle = 'rgba(56, 180, 178, 0.22)';
        for (let wy = H - bh + 12; wy < H - 14; wy += 18) {
          ctx.fillRect(bx + 10, wy, 8, 8);
          ctx.fillRect(bx + 28, wy, 8, 8);
        }
      }
    }

    function drawHero(x, y) {
      ctx.save();
      ctx.translate(x, y);
      if (invuln > 0 && Math.floor(elapsed * 14) % 2 === 0) ctx.globalAlpha = 0.45;

      // Mega Shield Bubble
      if (megaTime > 0) {
        ctx.beginPath();
        ctx.arc(0, 0, 42, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(56, 180, 178, 0.22)';
        ctx.fill();
        ctx.strokeStyle = '#7CF7F0';
        ctx.lineWidth = 3;
        ctx.stroke();
      }

      // Flowing Pastel Cape
      const wave = Math.sin(elapsed * 14) * 7;
      ctx.fillStyle = megaTime > 0 ? '#F59E0B' : '#8C52FF';
      ctx.beginPath();
      ctx.moveTo(-6, -8);
      ctx.quadraticCurveTo(-28, -2 + wave, -44, 14 + wave);
      ctx.lineTo(-10, 16);
      ctx.closePath();
      ctx.fill();

      // Jetpack Flame
      if (thrusting || megaTime > 0) {
        ctx.fillStyle = '#38B4B2';
        ctx.beginPath();
        ctx.moveTo(-14, 12);
        ctx.lineTo(-28 - Math.random() * 14, 24);
        ctx.lineTo(-8, 22);
        ctx.fill();
      }

      // Hero Body (sleek flying pose)
      ctx.beginPath();
      ctx.roundRect(-14, -14, 34, 26, 12);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = '#38B4B2';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Glowing Cyber Visor
      ctx.beginPath();
      ctx.roundRect(6, -10, 16, 10, 5);
      ctx.fillStyle = megaTime > 0 ? '#F59E0B' : '#38B4B2';
      ctx.fill();

      // Chest Emblem
      ctx.fillStyle = '#8C52FF';
      ctx.font = '800 10px Poppins, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('AI', -2, 3);
      ctx.restore();
    }

    function drawDrone(d) {
      ctx.save();
      ctx.translate(d.x, d.y);
      // Spinning outer ring
      ctx.strokeStyle = '#FB7185';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, d.r, elapsed * 5, elapsed * 5 + Math.PI * 1.4);
      ctx.stroke();
      // Core
      ctx.beginPath();
      ctx.arc(0, 0, d.r * 0.72, 0, Math.PI * 2);
      ctx.fillStyle = '#E11D48';
      ctx.fill();
      // Angry drone eye
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(-7, -3, 14, 6);
      ctx.restore();
    }

    function endGame() {
      running = false;
      const best = saveBest('cyber-hero', Math.floor(score));
      sfxBad();
      document.getElementById('ch-ov-title').textContent = (si ? 'මෙහෙයුම අවසන්! ලකුණු: ' : 'Mission Over! Score: ') + Math.floor(score);
      document.getElementById('ch-ov-desc').textContent = (si ? 'ඔබේ ඉහළම ලකුණු: ' : 'Personal Best: ') + best + (si ? ' · නැවත පියාඹලා වාර්තාව බිඳින්න!' : ' · Fly again to beat your Superhero high score!');
      document.getElementById('ch-start').textContent = si ? 'නැවත පියාඹන්න ↻' : 'Fly Again ↻';
      document.getElementById('ch-overlay').classList.remove('hidden');
    }

    function startGame() {
      syncCanvasSize();
      W = canvas.width; H = canvas.height;
      heroX = mobile ? 86 : 140;
      heroY = H * 0.45;
      heroVy = 0; thrusting = false;
      score = 0; hearts = 3; powerOrbs = 0; megaTime = 0; invuln = 0; elapsed = 0;
      drones = []; pickups = []; bolts = []; sparks = []; texts = [];
      spawnDroneT = 0.7; spawnPickT = 0.5; boltT = 0;
      updateHud();
      document.getElementById('ch-overlay').classList.add('hidden');
      running = true;
      lastTime = performance.now();
      rafId = requestAnimationFrame(loop);
    }

    function setThrust(val) { if (running) thrusting = val; }
    function onPointerDown(e) { e.preventDefault(); setThrust(true); }
    function onPointerUp() { setThrust(false); }
    function onKeyDown(e) {
      if (e.code === 'Space' || e.key === 'ArrowUp') { e.preventDefault(); setThrust(true); }
    }
    function onKeyUp(e) {
      if (e.code === 'Space' || e.key === 'ArrowUp') setThrust(false);
    }

    function loop(ts) {
      if (!running) return;
      const dt = Math.min(0.05, (ts - lastTime) / 1000);
      lastTime = ts;
      elapsed += dt;
      if (invuln > 0) invuln = Math.max(0, invuln - dt);
      if (megaTime > 0) megaTime = Math.max(0, megaTime - dt);

      const flySpeed = (mobile ? 185 : 240) + Math.min(130, elapsed * 3.5);
      cityScroll += flySpeed * dt;
      score += dt * (megaTime > 0 ? 30 : 12);

      // Smooth Jetpack Physics
      heroVy += (thrusting ? -820 : 640) * dt;
      heroVy = Math.max(-340, Math.min(340, heroVy));
      heroY += heroVy * dt;
      if (heroY < 34) { heroY = 34; heroVy = 0; }
      if (heroY > H - 36) { heroY = H - 36; heroVy = 0; }

      // Auto-fire Mega Laser Bolts during Mega Blast!
      if (megaTime > 0) {
        boltT -= dt;
        if (boltT <= 0) {
          bolts.push({ x: heroX + 26, y: heroY, speed: 560 });
          playTone(760, 0.06, 'triangle', 0.04);
          boltT = 0.22;
        }
      }

      spawnDroneT -= dt;
      if (spawnDroneT <= 0) {
        drones.push({
          x: W + 30,
          y: 52 + Math.random() * (H - 110),
          r: mobile ? 23 : 21,
          speed: flySpeed * (1.05 + Math.random() * 0.25),
          bob: Math.random() * Math.PI * 2,
        });
        spawnDroneT = Math.max(0.55, 1.32 - elapsed * 0.015);
      }

      spawnPickT -= dt;
      if (spawnPickT <= 0) {
        const isOrb = Math.random() < 0.45;
        pickups.push({
          x: W + 24,
          y: 58 + Math.random() * (H - 120),
          isOrb,
          speed: flySpeed * 0.92,
        });
        spawnPickT = 1.1 + Math.random() * 0.6;
      }

      drawSkyline();

      // Laser Bolts
      for (let i = bolts.length - 1; i >= 0; i--) {
        const b = bolts[i];
        b.x += b.speed * dt;
        ctx.fillStyle = '#7CF7F0';
        ctx.fillRect(b.x, b.y - 3, 24, 6);
        if (b.x > W + 30) { bolts.splice(i, 1); continue; }
        for (let j = drones.length - 1; j >= 0; j--) {
          const d = drones[j];
          if (Math.hypot(b.x - d.x, b.y - d.y) < d.r + 14) {
            burst(d.x, d.y, '#F59E0B');
            score += 50;
            sfxGood();
            texts.push({ x: d.x, y: d.y, txt: '+50 BLAST!', c: '#FDE68A', life: 1 });
            drones.splice(j, 1);
            bolts.splice(i, 1);
            break;
          }
        }
      }

      // Pickups (Coins & Power Orbs)
      for (let i = pickups.length - 1; i >= 0; i--) {
        const p = pickups[i];
        p.x -= p.speed * dt;
        ctx.save();
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.isOrb ? 18 : 14, 0, Math.PI * 2);
        ctx.fillStyle = p.isOrb ? 'rgba(140, 82, 255, 0.35)' : 'rgba(245, 158, 11, 0.28)';
        ctx.fill();
        ctx.strokeStyle = p.isOrb ? '#C4B5FD' : '#FDE68A';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 14px Poppins, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.isOrb ? '⚡' : '★', p.x, p.y + 1);
        ctx.restore();

        if (Math.hypot(p.x - heroX, p.y - heroY) < 36) {
          if (p.isOrb) {
            score += 30;
            burst(p.x, p.y, '#C4B5FD');
            if (megaTime <= 0) {
              powerOrbs++;
              if (powerOrbs >= 3) {
                powerOrbs = 0;
                megaTime = 5.2;
                sfxWin();
                texts.push({ x: heroX + 24, y: heroY - 34, txt: '🔥 MEGA LASER BLAST!', c: '#7CF7F0', life: 1.4 });
              } else {
                sfxGood();
                texts.push({ x: p.x, y: p.y, txt: '+30 ⚡', c: '#C4B5FD', life: 1 });
              }
            } else {
              sfxGood();
            }
          } else {
            score += 20;
            sfxGood();
            texts.push({ x: p.x, y: p.y, txt: '+20 ★', c: '#FDE68A', life: 0.9 });
          }
          pickups.splice(i, 1);
          continue;
        }
        if (p.x < -30) pickups.splice(i, 1);
      }

      // Drones
      for (let i = drones.length - 1; i >= 0; i--) {
        const d = drones[i];
        d.x -= d.speed * dt;
        d.y += Math.sin(elapsed * 3.2 + d.bob) * 35 * dt;
        drawDrone(d);

        if (Math.hypot(d.x - heroX, d.y - heroY) < d.r + 22) {
          if (megaTime > 0) {
            burst(d.x, d.y, '#7CF7F0');
            score += 50;
            sfxGood();
            texts.push({ x: d.x, y: d.y, txt: '+50 SMASH!', c: '#7CF7F0', life: 1 });
            drones.splice(i, 1);
            continue;
          } else if (invuln <= 0) {
            hearts -= 1;
            invuln = 1.4;
            burst(d.x, d.y, '#FB7185');
            sfxBad();
            texts.push({ x: heroX, y: heroY - 30, txt: '💥 OUCH!', c: '#FDA4AF', life: 1 });
            drones.splice(i, 1);
            updateHud();
            if (hearts <= 0) { endGame(); return; }
            continue;
          }
        }
        if (d.x < -40) drones.splice(i, 1);
      }

      drawHero(heroX, heroY);

      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.x += p.vx; p.y += p.vy; p.life -= dt * 2.4;
        if (p.life <= 0) { sparks.splice(i, 1); continue; }
        ctx.save(); ctx.globalAlpha = p.life; ctx.fillStyle = p.c;
        ctx.beginPath(); ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
      for (let i = texts.length - 1; i >= 0; i--) {
        const tx = texts[i];
        tx.y -= 38 * dt; tx.life -= dt * 1.25;
        if (tx.life <= 0) { texts.splice(i, 1); continue; }
        ctx.save(); ctx.globalAlpha = Math.min(1, tx.life); ctx.fillStyle = tx.c;
        ctx.font = '800 14px Poppins, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(tx.txt, tx.x, tx.y); ctx.restore();
      }

      updateHud();
      rafId = requestAnimationFrame(loop);
    }

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    document.getElementById('ch-start').addEventListener('click', startGame);

    activeCleanup = () => {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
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
