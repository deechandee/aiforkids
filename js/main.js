/**
 * Main Interactive Controller — AI for Kids | ICT & AI with Deshan & Theekshana (aiforkids.lk)
 * Includes Low-Opacity Ambient Pastel Canvas Animation, Bilingual Engine,
 * 3-Subject Interactive Prompt Makeover Lab, FAQ Accordion, and Seminar Form.
 */
(function () {
  'use strict';

  const CONFIG = window.AIFORKIDS_CONFIG || {};
  const I18N = window.AIFORKIDS_I18N || {};
  const PLACEHOLDERS = CONFIG.placeholders || {};
  const STORAGE_KEY = 'aiforkids_lang';
  const MIRROR_STORAGE_KEY = 'aiforkids_mirror';

  let currentLang = localStorage.getItem(STORAGE_KEY) || 'en';
  if (!I18N[currentLang]) currentLang = 'en';

  let makeoverMode = 'after';
  let makeoverSubject = 'science';
  let typingTimer = null;

  function getNested(obj, path) {
    return path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatWithPlaceholders(text) {
    let resolved = String(text).replace(/\{\{(\w+)\}\}/g, (_, key) => {
      return PLACEHOLDERS[key] !== undefined ? PLACEHOLDERS[key] : '[[to be added]]';
    });
    resolved = escapeHtml(resolved);
    return resolved.replace(/(\[\[[^\]]+\]\])/g, '<span class="placeholder-tag">$1</span>');
  }

  function buildWhatsAppUrl(message) {
    const num = CONFIG.whatsappNumber || '94761416114';
    return `https://wa.me/${num}?text=${encodeURIComponent(message)}`;
  }

  function renderLists(dict) {
    document.querySelectorAll('[data-i18n-list]').forEach((el) => {
      const key = el.getAttribute('data-i18n-list');
      const items = getNested(dict, key);
      if (!Array.isArray(items)) return;

      const isChecklist = el.classList.contains('checklist');
      const isCredList = el.classList.contains('teacher-creds');
      const checkSvg =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
      const capSvg =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>';

      el.innerHTML = items
        .map((item) => {
          if (isCredList && item && typeof item === 'object') {
            const instPart = item.inst ? ` · <span class="inst">${escapeHtml(item.inst)}</span>` : '';
            return `<li>${capSvg}<span><strong>${escapeHtml(item.title)}</strong>${instPart}</span></li>`;
          }
          const formatted = formatWithPlaceholders(item);
          return isChecklist ? `<li>${checkSvg}<span>${formatted}</span></li>` : `<li>${formatted}</li>`;
        })
        .join('');
    });
  }

  function renderPlaceholders() {
    document.querySelectorAll('[data-config-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-config-placeholder');
      const val = PLACEHOLDERS[key] !== undefined ? PLACEHOLDERS[key] : '[[to be added]]';
      if (typeof val === 'string' && /^https?:\/\//i.test(val.trim())) {
        const safeUrl = escapeHtml(val.trim());
        el.innerHTML = `<a href="${safeUrl}" target="_blank" rel="noopener noreferrer" class="config-ext-link">${safeUrl}</a>`;
      } else {
        el.innerHTML = formatWithPlaceholders(val);
      }
    });

    const socials = CONFIG.socials || {};
    document.querySelectorAll('[data-social]').forEach((el) => {
      const network = el.getAttribute('data-social');
      const val = socials[network];
      const tag = el.querySelector('.social-state');
      if (val && !val.startsWith('[[')) {
        el.setAttribute('href', val);
        el.setAttribute('target', '_blank');
        el.setAttribute('rel', 'noopener noreferrer');
        if (tag) tag.textContent = '';
      } else {
        el.setAttribute('href', '#contact-footer');
        el.removeAttribute('target');
        if (tag) tag.innerHTML = '<span class="placeholder-tag">[[links]]</span>';
      }
    });
  }

  function renderMakeover(animateTyping) {
    const dict = I18N[currentLang];
    if (!dict || !dict.month01 || !dict.month01.examples) return;

    const ex = dict.month01.examples[makeoverSubject] || dict.month01.examples.science;
    const promptEl = document.getElementById('makeover-prompt');
    const noteEl = document.getElementById('makeover-note');
    const scoreEl = document.getElementById('makeover-score');
    if (!promptEl || !noteEl || !scoreEl) return;

    const targetText = makeoverMode === 'before' ? ex.beforeText : ex.afterText;
    noteEl.textContent = makeoverMode === 'before' ? ex.beforeNote : ex.afterNote;
    scoreEl.textContent = makeoverMode === 'before' ? ex.beforeScore : ex.afterScore;
    scoreEl.className = makeoverMode === 'before' ? 'score-pill low' : 'score-pill high';

    if (typingTimer) {
      clearInterval(typingTimer);
      typingTimer = null;
    }

    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (animateTyping && !reducedMotion) {
      let i = 0;
      const step = Math.max(2, Math.ceil(targetText.length / 28));
      promptEl.innerHTML = '<span class="typing-cursor" aria-hidden="true"></span>';
      typingTimer = setInterval(() => {
        i = Math.min(targetText.length, i + step);
        promptEl.innerHTML = escapeHtml(targetText.slice(0, i)) + '<span class="typing-cursor" aria-hidden="true"></span>';
        if (i >= targetText.length) {
          clearInterval(typingTimer);
          typingTimer = null;
        }
      }, 18);
    } else {
      promptEl.innerHTML = escapeHtml(targetText) + '<span class="typing-cursor" aria-hidden="true"></span>';
    }

    document.querySelectorAll('.makeover-tab').forEach((btn) => {
      const active = btn.getAttribute('data-mode') === makeoverMode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    document.querySelectorAll('.subject-pill').forEach((btn) => {
      const active = btn.getAttribute('data-subject') === makeoverSubject;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  function renderFaq(dict) {
    const container = document.getElementById('faq-list');
    if (!container || !dict.faq || !Array.isArray(dict.faq.items)) return;

    const openIdx = Array.from(container.children).findIndex((item) => item.classList.contains('open'));

    container.innerHTML = dict.faq.items
      .map((item, idx) => {
        const isOpen = idx === (openIdx >= 0 ? openIdx : 0);
        return `
          <div class="faq-item${isOpen ? ' open' : ''}">
            <button class="faq-trigger" type="button" aria-expanded="${isOpen}" aria-controls="faq-panel-${idx}">
              <span>${escapeHtml(item.q)}</span>
              <span class="faq-icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
              </span>
            </button>
            <div class="faq-panel" id="faq-panel-${idx}" style="${isOpen ? 'max-height: 420px;' : ''}">
              <div class="faq-panel-inner">${formatWithPlaceholders(item.a)}</div>
            </div>
          </div>
        `;
      })
      .join('');

    container.querySelectorAll('.faq-trigger').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.faq-item');
        const panel = item.querySelector('.faq-panel');
        const wasOpen = item.classList.contains('open');

        container.querySelectorAll('.faq-item.open').forEach((other) => {
          other.classList.remove('open');
          other.querySelector('.faq-trigger').setAttribute('aria-expanded', 'false');
          other.querySelector('.faq-panel').style.maxHeight = null;
        });

        if (!wasOpen) {
          item.classList.add('open');
          btn.setAttribute('aria-expanded', 'true');
          panel.style.maxHeight = panel.scrollHeight + 'px';
        }
      });
    });
  }

  function applyLanguage(lang) {
    if (!I18N[lang]) return;
    currentLang = lang;
    localStorage.setItem(STORAGE_KEY, lang);
    document.documentElement.lang = lang;

    const dict = I18N[lang];
    const isCurriculum = document.body.dataset.page === 'curriculum';
    document.title = isCurriculum ? dict.metaTitleCurriculum : dict.metaTitle;

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      const val = getNested(dict, key);
      if (typeof val === 'string') {
        el.innerHTML = formatWithPlaceholders(val);
      }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      const val = getNested(dict, key);
      if (typeof val === 'string') {
        el.setAttribute('placeholder', val);
      }
    });

    renderLists(dict);
    renderMakeover();
    renderFaq(dict);
    renderPlaceholders();

    // Sync general, grade-specific, and ICT WhatsApp CTAs
    const waDefault = buildWhatsAppUrl(dict.waPrefill);
    const waG67 = buildWhatsAppUrl(dict.waPrefillG67 || dict.waPrefill);
    const waG89 = buildWhatsAppUrl(dict.waPrefillG89 || dict.waPrefill);
    const waG1011 = buildWhatsAppUrl(dict.waPrefillG1011 || dict.waPrefill);
    const waIct = buildWhatsAppUrl(dict.waPrefillIct || dict.waPrefill);

    document.querySelectorAll('[data-wa-link]').forEach((link) => {
      const variant = link.getAttribute('data-wa-link');
      if (variant === 'g67') {
        link.setAttribute('href', waG67);
      } else if (variant === 'g89') {
        link.setAttribute('href', waG89);
      } else if (variant === 'g1011') {
        link.setAttribute('href', waG1011);
      } else if (variant === 'ict') {
        link.setAttribute('href', waIct);
      } else {
        link.setAttribute('href', waDefault);
      }
    });

    document.querySelectorAll('.lang-btn').forEach((btn) => {
      const active = btn.getAttribute('data-lang') === lang;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  function initHeaderAndNav() {
    const header = document.querySelector('.site-header');
    const toggle = document.getElementById('menu-toggle');
    const drawer = document.getElementById('mobile-nav');

    const onScroll = () => {
      if (header) header.classList.toggle('scrolled', window.scrollY > 12);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (toggle && drawer) {
      const positionDrawer = () => {
        if (!header) return;
        const rect = header.getBoundingClientRect();
        drawer.style.top = Math.max(76, Math.round(rect.bottom + 8)) + 'px';
      };

      const setOpen = (open) => {
        if (open) positionDrawer();
        drawer.classList.toggle('open', open);
        toggle.setAttribute('aria-expanded', String(open));
      };

      window.addEventListener('scroll', () => {
        if (drawer.classList.contains('open')) positionDrawer();
      }, { passive: true });
      window.addEventListener('resize', () => {
        if (drawer.classList.contains('open')) positionDrawer();
      });

      toggle.addEventListener('click', () => {
        setOpen(!drawer.classList.contains('open'));
      });

      drawer.querySelectorAll('a').forEach((a) => {
        a.addEventListener('click', () => setOpen(false));
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') setOpen(false);
      });
    }
  }

  function initLanguageToggle() {
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const lang = btn.getAttribute('data-lang');
        if (lang && lang !== currentLang) {
          applyLanguage(lang);
        }
      });
    });
  }

  function initMakeoverControls() {
    document.querySelectorAll('.makeover-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        makeoverMode = tab.getAttribute('data-mode') || 'after';
        renderMakeover(true);
      });
    });

    document.querySelectorAll('.subject-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        makeoverSubject = btn.getAttribute('data-subject') || 'science';
        renderMakeover(true);
      });
    });
  }

  function initSeminarForm() {
    const form = document.getElementById('seminar-form');
    const statusBox = document.getElementById('seminar-form-status');
    const submitBtn = document.getElementById('seminar-submit-btn');
    if (!form || !statusBox) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const dict = I18N[currentLang].seminar;

      const parentName = form.parentName.value.trim();
      const phone = form.phone.value.trim();
      const email = form.email.value.trim();
      const gradeEl = form.querySelector('input[name="grade"]:checked');
      const grade = gradeEl ? gradeEl.value : 'Grade 6-7';

      if (!parentName || !phone || !email) {
        statusBox.className = 'form-status error show';
        statusBox.textContent = dict.errRequired;
        return;
      }

      const payload = {
        parentName,
        phone,
        grade,
        email,
        language: currentLang,
        submittedAt: new Date().toISOString(),
        source: 'aiforkids.lk',
      };

      const waSummary =
        currentLang === 'si'
          ? `ආයුබෝවන්! මම නොමිලේ AI Seminar එකට ලියාපදිංචි වෙන්න කැමතියි.\nදෙමාපියාගේ නම: ${parentName}\nWhatsApp/දුරකථන: ${phone}\nදරුවාගේ ශ්‍රේණිය: ${grade}\nEmail: ${email}`
          : `Hi! I'd like to register for the Free 1-Hour AI Seminar.\nParent Name: ${parentName}\nPhone/WhatsApp: ${phone}\nChild's Grade: ${grade}\nEmail: ${email}`;

      const waConfirmUrl = buildWhatsAppUrl(waSummary);
      const emailSubject = encodeURIComponent(`Free Seminar Registration — ${parentName} (${grade})`);
      const emailBody = encodeURIComponent(waSummary);
      const mailtoUrl = `mailto:${CONFIG.email || 'aidteducation@gmail.com'}?subject=${emailSubject}&body=${emailBody}`;

      const endpoint = (CONFIG.seminarFormEndpoint || '').trim();

      if (endpoint) {
        try {
          if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = dict.submitting;
          }
          await fetch(endpoint, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });

          statusBox.className = 'form-status success show';
          statusBox.innerHTML = `
            <strong>${escapeHtml(dict.successTitle)}</strong>
            <p style="margin-top:4px;">${escapeHtml(dict.successBodySheet)}</p>
            <div class="form-status-actions">
              <a class="btn btn-whatsapp btn-sm" href="${waConfirmUrl}" target="_blank" rel="noopener noreferrer">${escapeHtml(dict.sendWaBtn)}</a>
            </div>
          `;
          form.reset();
        } catch (_) {
          showFallbackSuccess();
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = dict.submitBtn;
          }
        }
      } else {
        showFallbackSuccess();
      }

      function showFallbackSuccess() {
        statusBox.className = 'form-status success show';
        statusBox.innerHTML = `
          <strong>${escapeHtml(dict.successTitle)}</strong>
          <p style="margin-top:4px;">${escapeHtml(dict.successBodyFallback)}</p>
          <div class="form-status-actions">
            <a class="btn btn-whatsapp btn-sm" href="${waConfirmUrl}" target="_blank" rel="noopener noreferrer">${escapeHtml(dict.sendWaBtn)}</a>
            <a class="btn btn-soft btn-sm" href="${mailtoUrl}">${escapeHtml(dict.sendEmailBtn)}</a>
          </div>
        `;
      }
    });
  }

  function initRevealObserver() {
    const nodes = document.querySelectorAll('.reveal');
    if (!nodes.length || !('IntersectionObserver' in window)) {
      nodes.forEach((n) => n.classList.add('visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: '0px 0px 100px 0px' }
    );

    nodes.forEach((n) => observer.observe(n));
  }

  /**
   * Low-Opacity Robotic AI Circuit-Trace & Neural Pulse Background Animation
   * Draws clean orthogonal/45-degree pastel circuit paths with travelling light pulses
   * and delicate floating hexagonal AI nodes at very low opacity.
   */
  function initAmbientCanvas() {
    const canvas = document.getElementById('ambient-bg-canvas');
    if (!canvas) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let circuits = [];
    let nodes = [];
    let rafId = null;

    function buildCircuits() {
      const traceCount = width < 640 ? 6 : 12;
      circuits = [];
      for (let i = 0; i < traceCount; i++) {
        const isPurple = i % 2 === 0;
        const startX = ((i + 0.5) / traceCount) * width + (Math.random() - 0.5) * 60;
        const startY = Math.random() * height * 0.25;
        const pts = [{ x: startX, y: startY }];
        let cx = startX;
        let cy = startY;
        const segs = 4;
        for (let s = 0; s < segs; s++) {
          const stepY = 70 + Math.random() * 120;
          const diag = (Math.random() > 0.5 ? 1 : -1) * (36 + Math.random() * 64);
          if (s % 2 === 0) {
            cy += stepY;
            pts.push({ x: cx, y: cy });
          } else {
            cx += diag;
            cy += Math.abs(diag);
            pts.push({ x: cx, y: cy });
          }
        }
        circuits.push({
          pts,
          t: Math.random(),
          speed: 0.0014 + Math.random() * 0.0014,
          stroke: isPurple ? 'rgba(140, 82, 255, 0.11)' : 'rgba(56, 180, 178, 0.12)',
          pulse: isPurple ? 'rgba(140, 82, 255, 0.38)' : 'rgba(56, 180, 178, 0.40)',
        });
      }
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      buildCircuits();

      const count = width < 640 ? 12 : 22;
      const glyphs = ['01', 'AI', '{ }', '<>', '::', '[]'];
      nodes = Array.from({ length: count }, (_, idx) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        kind: idx % 3 === 0 ? 'chip' : idx % 3 === 1 ? 'glyph' : 'spark',
        glyph: glyphs[idx % glyphs.length],
        r: idx % 3 === 0 ? 11 + Math.random() * 8 : 5 + Math.random() * 4,
        color: idx % 2 === 0 ? 'rgba(140, 82, 255, 0.16)' : 'rgba(56, 180, 178, 0.18)',
      }));
    }

    function drawChip(x, y, s, color) {
      const h = s / 2;
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.1;
      ctx.strokeRect(x - h, y - h, s, s);
      // tiny microchip pins on 4 sides (no circles!)
      const p = 3;
      ctx.beginPath();
      ctx.moveTo(x - h * 0.4, y - h); ctx.lineTo(x - h * 0.4, y - h - p);
      ctx.moveTo(x + h * 0.4, y - h); ctx.lineTo(x + h * 0.4, y - h - p);
      ctx.moveTo(x - h * 0.4, y + h); ctx.lineTo(x - h * 0.4, y + h + p);
      ctx.moveTo(x + h * 0.4, y + h); ctx.lineTo(x + h * 0.4, y + h + p);
      ctx.moveTo(x - h, y - h * 0.4); ctx.lineTo(x - h - p, y - h * 0.4);
      ctx.moveTo(x - h, y + h * 0.4); ctx.lineTo(x - h - p, y + h * 0.4);
      ctx.moveTo(x + h, y - h * 0.4); ctx.lineTo(x + h + p, y - h * 0.4);
      ctx.moveTo(x + h, y + h * 0.4); ctx.lineTo(x + h + p, y + h * 0.4);
      ctx.stroke();
    }

    function drawSpark(x, y, r, color) {
      // 4-point AI star sparkle (no circles!)
      ctx.beginPath();
      ctx.moveTo(x, y - r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.quadraticCurveTo(x, y, x, y + r);
      ctx.quadraticCurveTo(x, y, x - r, y);
      ctx.quadraticCurveTo(x, y, x, y - r);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    }

    function pointOnPath(pts, t) {
      const segCount = pts.length - 1;
      const scaled = t * segCount;
      const idx = Math.min(segCount - 1, Math.floor(scaled));
      const localT = scaled - idx;
      const a = pts[idx];
      const b = pts[idx + 1];
      return {
        x: a.x + (b.x - a.x) * localT,
        y: a.y + (b.y - a.y) * localT,
      };
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);

      // 1. Draw low-opacity robotic PCB circuit traces + square solder pads + travelling light beam
      for (let i = 0; i < circuits.length; i++) {
        const c = circuits[i];
        ctx.beginPath();
        ctx.moveTo(c.pts[0].x, c.pts[0].y);
        for (let j = 1; j < c.pts.length; j++) {
          ctx.lineTo(c.pts[j].x, c.pts[j].y);
        }
        ctx.strokeStyle = c.stroke;
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Square microchip pads at start & end (no circles!)
        const start = c.pts[0];
        const end = c.pts[c.pts.length - 1];
        ctx.strokeStyle = c.stroke;
        ctx.strokeRect(start.x - 2.5, start.y - 2.5, 5, 5);
        ctx.strokeRect(end.x - 2.5, end.y - 2.5, 5, 5);

        // Moving diamond AI signal packet
        c.t = (c.t + c.speed) % 1;
        const pos = pointOnPath(c.pts, c.t);
        ctx.save();
        ctx.translate(pos.x, pos.y);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = c.pulse;
        ctx.fillRect(-3, -3, 6, 6);
        ctx.restore();
      }

      // 2. Draw floating microchips, 4-point AI sparkles & faint code glyphs (zero circles!)
      ctx.font = '600 11px ui-monospace, SFMono-Regular, Menlo, monospace';
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;

        if (n.x < -30) n.x = width + 30;
        if (n.x > width + 30) n.x = -30;
        if (n.y < -30) n.y = height + 30;
        if (n.y > height + 30) n.y = -30;

        if (n.kind === 'chip') {
          drawChip(n.x, n.y, n.r, n.color);
        } else if (n.kind === 'glyph') {
          ctx.fillStyle = n.color;
          ctx.fillText(n.glyph, n.x, n.y);
        } else {
          drawSpark(n.x, n.y, n.r, n.color);
        }
      }

      rafId = window.requestAnimationFrame(draw);
    }

    resize();
    draw();

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 160);
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && !rafId) {
        draw();
      }
    });
  }

  function initSeminarCountdown() {
    const semEl = document.getElementById('cd-seminar-val');
    const batchEl = document.getElementById('cd-batch-val');
    if (!semEl && !batchEl) return;

    function nextTargetDate(monthIdxZeroBased, day, hour, minute) {
      const now = new Date();
      let y = now.getFullYear();
      let target;
      if (monthIdxZeroBased === null) {
        // Next upcoming day of current or next month (Sri Lanka UTC+05:30)
        let m = now.getMonth();
        target = new Date(`${y}-${String(m + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00+05:30`);
        if (target.getTime() <= now.getTime()) {
          m += 1;
          if (m > 11) { m = 0; y += 1; }
          target = new Date(`${y}-${String(m + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00+05:30`);
        }
      } else {
        target = new Date(`${y}-${String(monthIdxZeroBased + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00+05:30`);
        if (target.getTime() <= now.getTime()) {
          target = new Date(`${y + 1}-${String(monthIdxZeroBased + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00+05:30`);
        }
      }
      return target;
    }

    function fmtDiff(ms) {
      if (ms <= 0) return 'Live Now';
      const totalMin = Math.floor(ms / 60000);
      const d = Math.floor(totalMin / 1440);
      const h = Math.floor((totalMin % 1440) / 60);
      const m = totalMin % 60;
      return `${d}d : ${String(h).padStart(2, '0')}h : ${String(m).padStart(2, '0')}m`;
    }

    const semTarget = nextTargetDate(null, 27, 19, 0);
    const batchTarget = nextTargetDate(0, 4, 18, 30);

    function tick() {
      const now = Date.now();
      if (semEl) semEl.textContent = fmtDiff(semTarget.getTime() - now);
      if (batchEl) batchEl.textContent = fmtDiff(batchTarget.getTime() - now);
    }

    tick();
    setInterval(tick, 30000);
  }

  function initGameLauncher() {
    const btns = document.querySelectorAll('[data-launch-game]');
    if (!btns.length) return;

    function refreshBestTags() {
      try {
        const saved = JSON.parse(localStorage.getItem('afk_games_best_v1') || '{}');
        document.querySelectorAll('[data-best-for]').forEach((el) => {
          const id = el.getAttribute('data-best-for');
          if (saved[id] != null) {
            el.textContent = (currentLang === 'si' ? 'ඉහළම ලකුණු: ' : 'Best: ') + saved[id];
            el.classList.add('has-score');
          }
        });
      } catch (_) {}
    }

    refreshBestTags();
    window.addEventListener('afk-games-score', refreshBestTags);

    let loadPromise = null;
    function ensureGamesBundle() {
      if (window.AFKGames) return Promise.resolve(window.AFKGames);
      if (loadPromise) return loadPromise;
      loadPromise = new Promise((resolve, reject) => {
        if (!document.getElementById('afk-games-css')) {
          const link = document.createElement('link');
          link.id = 'afk-games-css';
          link.rel = 'stylesheet';
          link.href = 'css/games.css?v=20261219v3';
          document.head.appendChild(link);
        }
        const script = document.createElement('script');
        script.src = 'js/games.js?v=20261219v3';
        script.async = true;
        script.onload = () => resolve(window.AFKGames);
        script.onerror = () => { loadPromise = null; reject(new Error('Failed to load games')); };
        document.head.appendChild(script);
      });
      return loadPromise;
    }

    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const gameId = btn.getAttribute('data-launch-game');
        btn.disabled = true;
        ensureGamesBundle()
          .then((api) => {
            btn.disabled = false;
            if (api && typeof api.open === 'function') api.open(gameId);
          })
          .catch(() => {
            btn.disabled = false;
          });
      });
    });
  }

  function initMirrorToggle() {
    const btns = document.querySelectorAll('[data-mirror-toggle]');
    if (!btns.length) return;

    function applyMirror(enabled) {
      document.body.classList.toggle('site-mirrored', enabled);
      try {
        localStorage.setItem(MIRROR_STORAGE_KEY, enabled ? '1' : '0');
      } catch (_) {}
      btns.forEach((btn) => {
        btn.classList.toggle('active', enabled);
        btn.setAttribute('aria-pressed', String(enabled));
      });
    }

    let initial = false;
    try {
      initial = localStorage.getItem(MIRROR_STORAGE_KEY) === '1';
    } catch (_) {}
    applyMirror(initial);

    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        applyMirror(!document.body.classList.contains('site-mirrored'));
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initAmbientCanvas();
    initHeaderAndNav();
    initLanguageToggle();
    initMirrorToggle();
    initMakeoverControls();
    initSeminarForm();
    initSeminarCountdown();
    initGameLauncher();
    initRevealObserver();
    applyLanguage(currentLang);
  });
})();
