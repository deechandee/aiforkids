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
  let activeTimetableTab = 'all';

  const TIMETABLE_MASTER_ROWS = [
    {
      dayEn: 'Monday',
      daySi: 'සඳුදා',
      startEn: 'Starts Jan 4',
      startSi: 'ජන 4 සිට',
      slots: [
        { type: 'ict-en', teacher: 'theekshana', subjEn: 'ICT', subjSi: 'ICT', medEn: 'English Medium', medSi: 'English Medium', titleEn: 'Grade 6 · ICT', titleSi: '6 ශ්‍රේණිය · ICT', time: '7:00 – 8:30 PM', durEn: '1.5 hrs', durSi: 'පැය 1.5' },
        { type: 'ai', teacher: 'deshan', subjEn: 'AI', subjSi: 'AI', medEn: 'EN & සිං Bilingual', medSi: 'EN & සිං දෙභාෂා', titleEn: 'Grade 8–9 · AI Class', titleSi: '8–9 ශ්‍රේණි · AI පන්තිය', time: '7:00 – 8:30 PM', durEn: '1.5 hrs', durSi: 'පැය 1.5' },
        { type: 'ict-en', teacher: 'deshan', subjEn: 'ICT', subjSi: 'ICT', medEn: 'English Medium', medSi: 'English Medium', titleEn: 'Grade 10 (O/L) · ICT', titleSi: '10 ශ්‍රේණිය (O/L) · ICT', time: '8:30 – 10:30 PM', durEn: '2 hrs', durSi: 'පැය 2' },
      ],
    },
    {
      dayEn: 'Tuesday',
      daySi: 'අඟහරුවාදා',
      startEn: 'Starts Jan 5',
      startSi: 'ජන 5 සිට',
      slots: [
        { type: 'ict-en', teacher: 'theekshana', subjEn: 'ICT', subjSi: 'ICT', medEn: 'English Medium', medSi: 'English Medium', titleEn: 'Grade 7 · ICT', titleSi: '7 ශ්‍රේණිය · ICT', time: '7:00 – 8:30 PM', durEn: '1.5 hrs', durSi: 'පැය 1.5' },
        { type: 'ict-en', teacher: 'deshan', subjEn: 'ICT', subjSi: 'ICT', medEn: 'English Medium', medSi: 'English Medium', titleEn: 'Grade 11 (O/L) · ICT', titleSi: '11 ශ්‍රේණිය (O/L) · ICT', time: '8:30 – 10:30 PM', durEn: '2 hrs', durSi: 'පැය 2' },
      ],
    },
    {
      dayEn: 'Wednesday',
      daySi: 'බදාදා',
      startEn: 'Starts Jan 6',
      startSi: 'ජන 6 සිට',
      slots: [
        { type: 'ict-en', teacher: 'theekshana', subjEn: 'ICT', subjSi: 'ICT', medEn: 'English Medium', medSi: 'English Medium', titleEn: 'Grade 8 · ICT', titleSi: '8 ශ්‍රේණිය · ICT', time: '7:00 – 8:30 PM', durEn: '1.5 hrs', durSi: 'පැය 1.5' },
        { type: 'ict-si', teacher: 'deshan', subjEn: 'ICT', subjSi: 'ICT', medEn: 'Sinhala Medium', medSi: 'සිංහල මාධ්‍ය', titleEn: 'Grade 10 (O/L) · ICT', titleSi: '10 ශ්‍රේණිය (O/L) · ICT', time: '8:30 – 10:30 PM', durEn: '2 hrs', durSi: 'පැය 2' },
      ],
    },
    {
      dayEn: 'Thursday',
      daySi: 'බ්‍රහස්පතින්දා',
      startEn: 'Starts Jan 7',
      startSi: 'ජන 7 සිට',
      slots: [
        { type: 'ict-en', teacher: 'theekshana', subjEn: 'ICT', subjSi: 'ICT', medEn: 'English Medium', medSi: 'English Medium', titleEn: 'Grade 9 · ICT', titleSi: '9 ශ්‍රේණිය · ICT', time: '7:00 – 8:30 PM', durEn: '1.5 hrs', durSi: 'පැය 1.5' },
        { type: 'ict-si', teacher: 'deshan', subjEn: 'ICT', subjSi: 'ICT', medEn: 'Sinhala Medium', medSi: 'සිංහල මාධ්‍ය', titleEn: 'Grade 11 (O/L) · ICT', titleSi: '11 ශ්‍රේණිය (O/L) · ICT', time: '8:30 – 10:30 PM', durEn: '2 hrs', durSi: 'පැය 2' },
      ],
    },
    {
      dayEn: 'Friday',
      daySi: 'සිකුරාදා',
      startEn: 'Starts Jan 8',
      startSi: 'ජන 8 සිට',
      slots: [
        { type: 'ai', teacher: 'theekshana', subjEn: 'AI', subjSi: 'AI', medEn: 'EN & සිං Bilingual', medSi: 'EN & සිං දෙභාෂා', titleEn: 'Grade 6–7 · AI Class', titleSi: '6–7 ශ්‍රේණි · AI පන්තිය', time: '7:00 – 8:30 PM', durEn: '1.5 hrs', durSi: 'පැය 1.5' },
        { type: 'ai', teacher: 'deshan', subjEn: 'AI', subjSi: 'AI', medEn: 'EN & සිං Bilingual', medSi: 'EN & සිං දෙභාෂා', titleEn: 'Grade 10–11 · AI Class', titleSi: '10–11 ශ්‍රේණි · AI පන්තිය', time: '7:00 – 8:30 PM', durEn: '1.5 hrs', durSi: 'පැය 1.5' },
        { type: 'paper', teacher: 'both', subjEn: 'O/L PAPER', subjSi: 'O/L PAPER', medEn: 'EN & සිං · Exam Focus', medSi: 'EN & සිං · ප්‍රශ්න පත්‍ර', titleEn: 'Grade 11 · G.C.E. O/L Paper Class', titleSi: '11 ශ්‍රේණිය · G.C.E. O/L Paper Class', time: '8:30 – 10:30 PM', durEn: '2 hrs', durSi: 'පැය 2', noteEn: 'Starts after Term 1', noteSi: 'පළමු වාරයෙන් පසු' },
      ],
    },
  ];

  const TIMETABLE_GRADES = {
    g6: {
      labelEn: 'Grade 6',
      labelSi: '6 ශ්‍රේණිය',
      headingEn: 'Grade 6 — Weekly ICT & AI Timetable',
      headingSi: '6 ශ්‍රේණිය — සතිපතා ICT සහ AI කාලසටහන',
      posterHref: 'assets/optimized/timetables/timetable-grade-6.png',
      posterDownload: 'Timetable_Grade_6.png',
      waEn: "Hi! I'd like to join the Grade 6 ICT & AI batch starting Monday, 4th January.",
      waSi: 'ආයුබෝවන්! ජනවාරි 4 සඳුදා ආරම්භ වන 6 ශ්‍රේණිය ICT + AI පන්තියට මගේ දරුවාව එකතු කරගන්න කැමතියි.',
      items: [
        { dayEn: 'Monday', daySi: 'සඳුදා', dateEn: 'Jan 4', dateSi: 'ජන 4', type: 'ict-en', teacher: 'theekshana', badgeEn: 'ICT · English Medium', badgeSi: 'ICT · English Medium', titleEn: 'Grade 6 ICT (English Medium)', titleSi: '6 ශ්‍රේණිය ICT (English Medium)', descEn: 'School syllabus theory, practicals & monthly printed A4 book.', descSi: 'පාසල් විෂය නිර්දේශය, ප්‍රායෝගික ක්‍රියාකාරකම් සහ මුද්‍රිත A4 පොත.', time: '7:00 – 8:30 PM', durEn: '1.5 Hours', durSi: 'පැය 1.5' },
        { dayEn: 'Friday', daySi: 'සිකුරාදා', dateEn: 'Jan 8', dateSi: 'ජන 8', type: 'ai', teacher: 'theekshana', badgeEn: 'AI Class', badgeSi: 'AI පන්තිය', titleEn: 'Grade 6–7 AI Class', titleSi: '6–7 ශ්‍රේණි AI පන්තිය', descEn: 'Practical AI, Prompt Pro skills, safety rules & printed A4 book.', descSi: 'ප්‍රායෝගික AI, Prompt Pro පුහුණුව, ආරක්ෂිත පුරුදු සහ මුද්‍රිත පොත.', time: '7:00 – 8:30 PM', durEn: '1.5 Hours', durSi: 'පැය 1.5' },
      ],
    },
    g7: {
      labelEn: 'Grade 7',
      labelSi: '7 ශ්‍රේණිය',
      headingEn: 'Grade 7 — Weekly ICT & AI Timetable',
      headingSi: '7 ශ්‍රේණිය — සතිපතා ICT සහ AI කාලසටහන',
      posterHref: 'assets/optimized/timetables/timetable-grade-7.png',
      posterDownload: 'Timetable_Grade_7.png',
      waEn: "Hi! I'd like to join the Grade 7 ICT & AI batch starting Tuesday, 5th January.",
      waSi: 'ආයුබෝවන්! ජනවාරි 5 අඟහරුවාදා ආරම්භ වන 7 ශ්‍රේණිය ICT + AI පන්තියට මගේ දරුවාව එකතු කරගන්න කැමතියි.',
      items: [
        { dayEn: 'Tuesday', daySi: 'අඟහරුවාදා', dateEn: 'Jan 5', dateSi: 'ජන 5', type: 'ict-en', teacher: 'theekshana', badgeEn: 'ICT · English Medium', badgeSi: 'ICT · English Medium', titleEn: 'Grade 7 ICT (English Medium)', titleSi: '7 ශ්‍රේණිය ICT (English Medium)', descEn: 'School syllabus theory, practicals & monthly printed A4 book.', descSi: 'පාසල් විෂය නිර්දේශය, ප්‍රායෝගික ක්‍රියාකාරකම් සහ මුද්‍රිත A4 පොත.', time: '7:00 – 8:30 PM', durEn: '1.5 Hours', durSi: 'පැය 1.5' },
        { dayEn: 'Friday', daySi: 'සිකුරාදා', dateEn: 'Jan 8', dateSi: 'ජන 8', type: 'ai', teacher: 'theekshana', badgeEn: 'AI Class', badgeSi: 'AI පන්තිය', titleEn: 'Grade 6–7 AI Class', titleSi: '6–7 ශ්‍රේණි AI පන්තිය', descEn: 'Practical AI, Prompt Pro skills, safety rules & printed A4 book.', descSi: 'ප්‍රායෝගික AI, Prompt Pro පුහුණුව, ආරක්ෂිත පුරුදු සහ මුද්‍රිත පොත.', time: '7:00 – 8:30 PM', durEn: '1.5 Hours', durSi: 'පැය 1.5' },
      ],
    },
    g8: {
      labelEn: 'Grade 8',
      labelSi: '8 ශ්‍රේණිය',
      headingEn: 'Grade 8 — Weekly ICT & AI Timetable',
      headingSi: '8 ශ්‍රේණිය — සතිපතා ICT සහ AI කාලසටහන',
      posterHref: 'assets/optimized/timetables/timetable-grade-8.png',
      posterDownload: 'Timetable_Grade_8.png',
      waEn: "Hi! I'd like to join the Grade 8 ICT & AI batch starting Monday, 4th January.",
      waSi: 'ආයුබෝවන්! ජනවාරි 4 ආරම්භ වන 8 ශ්‍රේණිය ICT + AI පන්තියට මගේ දරුවාව එකතු කරගන්න කැමතියි.',
      items: [
        { dayEn: 'Monday', daySi: 'සඳුදා', dateEn: 'Jan 4', dateSi: 'ජන 4', type: 'ai', teacher: 'deshan', badgeEn: 'AI Class', badgeSi: 'AI පන්තිය', titleEn: 'Grade 8–9 AI Class', titleSi: '8–9 ශ්‍රේණි AI පන්තිය', descEn: 'Prompt engineering, study workflows, games, websites & AI safety.', descSi: 'Prompt engineering, පාඩම් වැඩ පහසු ක්‍රම, ව්‍යාපෘති සහ ආරක්ෂිත AI භාවිතය.', time: '7:00 – 8:30 PM', durEn: '1.5 Hours', durSi: 'පැය 1.5' },
        { dayEn: 'Wednesday', daySi: 'බදාදා', dateEn: 'Jan 6', dateSi: 'ජන 6', type: 'ict-en', teacher: 'theekshana', badgeEn: 'ICT · English Medium', badgeSi: 'ICT · English Medium', titleEn: 'Grade 8 ICT (English Medium)', titleSi: '8 ශ්‍රේණිය ICT (English Medium)', descEn: 'Structured school ICT syllabus, exercises & monthly printed A4 book.', descSi: 'පාසල් ICT විෂය නිර්දේශය, ප්‍රශ්නෝත්තර සහ මුද්‍රිත A4 පොත.', time: '7:00 – 8:30 PM', durEn: '1.5 Hours', durSi: 'පැය 1.5' },
      ],
    },
    g9: {
      labelEn: 'Grade 9',
      labelSi: '9 ශ්‍රේණිය',
      headingEn: 'Grade 9 — Weekly ICT & AI Timetable',
      headingSi: '9 ශ්‍රේණිය — සතිපතා ICT සහ AI කාලසටහන',
      posterHref: 'assets/optimized/timetables/timetable-grade-9.png',
      posterDownload: 'Timetable_Grade_9.png',
      waEn: "Hi! I'd like to join the Grade 9 ICT & AI batch starting Monday, 4th January.",
      waSi: 'ආයුබෝවන්! ජනවාරි 4 ආරම්භ වන 9 ශ්‍රේණිය ICT + AI පන්තියට මගේ දරුවාව එකතු කරගන්න කැමතියි.',
      items: [
        { dayEn: 'Monday', daySi: 'සඳුදා', dateEn: 'Jan 4', dateSi: 'ජන 4', type: 'ai', teacher: 'deshan', badgeEn: 'AI Class', badgeSi: 'AI පන්තිය', titleEn: 'Grade 8–9 AI Class', titleSi: '8–9 ශ්‍රේණි AI පන්තිය', descEn: 'Prompt engineering, study workflows, games, websites & AI safety.', descSi: 'Prompt engineering, පාඩම් වැඩ පහසු ක්‍රම, ව්‍යාපෘති සහ ආරක්ෂිත AI භාවිතය.', time: '7:00 – 8:30 PM', durEn: '1.5 Hours', durSi: 'පැය 1.5' },
        { dayEn: 'Thursday', daySi: 'බ්‍රහස්පතින්දා', dateEn: 'Jan 7', dateSi: 'ජන 7', type: 'ict-en', teacher: 'theekshana', badgeEn: 'ICT · English Medium', badgeSi: 'ICT · English Medium', titleEn: 'Grade 9 ICT (English Medium)', titleSi: '9 ශ්‍රේණිය ICT (English Medium)', descEn: 'Strong O/L foundation, syllabus lessons & monthly printed A4 book.', descSi: 'සා/පෙළ සඳහා ශක්තිමත් අඩිතාලමක්, පාඩම් සහ මුද්‍රිත A4 පොත.', time: '7:00 – 8:30 PM', durEn: '1.5 Hours', durSi: 'පැය 1.5' },
      ],
    },
    g10: {
      labelEn: 'Grade 10 (O/L)',
      labelSi: '10 ශ්‍රේණිය (O/L)',
      headingEn: 'Grade 10 (G.C.E. O/L) — Weekly ICT & AI Timetable',
      headingSi: '10 ශ්‍රේණිය (සා/පෙළ) — සතිපතා ICT සහ AI කාලසටහන',
      posterHref: 'assets/optimized/timetables/timetable-grade-10.png',
      posterDownload: 'Timetable_Grade_10_OL.png',
      waEn: "Hi! I'd like to join the Grade 10 (G.C.E. O/L) ICT & AI batch starting 4th January.",
      waSi: 'ආයුබෝවන්! ජනවාරි 4 ආරම්භ වන 10 ශ්‍රේණිය (G.C.E. O/L) ICT + AI පන්තියට එකතු වෙන්න කැමතියි.',
      items: [
        { dayEn: 'Monday', daySi: 'සඳුදා', dateEn: 'Jan 4', dateSi: 'ජන 4', type: 'ict-en', teacher: 'deshan', badgeEn: 'ICT · English Medium', badgeSi: 'ICT · English Medium', titleEn: 'Grade 10 ICT — English Medium', titleSi: '10 ශ්‍රේණිය ICT — English Medium', descEn: 'Complete G.C.E. O/L syllabus, practicals & monthly printed tute.', descSi: 'සම්පූර්ණ සා/පෙළ විෂය නිර්දේශය, ප්‍රායෝගික සහ මුද්‍රිත පොත්.', time: '8:30 – 10:30 PM', durEn: '2 Hours', durSi: 'පැය 2' },
        { dayEn: 'Wednesday', daySi: 'බදාදා', dateEn: 'Jan 6', dateSi: 'ජන 6', type: 'ict-si', teacher: 'deshan', badgeEn: 'ICT · Sinhala Medium', badgeSi: 'ICT · සිංහල මාධ්‍ය', titleEn: 'Grade 10 ICT — Sinhala Medium', titleSi: '10 ශ්‍රේණිය ICT — සිංහල මාධ්‍ය', descEn: 'G.C.E. O/L ICT syllabus in Sinhala Medium with printed monthly book.', descSi: 'සා/පෙළ ICT විෂය නිර්දේශය, ප්‍රායෝගික සහ මුද්‍රිත පොත් නිවසටම.', time: '8:30 – 10:30 PM', durEn: '2 Hours', durSi: 'පැය 2' },
        { dayEn: 'Friday', daySi: 'සිකුරාදා', dateEn: 'Jan 8', dateSi: 'ජන 8', type: 'ai', teacher: 'deshan', badgeEn: 'AI Class', badgeSi: 'AI පන්තිය', titleEn: 'Grade 10–11 AI Class', titleSi: '10–11 ශ්‍රේණි AI පන්තිය', descEn: 'Smart AI study workflows, projects & prompt-engineering mastery.', descSi: 'බුද්ධිමත් AI පාඩම් ක්‍රම, ව්‍යාපෘති සහ prompt engineering පුහුණුව.', time: '7:00 – 8:30 PM', durEn: '1.5 Hours', durSi: 'පැය 1.5' },
      ],
    },
    g11: {
      labelEn: 'Grade 11 (O/L)',
      labelSi: '11 ශ්‍රේණිය (O/L)',
      headingEn: 'Grade 11 (G.C.E. O/L) — ICT, O/L Paper & AI Timetable',
      headingSi: '11 ශ්‍රේණිය (සා/පෙළ) — ICT, Paper Class සහ AI කාලසටහන',
      posterHref: 'assets/optimized/timetables/timetable-grade-11.png',
      posterDownload: 'Timetable_Grade_11_OL.png',
      waEn: "Hi! I'd like to join the Grade 11 (G.C.E. O/L) ICT, O/L Paper Class & AI batch starting 5th January.",
      waSi: 'ආයුබෝවන්! ජනවාරි 5 ආරම්භ වන 11 ශ්‍රේණිය (G.C.E. O/L) ICT, O/L Paper Class සහ AI පන්තියට එකතු වෙන්න කැමතියි.',
      items: [
        { dayEn: 'Tuesday', daySi: 'අඟහරුවාදා', dateEn: 'Jan 5', dateSi: 'ජන 5', type: 'ict-en', teacher: 'deshan', badgeEn: 'ICT · English Medium', badgeSi: 'ICT · English Medium', titleEn: 'Grade 11 ICT — English Medium', titleSi: '11 ශ්‍රේණිය ICT — English Medium', descEn: 'G.C.E. O/L Grade 11 syllabus, revision & monthly printed tute.', descSi: 'සා/පෙළ 11 ශ්‍රේණිය විෂය නිර්දේශය, පුනරීක්ෂණ සහ මුද්‍රිත පොත්.', time: '8:30 – 10:30 PM', durEn: '2 Hours', durSi: 'පැය 2' },
        { dayEn: 'Thursday', daySi: 'බ්‍රහස්පතින්දා', dateEn: 'Jan 7', dateSi: 'ජන 7', type: 'ict-si', teacher: 'deshan', badgeEn: 'ICT · Sinhala Medium', badgeSi: 'ICT · සිංහල මාධ්‍ය', titleEn: 'Grade 11 ICT — Sinhala Medium', titleSi: '11 ශ්‍රේණිය ICT — සිංහල මාධ්‍ය', descEn: 'G.C.E. O/L Grade 11 ICT in Sinhala Medium with printed tute.', descSi: 'සා/පෙළ 11 ශ්‍රේණිය ICT පාඩම්, ප්‍රායෝගික සහ මුද්‍රිත පොත්.', time: '8:30 – 10:30 PM', durEn: '2 Hours', durSi: 'පැය 2' },
        { dayEn: 'Friday', daySi: 'සිකුරාදා', dateEn: 'Jan 8', dateSi: 'ජන 8', type: 'ai', teacher: 'deshan', badgeEn: 'AI Class', badgeSi: 'AI පන්තිය', titleEn: 'Grade 10–11 AI Class', titleSi: '10–11 ශ්‍රේණි AI පන්තිය', descEn: 'Smart AI study workflows, projects & prompt-engineering mastery.', descSi: 'බුද්ධිමත් AI පාඩම් ක්‍රම, ව්‍යාපෘති සහ prompt engineering පුහුණුව.', time: '7:00 – 8:30 PM', durEn: '1.5 Hours', durSi: 'පැය 1.5' },
        { dayEn: 'Friday', daySi: 'සිකුරාදා', dateEn: 'Starts after Term 1', dateSi: 'පළමු වාරයෙන් පසු', type: 'paper', teacher: 'both', badgeEn: 'G.C.E. O/L Paper Class', badgeSi: 'G.C.E. O/L Paper Class', titleEn: 'O/L Paper Class (Grade 11)', titleSi: 'G.C.E. O/L Paper Class (11 ශ්‍රේණිය)', descEn: 'Timed past-paper discussions, marking schemes & exam techniques (Starts after Term 1).', descSi: 'කාල සීමාවට අනුව ප්‍රශ්න පත්‍ර සාකච්ඡාව සහ විභාග උපක්‍රම (පළමු වාරයෙන් පසුව ආරම්භ වේ).', time: '8:30 – 10:30 PM', durEn: '2 Hours', durSi: 'පැය 2' },
      ],
    },
  };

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
    renderTimetable();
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

  function renderTimetable() {
    const panel = document.getElementById('tt-panel-body');
    if (!panel) return;
    const dict = (I18N[currentLang] && I18N[currentLang].timetable) || {};
    const isSi = currentLang === 'si';

    document.querySelectorAll('[data-tt-tab]').forEach((btn) => {
      const active = btn.getAttribute('data-tt-tab') === activeTimetableTab;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    const dlIcon = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>';
    const waIcon = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .14 5.35.14 11.92c0 2.1.55 4.15 1.59 5.96L0 24l6.29-1.65a11.87 11.87 0 0 0 5.77 1.47h.01c6.57 0 11.92-5.35 11.92-11.92 0-3.18-1.24-6.17-3.47-8.42ZM12.07 21.8h-.01a9.87 9.87 0 0 1-5.04-1.38l-.36-.21-3.73.98.99-3.64-.24-.37a9.87 9.87 0 0 1-1.52-5.26c0-5.46 4.44-9.9 9.91-9.9 2.65 0 5.14 1.03 7.01 2.9a9.84 9.84 0 0 1 2.9 7c0 5.46-4.44 9.88-9.91 9.88Z"/></svg>';
    const calIcon = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="3"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>';
    const clockIcon = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>';

    const renderTeacherBadge = (teacherKey) => {
      if (teacherKey === 'deshan') {
        return '<span class="tt-teacher-pill deshan"><span class="tt-t-dot deshan" aria-hidden="true">D</span><span>Deshan</span></span>';
      }
      if (teacherKey === 'theekshana') {
        return '<span class="tt-teacher-pill theekshana"><span class="tt-t-dot theekshana" aria-hidden="true">T</span><span>Theekshana</span></span>';
      }
      return '<span class="tt-teacher-pill both"><span class="tt-t-dot both" aria-hidden="true"></span><span>Deshan &amp; Theekshana</span></span>';
    };

    if (activeTimetableTab === 'all') {
      const daysHtml = TIMETABLE_MASTER_ROWS.map((row) => {
        const dayMain = isSi ? row.daySi : row.dayEn;
        const dayAlt = isSi ? row.dayEn : row.daySi;
        const startText = isSi ? row.startSi : row.startEn;
        const countLabel = isSi ? `පන්ති ${row.slots.length}` : `${row.slots.length} Classes`;

        const tilesHtml = row.slots.map((slot) => {
          const subj = isSi ? slot.subjSi : slot.subjEn;
          const med = isSi ? slot.medSi : slot.medEn;
          const title = isSi ? slot.titleSi : slot.titleEn;
          const dur = isSi ? slot.durSi : slot.durEn;
          const note = isSi ? slot.noteSi : slot.noteEn;
          const noteBadge = note ? `<span class="tt-tile-note">${calIcon}${escapeHtml(note)}</span>` : '';

          return `
            <article class="tt-session-tile ${slot.type}">
              <div class="tt-tile-chips">
                <span class="tt-subj-pill ${slot.type}">${escapeHtml(subj)}</span>
                <span class="tt-med-pill ${slot.type}">${escapeHtml(med)}</span>
              </div>
              <h4 class="tt-tile-grade">${escapeHtml(title)}</h4>
              <div class="tt-tile-meta">
                ${renderTeacherBadge(slot.teacher)}
                ${noteBadge}
              </div>
              <div class="tt-tile-time">
                <span class="tt-tile-clock">${clockIcon}<strong>${escapeHtml(slot.time)}</strong></span>
                <span class="tt-tile-dur">${escapeHtml(dur)}</span>
              </div>
            </article>
          `;
        }).join('');

        return `
          <div class="tt-day-card">
            <div class="tt-day-pillar">
              <div class="tt-day-heading">
                <strong>${escapeHtml(dayMain)}</strong>
                <span class="tt-day-alt">${escapeHtml(dayAlt)}</span>
              </div>
              <div class="tt-day-meta-row">
                <span class="tt-date-pill">${calIcon}${escapeHtml(startText)}</span>
                <span class="tt-count-pill">${escapeHtml(countLabel)}</span>
              </div>
            </div>
            <div class="tt-sessions-grid cols-${row.slots.length}">
              ${tilesHtml}
            </div>
          </div>
        `;
      }).join('');

      const waUrl = buildWhatsAppUrl((I18N[currentLang] && I18N[currentLang].waPrefill) || 'Hi! I would like to join the ICT & AI class.');
      panel.innerHTML = `
        <div class="tt-legend">
          <span class="tt-legend-item ict-en"><i></i>${escapeHtml(dict.legendIctEn || 'ICT · English Medium')}</span>
          <span class="tt-legend-item ict-si"><i></i>${escapeHtml(dict.legendIctSi || 'ICT · Sinhala Medium')}</span>
          <span class="tt-legend-item ai"><i></i>${escapeHtml(dict.legendAi || 'AI Class')}</span>
          <span class="tt-legend-item paper"><i></i>${escapeHtml(dict.legendPaper || 'G.C.E. O/L Paper Class')}</span>
          <span class="tt-legend-sep" aria-hidden="true"></span>
          <span class="tt-legend-teacher"><span class="tt-t-dot deshan" aria-hidden="true">D</span>Deshan Wijayasundara</span>
          <span class="tt-legend-teacher"><span class="tt-t-dot theekshana" aria-hidden="true">T</span>Theekshana Dunukara</span>
        </div>
        <div class="tt-days-stack">${daysHtml}</div>
        <div class="tt-footer-bar">
          <p>${escapeHtml(dict.ctaNote || '')}</p>
          <div class="tt-action-btns">
            <a href="assets/optimized/timetables/timetable-all.png" download="Timetable_All_Grades_6-11.png" class="btn btn-soft btn-sm">${dlIcon}<span>${escapeHtml(dict.downloadAll || 'Download Full Timetable (PNG)')}</span></a>
            <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-navy btn-sm">${waIcon}<span>${escapeHtml(dict.joinAll || 'Join on WhatsApp')}</span></a>
          </div>
        </div>
      `;
      return;
    }

    const gradeObj = TIMETABLE_GRADES[activeTimetableTab];
    if (!gradeObj) return;

    const gradeLabel = isSi ? gradeObj.labelSi : gradeObj.labelEn;
    const heading = isSi ? gradeObj.headingSi : gradeObj.headingEn;
    const waUrl = buildWhatsAppUrl(isSi ? gradeObj.waSi : gradeObj.waEn);
    const dlText = (dict.downloadGrade || 'Download {grade} Timetable (PNG)').replace('{grade}', gradeLabel);
    const joinText = (dict.joinGrade || 'Join {grade} on WhatsApp').replace('{grade}', gradeLabel);

    const cardsHtml = gradeObj.items.map((item) => {
      const dayTitle = isSi ? item.daySi : item.dayEn;
      const dayAlt = isSi ? item.dayEn : item.daySi;
      const startLabel = isSi
        ? (item.dateSi.includes('පසු') ? item.dateSi : `${item.dateSi} සිට`)
        : (item.dateEn.includes('Starts') ? item.dateEn : `Starts ${item.dateEn}`);
      const subjTag = item.type === 'ai' ? 'AI' : (item.type === 'paper' ? 'O/L PAPER' : 'ICT');
      const medTag = item.type === 'ict-en'
        ? 'English Medium'
        : (item.type === 'ict-si'
          ? (isSi ? 'සිංහල මාධ්‍ය' : 'Sinhala Medium')
          : (item.type === 'paper'
            ? (isSi ? 'EN & සිං · ප්‍රශ්න පත්‍ර' : 'EN & සිං · Exam Focus')
            : (isSi ? 'EN & සිං දෙභාෂා' : 'EN & සිං Bilingual')));
      const title = isSi ? item.titleSi : item.titleEn;
      const desc = isSi ? item.descSi : item.descEn;
      const dur = isSi ? `${item.durSi} · සතිපතා සජීවී` : `${item.durEn} · Weekly Live`;

      return `
        <article class="tt-grade-item ${item.type}">
          <div class="tt-grade-day">
            <div class="tt-grade-day-top">
              <strong>${escapeHtml(dayTitle)}</strong>
              <small>${escapeHtml(dayAlt)}</small>
            </div>
            <span class="tt-grade-start-pill ${item.type}">${calIcon}${escapeHtml(startLabel)}</span>
          </div>
          <div class="tt-grade-info">
            <div class="tt-tile-chips">
              <span class="tt-subj-pill ${item.type}">${escapeHtml(subjTag)}</span>
              <span class="tt-med-pill ${item.type}">${escapeHtml(medTag)}</span>
              ${renderTeacherBadge(item.teacher)}
            </div>
            <h4>${escapeHtml(title)}</h4>
            <p>${escapeHtml(desc)}</p>
          </div>
          <div class="tt-grade-time">
            <div class="tt-grade-time-main">${clockIcon}<strong>${escapeHtml(item.time)}</strong></div>
            <span>${escapeHtml(dur)}</span>
          </div>
        </article>
      `;
    }).join('');

    panel.innerHTML = `
      <div class="tt-grade-header">
        <h4>${escapeHtml(heading)}</h4>
        <a href="${gradeObj.posterHref}" target="_blank" rel="noopener noreferrer" class="tt-poster-preview-link">${isSi ? 'පෝස්ටරය බලන්න ↗' : 'View Poster PNG ↗'}</a>
      </div>
      <div class="tt-grade-cards">${cardsHtml}</div>
      <div class="tt-footer-bar">
        <p>${escapeHtml(dict.ctaNote || '')}</p>
        <div class="tt-action-btns">
          <a href="${gradeObj.posterHref}" download="${gradeObj.posterDownload}" class="btn btn-soft btn-sm">${dlIcon}<span>${escapeHtml(dlText)}</span></a>
          <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-navy btn-sm">${waIcon}<span>${escapeHtml(joinText)}</span></a>
        </div>
      </div>
    `;
  }

  function initTimetableTabs() {
    const btns = document.querySelectorAll('[data-tt-tab]');
    if (!btns.length) return;
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = btn.getAttribute('data-tt-tab') || 'all';
        if (next === activeTimetableTab) return;
        activeTimetableTab = next;
        renderTimetable();
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initAmbientCanvas();
    initHeaderAndNav();
    initLanguageToggle();
    initMirrorToggle();
    initMakeoverControls();
    initTimetableTabs();
    initSeminarForm();
    initSeminarCountdown();
    initGameLauncher();
    initRevealObserver();
    applyLanguage(currentLang);
  });
})();
