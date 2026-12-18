/**
 * Elias Interactive Editorial Teacher Showcases (Vanilla JS)
 * Powers both separate teacher showcases (Deshan Wijayasundara & Theekshana Dunukara):
 * - Masked letter-by-letter name reveal + bottom-up portrait reveal on scroll
 * - Subtle mouse parallax depth + SVG ink/duotone spotlight lens + custom cursor
 * - Interactive 3D hardcover activity book carousel (tilt, hover peek, click to open)
 * - Self-writing bilingual letter pad with stamp + wax-sealed postmarked envelope animation
 */
(function () {
  'use strict';

  const TEACHER_DATA = {
    en: {
      deshan: {
        books: [
          {
            label: 'Month 01 · Teal Book',
            title: 'Prompt Pro 6–7',
            coverLines: ['PROMPT', 'PRO', 'GR 6–7'],
            topics: ['AI Basics', 'Safety Rules'],
            colors: { cover: '#BFECE8', type: '#170044', spine: '#1E8A88' },
            chapter: 'Week 01',
            chapterTitle: 'What is AI?',
            text: 'Data → Learn → Answer. Students explore how AI learns, practise chatbot role-play, and master the 3 golden safety rules.',
          },
          {
            label: 'Month 01 · Formula',
            title: 'Prompt Craft',
            coverLines: ['TASK +', 'CONTEXT +', 'FORMAT'],
            topics: ['Prompt Card', 'Score 0–5'],
            colors: { cover: '#DDD0FF', type: '#170044', spine: '#6E3AD9' },
            chapter: 'Week 03',
            chapterTitle: 'Strong Prompts',
            text: 'Turning vague questions like "Tell me science" into clear, structured prompts students can verify with textbooks.',
          },
        ],
        letter: {
          eyebrow: 'Note from Deshan',
          greeting: 'Dear parents & students,',
          stamp: 'SAFE AI',
          postmark: 'LIVE',
          seal: 'DW',
          sealing: 'Sealed for next class',
          counter: 'Note',
          messages: [
            'Clear thinking comes first. Every student learns how AI works before typing a single prompt.',
            'Our printed A4 bilingual book makes it easy for parents to follow every lesson at home.',
            'No hype and no shortcuts — just structured weekly habits your child will use for life.',
          ],
        },
        clickHint: 'Click book',
        closeHint: 'Click to close',
      },
      theekshana: {
        books: [
          {
            label: 'Month 01 · Purple Book',
            title: 'Prompt Pro 8–9',
            coverLines: ['PROMPT', 'PRO', 'GR 8–9'],
            topics: ['Makeover', 'Score Card'],
            colors: { cover: '#DDD0FF', type: '#170044', spine: '#6E3AD9' },
            chapter: 'Week 04',
            chapterTitle: 'Prompt Makeover',
            text: 'One job per prompt, clear words, and a 0–5 score card before/after challenge leading to the Month 01 PROMPT PRO badge.',
          },
          {
            label: 'Course Journey',
            title: 'Build With AI',
            coverLines: ['GAMES,', 'WEBSITES', '& MORE'],
            topics: ['Projects', 'Automation'],
            colors: { cover: '#BFECE8', type: '#170044', spine: '#1E8A88' },
            chapter: 'Roadmap',
            chapterTitle: 'Hands-On Skills',
            text: 'Step-by-step progression from AI basics and content generation to games, websites, automation, and prompt engineering.',
          },
        ],
        letter: {
          eyebrow: 'Note from Theekshana',
          greeting: 'Dear parents & students,',
          stamp: 'PROMPT PRO',
          postmark: 'DUBAI',
          seal: 'TD',
          sealing: 'Sealed for next class',
          counter: 'Note',
          messages: [
            'Good questions create great thinkers. We guide every student step by step in small live sessions.',
            'Safety is built into Day 1: no personal info, check every answer, and use AI only with permission.',
            'From Grade 6 to 9, students build real digital confidence they can carry into school and beyond.',
          ],
        },
        clickHint: 'Click book',
        closeHint: 'Click to close',
      },
    },
    si: {
      deshan: {
        books: [
          {
            label: 'පළමු මාසය · Teal පොත',
            title: 'Prompt Pro 6–7',
            coverLines: ['PROMPT', 'PRO', 'GR 6–7'],
            topics: ['AI මූලික', 'ආරක්ෂාව'],
            colors: { cover: '#BFECE8', type: '#170044', spine: '#1E8A88' },
            chapter: 'සතිය 01',
            chapterTitle: 'AI කියන්නේ මොකක්ද?',
            text: 'Data → Learn → Answer. AI ඉගෙන ගන්නා හැටි සහ පුද්ගලික තොරතුරු නොදී ආරක්ෂිතව භාවිතා කරන රන් නීති 3.',
          },
          {
            label: 'පළමු මාසය · සූත්‍රය',
            title: 'Prompt Craft',
            coverLines: ['TASK +', 'CONTEXT +', 'FORMAT'],
            topics: ['Prompt Card', 'ලකුණු 0–5'],
            colors: { cover: '#DDD0FF', type: '#170044', spine: '#6E3AD9' },
            chapter: 'සතිය 03',
            chapterTitle: 'හොඳ Prompt එකක්',
            text: '"Tell me science" වැනි සරල ප්‍රශ්නයක් පැහැදිලි, පිළිවෙළ සහ පෙළපොතෙන් පරීක්ෂා කළ හැකි prompt එකක් කරන හැටි.',
          },
        ],
        letter: {
          eyebrow: 'දේශාන්ගේ සටහන',
          greeting: 'ආදරණීය දෙමාපියන් සහ දරුවනි,',
          stamp: 'SAFE AI',
          postmark: 'LIVE',
          seal: 'DW',
          sealing: 'ඊළඟ පන්තියට සූදානම්',
          counter: 'සටහන',
          messages: [
            'මුලින්ම නිවැරදිව හිතන විදිහ. සෑම දරුවෙක්ම AI වැඩ කරන හැටි තේරුම් අරන් ආරක්ෂිතව ඉදිරියට යනවා.',
            'නිවසටම එවන මුද්‍රිත A4 දෙභාෂා පොත නිසා දෙමාපියන්ටත් හැම පාඩමක්ම පහසුවෙන් බලාගත හැකියි.',
            'අනවශ්‍ය පොරොන්දු නැහැ — දරුවාගේ අනාගතයටම වටිනා පිළිවෙළ පුරුදු සතියෙන් සතිය ගොඩනඟනවා.',
          ],
        },
        clickHint: 'පොත අරින්න',
        closeHint: 'වසන්න',
      },
      theekshana: {
        books: [
          {
            label: 'පළමු මාසය · Purple පොත',
            title: 'Prompt Pro 8–9',
            coverLines: ['PROMPT', 'PRO', 'GR 8–9'],
            topics: ['Makeover', 'Score Card'],
            colors: { cover: '#DDD0FF', type: '#170044', spine: '#6E3AD9' },
            chapter: 'සතිය 04',
            chapterTitle: 'Prompt Makeover',
            text: 'එක prompt එකකට එක කාර්යයක් සහ 0–5 ලකුණු කාඩ්පත සමඟ පළමු මාසයේ PROMPT PRO badge එක දිනාගැනීම.',
          },
          {
            label: 'පාඨමාලා ගමන',
            title: 'Build With AI',
            coverLines: ['GAMES,', 'WEBSITES', '& MORE'],
            topics: ['නිර්මාණ', 'Automation'],
            colors: { cover: '#BFECE8', type: '#170044', spine: '#1E8A88' },
            chapter: 'ඉදිරි ගමන',
            chapterTitle: 'ප්‍රායෝගික හැකියාවන්',
            text: 'AI මූලික දැනුමෙන් පටන් අරන් content, games, websites, automation හරහා prompt engineering මට්ටම දක්වා.',
          },
        ],
        letter: {
          eyebrow: 'තීක්ෂණගේ සටහන',
          greeting: 'ආදරණීය දෙමාපියන් සහ දරුවනි,',
          stamp: 'PROMPT PRO',
          postmark: 'DUBAI',
          seal: 'TD',
          sealing: 'ඊළඟ පන්තියට සූදානම්',
          counter: 'සටහන',
          messages: [
            'හොඳ ප්‍රශ්න අහන දරුවා හොඳින් හිතන්න ඉගෙන ගන්නවා. අපි සජීවී පන්තිවලදී පියවරෙන් පියවර මඟ පෙන්වනවා.',
            'පළමු දවසේ සිටම ආරක්ෂාව: පුද්ගලික තොරතුරු නොදීම, සෑම පිළිතුරක්ම පරීක්ෂා කිරීම සහ අවසරයෙන් භාවිතය.',
            '6 සිට 9 ශ්‍රේණි දක්වා සෑම දරුවෙකුටම පාසලේදීත් ජීවිතයේදීත් විශ්වාසයෙන් ඉදිරියට යන හැකියාවක්.',
          ],
        },
        clickHint: 'පොත අරින්න',
        closeHint: 'වසන්න',
      },
    },
  };

  function tomorrowLabel() {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function splitMaskedLetters(container, fromAbove) {
    const text = container.getAttribute('data-word') || container.textContent.trim();
    const chars = [...text];
    const total = chars.length;
    container.innerHTML = chars
      .map((ch, idx) => {
        const order = fromAbove ? total - 1 - idx : idx;
        const delay = (fromAbove ? 0.22 : 0.06) + order * 0.042;
        return `<span class="ea-letter-mask"><span class="ea-letter-inner${fromAbove ? ' from-above' : ''}" style="transition-delay:${delay.toFixed(3)}s">${escapeHtml(ch)}</span></span>`;
      })
      .join('');
  }

  function initTeacherCard(card) {
    const teacherKey = card.getAttribute('data-teacher');
    if (!teacherKey) return;

    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    // 1. Split giant name letters for masked reveal
    card.querySelectorAll('.ea-layer-base .ea-name-first').forEach((el) => splitMaskedLetters(el, false));
    card.querySelectorAll('.ea-layer-base .ea-name-last').forEach((el) => splitMaskedLetters(el, true));

    // Reveal on scroll
    let onScreen = false;
    if (reducedMotion || !('IntersectionObserver' in window)) {
      card.classList.add('is-revealed');
      onScreen = true;
    } else {
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            onScreen = entry.isIntersecting;
            if (entry.isIntersecting) {
              card.classList.add('is-revealed');
            }
          });
        },
        { threshold: 0.14 }
      );
      obs.observe(card);
    }

    // 2. Parallax depth + Ink Spotlight + Custom Cursor (desktop mouse only)
    const canvasEl = card.querySelector('.ea-canvas');
    const cursorLayer = card.querySelector('.ea-cursor-layer');
    const cursorTrail = card.querySelector('.ea-cursor-trail');
    const cursorDot = card.querySelector('.ea-cursor-dot-wrap');
    const firstEls = card.querySelectorAll('.ea-name-first');
    const lastEls = card.querySelectorAll('.ea-name-last');
    const portraitEls = card.querySelectorAll('.ea-portrait');

    if (finePointer && !reducedMotion && canvasEl) {
      card.classList.add('ea-has-cursor');

      let curX = 0, curY = 0;
      let targetX = 0, targetY = 0;
      let spotX = 0, spotY = 0, spotCurX = 0, spotCurY = 0;
      let spotR = 0, spotTargetR = 0;
      let normX = 0, normY = 0, smoothNX = 0, smoothNY = 0;
      let inside = false;
      let rafRunning = false;

      function tick() {
        curX += (targetX - curX) * 0.22;
        curY += (targetY - curY) * 0.22;
        spotCurX += (spotX - spotCurX) * 0.2;
        spotCurY += (spotY - spotCurY) * 0.2;
        spotR += (spotTargetR - spotR) * 0.16;
        smoothNX += (normX - smoothNX) * 0.1;
        smoothNY += (normY - smoothNY) * 0.1;

        if (cursorTrail) cursorTrail.style.transform = `translate3d(${curX}px, ${curY}px, 0)`;
        if (cursorDot) cursorDot.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;

        if (window.innerWidth >= 960) {
          canvasEl.style.setProperty('--ea-spot-x', `${spotCurX.toFixed(1)}px`);
          canvasEl.style.setProperty('--ea-spot-y', `${spotCurY.toFixed(1)}px`);
          canvasEl.style.setProperty('--ea-spot-r', `${spotR.toFixed(1)}px`);

          const fx = (-smoothNX * 6).toFixed(2);
          const fy = (-smoothNY * 3).toFixed(2);
          const lx = (-smoothNX * 9).toFixed(2);
          const ly = (-smoothNY * 3.5).toFixed(2);
          const px = (smoothNX * 12).toFixed(2);

          firstEls.forEach((el) => (el.style.transform = `translate3d(${fx}px, ${fy}px, 0)`));
          lastEls.forEach((el) => (el.style.transform = `translate3d(${lx}px, ${ly}px, 0)`));
          portraitEls.forEach((el) => (el.style.transform = `translate3d(${px}px, 0, 0)`));
        }

        const stillMoving =
          inside ||
          spotR > 0.4 ||
          Math.abs(smoothNX) > 0.005 ||
          Math.abs(smoothNY) > 0.005;

        if (stillMoving) {
          requestAnimationFrame(tick);
        } else {
          rafRunning = false;
          canvasEl.style.setProperty('--ea-spot-r', '0px');
        }
      }

      card.addEventListener(
        'pointermove',
        (e) => {
          const cardRect = card.getBoundingClientRect();
          const canvasRect = canvasEl.getBoundingClientRect();
          targetX = e.clientX - cardRect.left;
          targetY = e.clientY - cardRect.top;
          spotX = e.clientX - canvasRect.left;
          spotY = e.clientY - canvasRect.top;
          normX = ((e.clientX - cardRect.left) / cardRect.width) * 2 - 1;
          normY = ((e.clientY - cardRect.top) / cardRect.height) * 2 - 1;

          if (!inside) {
            inside = true;
            curX = targetX;
            curY = targetY;
            spotCurX = spotX;
            spotCurY = spotY;
            if (cursorTrail) cursorTrail.style.opacity = '1';
            if (cursorDot) cursorDot.style.opacity = '1';
          }

          const overInteractive = e.target.closest('.ea-book-frame, .ea-pad, .ea-intro');
          spotTargetR = window.innerWidth >= 960 && !overInteractive ? 128 : 0;

          if (cursorLayer) {
            const hoveredBook = e.target.closest('.ea-book-frame');
            if (hoveredBook && !hoveredBook.classList.contains('is-open')) cursorLayer.setAttribute('data-mode', 'read');
            else if (e.target.closest('a, button')) cursorLayer.setAttribute('data-mode', 'link');
            else cursorLayer.setAttribute('data-mode', 'dot');
          }

          if (!rafRunning) {
            rafRunning = true;
            requestAnimationFrame(tick);
          }
        },
        { passive: true }
      );

      card.addEventListener('pointerleave', () => {
        inside = false;
        normX = 0;
        normY = 0;
        spotTargetR = 0;
        if (cursorTrail) cursorTrail.style.opacity = '0';
        if (cursorDot) cursorDot.style.opacity = '0';
      });
    }

    // 3. Interactive 3D Hardcover Activity Book Carousel
    const bookFrame = card.querySelector('.ea-book-frame');
    const book3d = card.querySelector('.ea-book-3d');
    const bookLabel = card.querySelector('.ea-book-label');
    const bookTopics = card.querySelector('.ea-book-topics');
    const bookHint = card.querySelector('.ea-book-hint');
    let bookIdx = 0;
    let bookOpen = false;
    let bookHovered = false;
    let bookCycleTimer = null;

    function getLang() {
      return document.documentElement.lang === 'si' ? 'si' : 'en';
    }

    function renderBook() {
      const langData = TEACHER_DATA[getLang()][teacherKey];
      const book = langData.books[bookIdx % langData.books.length];
      if (!book || !book3d) return;

      book3d.style.setProperty('--ea-cover', book.colors.cover);
      book3d.style.setProperty('--ea-cover-type', book.colors.type);
      book3d.style.setProperty('--ea-spine', book.colors.spine);

      const spineText = book3d.querySelector('.ea-book-spine span');
      const titleEl = book3d.querySelector('.ea-book-title');
      const chapterEl = book3d.querySelector('.ea-book-page-chapter');
      const insideTitleEl = book3d.querySelector('.ea-book-inside-title');
      const pageTextEl = book3d.querySelector('.ea-book-page-text');

      if (spineText) spineText.textContent = book.title;
      if (titleEl) titleEl.innerHTML = book.coverLines.map((l) => `<span style="display:block">${escapeHtml(l)}</span>`).join('');
      if (chapterEl) chapterEl.textContent = book.chapter;
      if (insideTitleEl) insideTitleEl.textContent = book.chapterTitle;
      if (pageTextEl) pageTextEl.textContent = book.text;
      if (bookLabel) bookLabel.textContent = book.label;
      if (bookTopics) bookTopics.textContent = book.topics.join(' / ');
      if (bookHint) bookHint.textContent = bookOpen ? langData.closeHint : langData.clickHint;
    }

    if (bookFrame && book3d) {
      bookFrame.addEventListener('pointerenter', () => { bookHovered = true; });
      bookFrame.addEventListener('pointerleave', () => {
        bookHovered = false;
        if (!bookOpen) book3d.style.transform = 'rotateY(-24deg) rotateX(6deg)';
      });
      bookFrame.addEventListener('pointermove', (e) => {
        if (reducedMotion || bookOpen) return;
        const rect = bookFrame.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        book3d.style.transform = `rotateY(${(-24 + nx * 13).toFixed(1)}deg) rotateX(${(6 - ny * 7).toFixed(1)}deg)`;
      });
      bookFrame.addEventListener('click', () => {
        if (!bookOpen) {
          bookOpen = true;
          bookFrame.classList.add('is-open');
          bookFrame.setAttribute('aria-expanded', 'true');
          if (cursorLayer) cursorLayer.setAttribute('data-mode', 'dot');
          renderBook();
        } else {
          bookOpen = false;
          bookFrame.classList.remove('is-open');
          bookFrame.setAttribute('aria-expanded', 'false');
          if (cursorLayer) cursorLayer.setAttribute('data-mode', 'read');
          book3d.style.transform = 'rotateY(-24deg) rotateX(6deg)';
          setTimeout(() => {
            bookIdx = (bookIdx + 1) % 2;
            renderBook();
          }, reducedMotion ? 0 : 480);
        }
      });

      // Gentle auto-cycle when closed & not hovered
      if (!reducedMotion) {
        bookCycleTimer = setInterval(() => {
          if (onScreen && !bookHovered && !bookOpen && !document.hidden) {
            book3d.style.opacity = '0';
            setTimeout(() => {
              bookIdx = (bookIdx + 1) % 2;
              renderBook();
              book3d.style.opacity = '1';
            }, 260);
          }
        }, 4600);
      }
    }

    // 4. Self-Writing Bilingual Letter Pad + Wax-Sealed Envelope
    const padInner = card.querySelector('.ea-pad-inner');
    let msgIdx = 0;
    let typed = 0;
    let stage = 'typing'; // typing | pressing | sealing
    let letterTimer = null;

    function renderLetter() {
      if (!padInner) return;
      const letter = TEACHER_DATA[getLang()][teacherKey].letter;
      const msg = letter.messages[msgIdx % letter.messages.length];
      const shown = reducedMotion ? msg : msg.slice(0, typed);
      const finished = shown.length === msg.length;
      const num = String((msgIdx % letter.messages.length) + 1).padStart(2, '0');
      const tot = String(letter.messages.length).padStart(2, '0');

      if (stage !== 'sealing') {
        padInner.innerHTML = `
          <div class="ea-letter-sheet">
            <p class="ea-letter-eyebrow">${escapeHtml(letter.eyebrow)}</p>
            <span class="ea-letter-stamp${finished ? ' is-ready' : ''}${stage === 'pressing' ? ' is-pressed' : ''}">${escapeHtml(letter.stamp)}</span>
            <p class="ea-letter-greeting">${escapeHtml(letter.greeting)}</p>
            <p class="ea-letter-read">${escapeHtml(shown)}${stage === 'typing' && !reducedMotion ? '<span class="ea-letter-caret" aria-hidden="true"></span>' : ''}</p>
            <p class="ea-letter-meta">${escapeHtml(letter.counter)} ${num} / ${tot}</p>
          </div>
        `;
      } else {
        const dateStr = tomorrowLabel();
        padInner.innerHTML = `
          <div class="ea-letter-envelope-view">
            <p class="ea-letter-eyebrow" style="padding-right:0;">${escapeHtml(letter.sealing)} · ${escapeHtml(dateStr)}</p>
            <span aria-hidden="true" class="ea-envelope">
              <span class="ea-envelope-letter"></span>
              <span class="ea-envelope-left"></span>
              <span class="ea-envelope-right"></span>
              <span class="ea-envelope-bottom"></span>
              <span class="ea-envelope-flap"><span class="ea-envelope-flap-shape"></span></span>
              <span class="ea-wax-seal">${escapeHtml(letter.seal)}</span>
              <span class="ea-postmark"><span>${escapeHtml(letter.postmark)}</span><span>${escapeHtml(dateStr)}</span></span>
            </span>
          </div>
        `;
      }
    }

    function stepLetter() {
      if (reducedMotion) {
        renderLetter();
        return;
      }
      if (!onScreen || document.hidden) {
        letterTimer = setTimeout(stepLetter, 500);
        return;
      }

      const letter = TEACHER_DATA[getLang()][teacherKey].letter;
      const msg = letter.messages[msgIdx % letter.messages.length];

      if (stage === 'typing' && typed < msg.length) {
        typed++;
        renderLetter();
        const prev = msg[typed - 1] || '';
        const delay = /[,.—]/.test(prev) ? 260 : 52;
        letterTimer = setTimeout(stepLetter, delay);
      } else if (stage === 'typing') {
        renderLetter();
        letterTimer = setTimeout(() => {
          stage = 'pressing';
          renderLetter();
          letterTimer = setTimeout(() => {
            stage = 'sealing';
            renderLetter();
            letterTimer = setTimeout(() => {
              msgIdx = (msgIdx + 1) % letter.messages.length;
              typed = 0;
              stage = 'typing';
              renderLetter();
              letterTimer = setTimeout(stepLetter, 350);
            }, 3400);
          }, 720);
        }, 1200);
      }
    }

    renderBook();
    renderLetter();
    if (!reducedMotion) {
      letterTimer = setTimeout(stepLetter, 600);
    }

    // Re-sync instantly when EN / සිං toggle is clicked
    const langObserver = new MutationObserver(() => {
      renderBook();
      if (stage === 'typing') typed = Math.min(typed, TEACHER_DATA[getLang()][teacherKey].letter.messages[msgIdx % 3].length);
      renderLetter();
    });
    langObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

    // Cleanup safeguard
    window.addEventListener('beforeunload', () => {
      if (bookCycleTimer) clearInterval(bookCycleTimer);
      if (letterTimer) clearTimeout(letterTimer);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.ea-card[data-teacher]').forEach(initTeacherCard);
  });
})();
