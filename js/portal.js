/**
 * AI for Kids (aiforkids.lk) — Minimal Student & Admin LMS Portal Controller
 * Communicates with /api/* (server.py + SQLite data/portal.db)
 */
(function () {
  'use strict';

  var WA_NUMBER = '94761416114';

  var PORTAL_I18N = {
    en: {
      topbar: 'ICT & AI Class Portal · Grades 6–11 (G.C.E. O/L) · EN & සිං Medium · Rs. 2,500/-',
      hotline: 'Hotline / WhatsApp:',
      subBy: 'by',
      navHome: 'Website Home',
      navCurr: 'Curriculum',
      navPortal: 'Class Portal',
      logout: 'Sign Out',
      backSite: '← Home',
      authBadge: 'Student & Admin Portal · ICT + AI',
      authHeading: 'Your ICT & AI classes, recordings & payments in one place.',
      authLead: 'One Rs. 2,500/- monthly fee covers BOTH ICT & AI across Grades 6–11 (G.C.E. O/L) in English & Sinhala Medium — sign in to watch recordings, download books & track payments.',
      perk1: 'Watch both ICT & AI class recordings anytime',
      perk2: 'Rs. 2,500/- monthly unlocks ICT + AI + both printed A4 books',
      perk3: 'Dedicated Grade 6–7, 8–9 & 10–11 (G.C.E. O/L) spaces',
      authTutorSub: 'ICT & AI with Deshan & Theekshana · aiforkids.lk',
      stuPlanPill: 'ICT + AI · Rs. 2,500/mo',
      tabLogin: 'Sign In',
      tabRegister: 'Student Register',
      lblLoginId: 'Email or Phone Number',
      lblEmail: 'Email Address',
      lblPassword: 'Password',
      btnSignIn: 'Sign In',
      loginHint: 'Both <strong>Students</strong> and <strong>Admin</strong> sign in here. Need help? WhatsApp <strong>+94 76 141 6114</strong>.',
      lblStudentName: 'Student Full Name',
      lblParentName: 'Parent Name',
      lblPhone: 'WhatsApp / Phone',
      lblGrade: 'Class / Grade',
      lblDistrict: 'District (for Free Book Delivery)',
      lblAddress: 'Home Postal Address (for Free Printed A4 Book)',
      lblCreatePw: 'Create Password (min. 6 characters)',
      btnRegister: 'Register Student Account',
      changePw: 'Change Password',
      waHelp: 'WhatsApp Teachers',
      stuPayTitle: 'Monthly Class Payments (ICT + AI · Rs. 2,500/-)',
      stuPaySub: 'One Rs. 2,500/- monthly fee covers BOTH ICT & AI. Once marked Paid, all ICT & AI recordings and Activity Books unlock automatically.',
      stuBooksTitle: 'ICT & AI Activity Books',
      stuBooksSub: 'Download your print-ready A4 Activity Book PDFs directly below. Printed A4 copies are delivered FREE to paid students.',
      stuSubTitle: 'My Activity Uploads',
      stuSubSub: 'Upload photos or files of your completed ICT & AI activities & homework for Deshan & Theekshana to review.',
      btnUploadAct: '+ Upload Activity',
      stuRecTitle: 'ICT & AI Class Recordings',
      stuRecSub: 'Watch your assigned ICT & AI class recordings directly inside the portal.',
      adminKicker: 'Admin Panel',
      activeMonthLbl: 'Active Month',
      tabStudents: 'Students',
      tabPayments: 'Payments',
      tabRecordings: 'Recordings',
      tabActivities: 'Activities',
      tabSecurity: 'Settings',
      btnAddStudent: '+ Add Student',
      btnAddVideo: '+ Add Recording',
      kpiStudents: 'Total Students',
      kpiPaid: 'Paid',
      kpiUnpaid: 'Unpaid / Pending',
      kpiRecs: 'Recordings',
      kpiRecsSub: 'YouTube lessons',
      stuMgmtTitle: 'Students & Class Assignment',
      stuMgmtSub: 'Change a student\'s class or mark their active month Paid in one click.',
      colStudent: 'Student',
      colContact: 'Parent & WhatsApp',
      colClass: 'Class',
      colPayStatus: 'Active Month',
      colActions: 'Actions',
      noStudentsTitle: 'No students yet',
      noStudentsSub: 'Click "+ Add Student" to register a student or let students register on portal.html.',
      payMgmtSub: 'One Rs. 2,500/- fee per student covers BOTH ICT + AI. Tap Paid, Pending, or Unpaid to control access immediately.',
      btnCourierCsv: 'Export Courier CSV ↓',
      colStatus: 'Payment Status',
      colDelivery: 'ICT + AI Book Delivery',
      colReceipt: 'Receipt Note',
      colNotify: 'Notify',
      noPayRows: 'No matching students',
      noPayRowsSub: 'Try switching the payment filter above.',
      publishedRecsTitle: 'ICT & AI Class Recordings',
      publishedRecsSub: 'Embed unlisted YouTube videos per subject (ICT / AI), grade & month. Paid students unlock automatically.',
      adminActTitle: 'Student Activity Uploads',
      adminActSub: 'View student activity attachments, add feedback, and mark submissions as Reviewed.',
      liveLinksTitle: 'Weekly Live Class Links (Zoom / Google Meet)',
      liveLinksSub: 'Set the live meeting link for each grade group. Only Paid students can see and click the Join Live Class button.',
      secTitle: 'Admin Password & Security',
      secSub: 'Change your admin login password anytime. Passwords are encrypted in SQLite.',
      lblCurPw: 'Current Password',
      lblNewPw: 'New Password (min. 6 characters)',
      btnUpdatePw: 'Update Password',
    },
    si: {
      topbar: 'ICT & AI පන්ති Portal එක · 6–11 ශ්‍රේණි (G.C.E. O/L) · EN & සිං · රු. 2,500/-',
      hotline: 'විමසීම් / WhatsApp:',
      subBy: 'මෙහෙයවීම',
      navHome: 'මුල් පිටුව',
      navCurr: 'විෂය මාලාව',
      navPortal: 'Class Portal',
      logout: 'ඉවත් වන්න',
      backSite: '← මුල් පිටුව',
      authBadge: 'ශිෂ්‍ය සහ Admin Portal · ICT + AI',
      authHeading: 'ඔබේ ICT සහ AI පන්ති, පටිගත කිරීම් සහ ගෙවීම් එකම තැනකින්.',
      authLead: '6–11 ශ්‍රේණි (G.C.E. O/L) English & සිංහල මාධ්‍ය — එක් සිසුවෙකුට ICT + AI දෙකටම රු. 2,500/- පමණයි. පටිගත කිරීම් නැරඹීමට සහ Activity Books බාගැනීමට Sign In වන්න.',
      perk1: 'ICT සහ AI පන්ති පටිගත කිරීම් දෙකම ඕනෑම වේලාවක නරඹන්න',
      perk2: 'රු. 2,500/- ගෙවීමෙන් ICT + AI සහ මුද්‍රිත A4 පොත් දෙකම විවෘත වේ',
      perk3: 'Grade 6–7, 8–9 සහ 10–11 (G.C.E. O/L) වෙන්වූ පන්ති අවකාශ',
      authTutorSub: 'ICT & AI with Deshan & Theekshana · aiforkids.lk',
      stuPlanPill: 'ICT + AI · රු. 2,500/මස',
      tabLogin: 'Sign In',
      tabRegister: 'නව ලියාපදිංචිය',
      lblLoginId: 'Email හෝ දුරකථන අංකය',
      lblEmail: 'Email ලිපිනය',
      lblPassword: 'මුරපදය (Password)',
      btnSignIn: 'පිවිසෙන්න',
      loginHint: '<strong>සිසුන්</strong> සහ <strong>Admin</strong> දෙපාර්ශවයටම මෙතැනින් පිවිසිය හැක. උදව්: <strong>+94 76 141 6114</strong>.',
      lblStudentName: 'සිසුවාගේ නම',
      lblParentName: 'දෙමාපිය නම',
      lblPhone: 'WhatsApp / දුරකථන',
      lblGrade: 'ශ්‍රේණිය / පන්තිය',
      lblDistrict: 'දිස්ත්‍රික්කය (නොමිලේ පොත එවීමට)',
      lblAddress: 'නිවසේ තැපැල් ලිපිනය (නොමිලේ මුද්‍රිත පොත සඳහා)',
      lblCreatePw: 'මුරපදයක් සාදන්න (අකුරු 6+)',
      btnRegister: 'ශිෂ්‍ය ගිණුම සාදන්න',
      changePw: 'Password වෙනස් කරන්න',
      waHelp: 'WhatsApp උදව්',
      stuPayTitle: 'මාසික පන්ති ගෙවීම් (ICT + AI · රු. 2,500/-)',
      stuPaySub: 'එක් සිසුවෙකුට ICT + AI දෙකටම මාසිකව රු. 2,500/- පමණයි. ගෙවීම Paid ලෙස තහවුරු වූ විගස ICT සහ AI recordings සහ Activity Books විවෘත වේ.',
      stuBooksTitle: 'ICT සහ AI Activity Books',
      stuBooksSub: 'ඔබේ A4 Activity Book PDF පොත් පහතින් සෘජුවම බාගන්න. ගෙවීම තහවුරු කළ සිසුන්ට මුද්‍රිත A4 පොත් නොමිලේ නිවසටම එවයි.',
      stuSubTitle: 'මගේ Activity Uploads',
      stuSubSub: 'ඔබ සම්පූර්ණ කළ ICT සහ AI activities සහ homework වල ඡායාරූප හෝ ගොනු ගුරුවරුන් වෙත upload කරන්න.',
      btnUploadAct: '+ Activity Upload කරන්න',
      stuRecTitle: 'ICT සහ AI පන්ති පටිගත කිරීම්',
      stuRecSub: 'ඔබේ පන්තියේ ICT සහ AI YouTube පටිගත කිරීම් මෙතැනින් නරඹන්න.',
      adminKicker: 'Admin පාලන පුවරුව',
      activeMonthLbl: 'තෝරාගත් මාසය',
      tabStudents: 'සිසුන්',
      tabPayments: 'ගෙවීම්',
      tabRecordings: 'Recordings',
      tabActivities: 'Activities',
      tabSecurity: 'සැකසුම්',
      btnAddStudent: '+ සිසුවෙකු එකතු කරන්න',
      btnAddVideo: '+ Recording එකක්',
      kpiStudents: 'මුළු සිසුන්',
      kpiPaid: 'ගෙවා ඇත',
      kpiUnpaid: 'ගෙවීමට ඇති',
      kpiRecs: 'Recordings',
      kpiRecsSub: 'YouTube පාඩම්',
      stuMgmtTitle: 'සිසුන් සහ පන්ති වෙන්කිරීම',
      stuMgmtSub: 'පන්තිය මාරු කරන්න හෝ එක් ක්ලික් එකකින් මාසයේ ගෙවීම Paid කරන්න.',
      colStudent: 'සිසුවා',
      colContact: 'දෙමාපිය / WhatsApp',
      colClass: 'පන්තිය',
      colPayStatus: 'මාසයේ ගෙවීම',
      colActions: 'ක්‍රියා',
      noStudentsTitle: 'තවම සිසුන් නැත',
      noStudentsSub: 'නව සිසුවෙකු එකතු කිරීමට "+ සිසුවෙකු එකතු කරන්න" ක්ලික් කරන්න.',
      payMgmtSub: 'එක් සිසුවෙකුට ICT + AI දෙකටම රු. 2,500/- පමණයි. Paid, Pending හෝ Unpaid ක්ලික් කර ප්‍රවේශය පාලනය කරන්න.',
      btnCourierCsv: 'Courier CSV බාගන්න ↓',
      colStatus: 'ගෙවීම් තත්ත්වය',
      colDelivery: 'ICT + AI පොත් එවීම',
      colReceipt: 'රිසිට් සටහන',
      colNotify: 'දැනුම්දීම',
      noPayRows: 'ගැළපෙන සිසුන් නැත',
      noPayRowsSub: 'ඉහත පෙරහන වෙනස් කර බලන්න.',
      publishedRecsTitle: 'ICT සහ AI පන්ති Recordings',
      publishedRecsSub: 'Unlisted YouTube වීඩියෝ විෂය (ICT / AI) සහ පන්ති අනුව එකතු කරන්න.',
      adminActTitle: 'සිසුන්ගේ Activity Uploads',
      adminActSub: 'සිසුන් upload කළ activities පරීක්ෂා කර ප්‍රතිචාර (feedback) එක් කරන්න.',
      liveLinksTitle: 'සතිපතා Live පන්ති Links (Zoom / Google Meet)',
      liveLinksSub: 'එක් එක් ශ්‍රේණිය සඳහා Zoom / Meet link එක සකසන්න. ගෙවීම කළ සිසුන්ට පමණක් Join Live Class බොත්තම දිස්වේ.',
      secTitle: 'Admin මුරපදය සහ ආරක්ෂාව',
      secSub: 'ඕනෑම වේලාවක Admin මුරපදය වෙනස් කරන්න.',
      lblCurPw: 'වත්මන් මුරපදය',
      lblNewPw: 'නව මුරපදය (අකුරු 6+)',
      btnUpdatePw: 'මුරපදය යාවත්කාලීන කරන්න',
    },
  };

  var state = {
    lang: document.documentElement.lang === 'si' ? 'si' : 'en',
    user: null,
    months: [],
    studentData: null,
    studentSubjectFilter: 'all',
    studentMonthFilter: 'all',
    adminData: null,
    adminMonth: 'month-01',
    adminTab: 'students',
  };

  function $(id) {
    return document.getElementById(id);
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function initials(name) {
    var parts = String(name || 'S').trim().split(/\s+/);
    return ((parts[0] ? parts[0][0] : '') + (parts[1] ? parts[1][0] : '')).toUpperCase() || 'S';
  }

  function formatWaPhone(phone) {
    var digits = String(phone || '').replace(/[^\d]/g, '');
    if (digits.startsWith('0')) digits = '94' + digits.slice(1);
    return digits;
  }

  function gradeLabel(g) {
    if (g === 'grade-6') return 'Grade 6';
    if (g === 'grade-7') return 'Grade 7';
    if (g === 'grade-8') return 'Grade 8';
    if (g === 'grade-9') return 'Grade 9';
    if (g === 'grade-10') return 'Grade 10 (O/L)';
    if (g === 'grade-11') return 'Grade 11 (O/L)';
    if (g === 'grade-6-7') return 'Grade 6–7 (AI)';
    if (g === 'grade-8-9') return 'Grade 8–9 (AI)';
    if (g === 'grade-10-11') return 'Grade 10–11 (AI)';
    if (g === 'all') return state.lang === 'si' ? 'සියලු ශ්‍රේණි (6–11 O/L)' : 'All Grades (6–11 O/L)';
    return state.lang === 'si' ? 'වෙන් කර නැත' : 'Unassigned';
  }

  function gradeTone(g) {
    if (g === 'grade-6' || g === 'grade-7' || g === 'grade-6-7') return 'teal';
    if (g === 'grade-8' || g === 'grade-9' || g === 'grade-8-9' || g === 'all') return 'purple';
    if (g === 'grade-10' || g === 'grade-11' || g === 'grade-10-11') return 'ict';
    return 'amber';
  }

  function subjectLabel(subj) {
    return String(subj || 'ai').toLowerCase() === 'ict' ? 'ICT' : 'AI';
  }

  function subjectTone(subj) {
    return String(subj || 'ai').toLowerCase() === 'ict' ? 'ict' : 'purple';
  }

  function statusLabel(st) {
    if (st === 'paid') return state.lang === 'si' ? 'Paid' : 'Paid';
    if (st === 'pending') return state.lang === 'si' ? 'Pending' : 'Pending';
    return state.lang === 'si' ? 'Unpaid' : 'Unpaid';
  }

  function deliveryLabel(st) {
    if (st === 'delivered') return state.lang === 'si' ? 'නිවසට ලබා දුන්නා (Delivered)' : 'Printed Book Delivered';
    if (st === 'dispatched') return state.lang === 'si' ? 'තැපැල් කළා (Dispatched)' : 'Printed Book Dispatched';
    if (st === 'preparing') return state.lang === 'si' ? 'නොමිලේ එවීමට සූදානම් වෙමින්' : 'Free Delivery: Preparing';
    return state.lang === 'si' ? 'ගෙවීමෙන් පසු නොමිලේ එවයි' : 'Free Delivery After Payment';
  }

  function monthLabel(m) {
    if (!m) return '';
    return state.lang === 'si' ? (m.label_si || m.label_en) : m.label_en;
  }

  function extractYouTubeId(raw) {
    var s = (raw || '').trim();
    if (!s) return '';
    if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s;
    var pats = [
      /(?:youtube\.com\/watch\?(?:[^#]*&)?v=)([A-Za-z0-9_-]{11})/,
      /(?:youtu\.be\/)([A-Za-z0-9_-]{11})/,
      /(?:youtube\.com\/embed\/)([A-Za-z0-9_-]{11})/,
      /(?:youtube-nocookie\.com\/embed\/)([A-Za-z0-9_-]{11})/,
      /(?:youtube\.com\/live\/)([A-Za-z0-9_-]{11})/,
      /(?:youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/,
    ];
    for (var i = 0; i < pats.length; i++) {
      var m = s.match(pats[i]);
      if (m) return m[1];
    }
    return '';
  }

  var toastTimer = null;
  function showToast(msg, isErr) {
    var el = $('portal-toast');
    if (!el) return;
    el.textContent = msg;
    el.className = 'portal-toast show' + (isErr ? ' error' : '');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('show');
    }, 3000);
  }

  function showAuthAlert(msg, isSuccess) {
    var box = $('auth-alert');
    if (!box) return;
    if (!msg) {
      box.classList.add('hidden');
      box.textContent = '';
      return;
    }
    box.className = 'form-alert ' + (isSuccess ? 'success' : 'error');
    box.textContent = msg;
  }

  var useStaticMode = false;
  var STATIC_STORE_KEY = 'afk_static_portal_v1';

  function getStaticSeed() {
    var now = new Date().toISOString().slice(0, 19) + 'Z';
    return {
      nextUserId: 5,
      nextRecId: 4,
      sessionUserId: null,
      months: [
        { month_key: 'month-01', label_en: 'Month 01 · Prompt Pro', label_si: 'මාසය 01 · Prompt Pro', sort_order: 1 },
        { month_key: 'month-02', label_en: 'Month 02 · Content Creation', label_si: 'මාසය 02 · Content Creation', sort_order: 2 },
        { month_key: 'month-03', label_en: 'Month 03 · Games & Logic', label_si: 'මාසය 03 · Games & Logic', sort_order: 3 },
        { month_key: 'month-04', label_en: 'Month 04 · Websites with AI', label_si: 'මාසය 04 · AI වෙබ් අඩවි', sort_order: 4 },
        { month_key: 'month-05', label_en: 'Month 05 · Smart Automation', label_si: 'මාසය 05 · Automation', sort_order: 5 },
        { month_key: 'month-06', label_en: 'Month 06 · Prompt Engineering', label_si: 'මාසය 06 · Prompt Engineering', sort_order: 6 },
      ],
      users: [
        { id: 1, student_code: 'ADMIN-01', role: 'admin', full_name: 'Deshan & Theekshana', parent_name: '', email: 'aidteducation@gmail.com', phone: '+94 76 141 6114', address: '', district: '', grade_group: 'unassigned', batch_label: 'Admin', password: 'Admin@2026', is_active: true, certificate_term: '', certificate_code: '', certificate_issued_at: '', created_at: now },
        { id: 2, student_code: 'AFK-2026-001', role: 'student', full_name: 'Kavindu Perera (Test)', parent_name: 'Nimal Perera', email: 'student67@aiforkids.lk', phone: '0771112233', address: 'No. 42, High Level Road, Maharagama', district: 'Colombo', grade_group: 'grade-6-7', batch_label: '2026 Batch 01', password: 'Student@123', is_active: true, certificate_term: 'Term 01 — Prompt Pro Foundations', certificate_code: 'AFK-CERT-2026-002', certificate_issued_at: now, created_at: now },
        { id: 3, student_code: 'AFK-2026-002', role: 'student', full_name: 'Senuli Fernando (Test)', parent_name: 'Ruwan Fernando', email: 'student89@aiforkids.lk', phone: '0774445566', address: 'No. 18, Peradeniya Road, Kandy', district: 'Kandy', grade_group: 'grade-8-9', batch_label: '2026 Batch 01', password: 'Student@123', is_active: true, certificate_term: '', certificate_code: '', certificate_issued_at: '', created_at: now },
        { id: 4, student_code: 'AFK-2026-003', role: 'student', full_name: 'Dineth Silva (Test)', parent_name: 'Chaminda Silva', email: 'pending@aiforkids.lk', phone: '0717778899', address: 'No. 7, Wakwella Road, Galle', district: 'Galle', grade_group: 'grade-6-7', batch_label: '2026 Batch 01', password: 'Student@123', is_active: true, certificate_term: '', certificate_code: '', certificate_issued_at: '', created_at: now },
      ],
      live_links: [
        { grade_group: 'grade-6-7', meeting_url: '', session_label: 'Weekly Live Class — Grade 6–7', schedule_note: 'Fri 7:00 – 8:30 PM (AI) · Mon/Tue 7:00 – 8:30 PM (ICT)', updated_at: now },
        { grade_group: 'grade-8-9', meeting_url: '', session_label: 'Weekly Live Class — Grade 8–9', schedule_note: 'Mon 7:00 – 8:30 PM (AI) · Wed/Thu 7:00 – 8:30 PM (ICT)', updated_at: now },
      ],
      payments: {
        '2:month-01': { status: 'paid', amount_note: 'Verified test receipt', paid_at: now, delivery_status: 'preparing', updated_at: now },
        '3:month-01': { status: 'unpaid', amount_note: '', paid_at: '', delivery_status: 'not_sent', updated_at: now },
        '4:month-01': { status: 'pending', amount_note: 'Slip sent via WhatsApp', paid_at: '', delivery_status: 'not_sent', updated_at: now },
      },
      books: [
        { month_key: 'month-01', grade_group: 'grade-6-7', subject: 'ai', available: true, title_en: 'Month 01 AI Activity Book · Prompt Pro (Grade 6–7)', title_si: 'මාසය 01 AI Activity Book · Prompt Pro (Grade 6–7)', cover: 'assets/optimized/book-grade-6-7.webp', pages: 41, size_mb: 19.0 },
        { month_key: 'month-01', grade_group: 'grade-8-9', subject: 'ai', available: true, title_en: 'Month 01 AI Activity Book · Prompt Pro (Grade 8–9)', title_si: 'මාසය 01 AI Activity Book · Prompt Pro (Grade 8–9)', cover: 'assets/optimized/book-grade-8-9.webp', pages: 41, size_mb: 21.0 },
        { month_key: 'month-01', grade_group: 'grade-6-7', subject: 'ict', available: false, title_en: 'Month 01 ICT Activity Book · Grade 6–7 (Demo Preview)', title_si: 'මාසය 01 ICT Activity Book · Grade 6–7 (Demo Preview)', cover: 'assets/optimized/book-ict-grade-6-7.webp', pages: 32, size_mb: 0 },
        { month_key: 'month-01', grade_group: 'grade-8-9', subject: 'ict', available: false, title_en: 'Month 01 ICT Activity Book · Grade 8–9 (Demo Preview)', title_si: 'මාසය 01 ICT Activity Book · Grade 8–9 (Demo Preview)', cover: 'assets/optimized/book-ict-grade-8-9.webp', pages: 32, size_mb: 0 },
      ],
      recordings: [
        { id: 1, title: 'Month 01 · Week 01 — What is AI? (Grade 6–7)', description: 'Sample class recording: Data -> Learn -> Answer, recognizing vs generative AI, and the 3 Golden Safety Rules.', youtube_url: 'https://www.youtube.com/watch?v=M7lc1UVf-VE', youtube_id: 'M7lc1UVf-VE', grade_group: 'grade-6-7', subject: 'ai', month_key: 'month-01', week_label: 'Week 01', recorded_date: '2026-05-03', is_free: false, created_at: now },
        { id: 2, title: 'Month 01 · Week 01 — What is AI? (Grade 8–9)', description: 'Sample class recording for Grade 8–9 students (unpaid students see this locked until marked Paid).', youtube_url: 'https://www.youtube.com/watch?v=M7lc1UVf-VE', youtube_id: 'M7lc1UVf-VE', grade_group: 'grade-8-9', subject: 'ai', month_key: 'month-01', week_label: 'Week 01', recorded_date: '2026-05-03', is_free: false, created_at: now },
        { id: 3, title: 'Free Intro Seminar — ICT & AI with Deshan & Theekshana', description: 'Sample intro session for Grades 6–9 students & parents.', youtube_url: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ', youtube_id: 'aqz-KE-bpKQ', grade_group: 'all', subject: 'ai', month_key: 'month-01', week_label: 'Free Seminar', recorded_date: '2026-04-26', is_free: true, created_at: now },
      ],
    };
  }

  function loadStaticDB() {
    try {
      var raw = localStorage.getItem(STATIC_STORE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    var seed = getStaticSeed();
    saveStaticDB(seed);
    return seed;
  }

  function saveStaticDB(db) {
    try { localStorage.setItem(STATIC_STORE_KEY, JSON.stringify(db)); } catch (e) {}
  }

  function safeUser(u) {
    if (!u) return null;
    return {
      id: u.id,
      student_code: u.student_code,
      role: u.role,
      full_name: u.full_name,
      parent_name: u.parent_name,
      email: u.email,
      phone: u.phone,
      address: u.address || '',
      district: u.district || '',
      grade_group: u.grade_group,
      batch_label: u.batch_label,
      is_active: u.is_active,
      certificate_term: u.certificate_term || '',
      certificate_code: u.certificate_code || '',
      certificate_issued_at: u.certificate_issued_at || '',
      created_at: u.created_at,
    };
  }

  function staticApi(url, opts) {
    var db = loadStaticDB();
    var method = ((opts && opts.method) || 'GET').toUpperCase();
    var body = opts && opts.body ? JSON.parse(opts.body) : {};
    var parts = url.split('?');
    var path = parts[0];
    var qs = new URLSearchParams(parts[1] || '');
    var now = new Date().toISOString().slice(0, 19) + 'Z';
    var curUser = db.users.find(function (u) { return u.id === db.sessionUserId; }) || null;
    var monthMap = {};
    db.months.forEach(function (m) { monthMap[m.month_key] = m; });

    if (path === '/api/me' && method === 'GET') {
      return { user: safeUser(curUser), months: db.months };
    }
    if (path === '/api/auth/login' && method === 'POST') {
      var rawId = (body.email || body.username || body.phone || '').trim();
      var em = rawId.toLowerCase();
      var digits = rawId.replace(/\D+/g, '');
      var phoneKey = digits.length >= 9 ? digits.slice(-9) : '';
      var u = db.users.find(function (x) {
        if (x.password !== (body.password || '')) return false;
        if (x.email.toLowerCase() === em) return true;
        if (phoneKey && x.phone) {
          var xd = String(x.phone).replace(/\D+/g, '');
          if (xd.length >= 9 && xd.slice(-9) === phoneKey) return true;
        }
        return false;
      });
      if (!u) throw new Error('Invalid email / phone number or password.');
      db.sessionUserId = u.id;
      saveStaticDB(db);
      return { user: safeUser(u) };
    }
    if (path === '/api/auth/logout' && method === 'POST') {
      db.sessionUserId = null;
      saveStaticDB(db);
      return { ok: true };
    }
    if (path === '/api/auth/register' && method === 'POST') {
      var rem = (body.email || '').trim().toLowerCase();
      if (!body.full_name || body.full_name.trim().length < 2) throw new Error('Please enter the student name.');
      if (!rem || rem.indexOf('@') === -1) throw new Error('Please enter a valid email address.');
      if ((body.password || '').length < 6) throw new Error('Password must be at least 6 characters.');
      if (db.users.some(function (x) { return x.email.toLowerCase() === rem; })) throw new Error('An account with this email already exists.');
      var count = db.users.filter(function (x) { return x.role === 'student'; }).length + 1;
      var code = 'AFK-' + new Date().getFullYear() + '-' + String(count).padStart(3, '0');
      var nu = { id: db.nextUserId++, student_code: code, role: 'student', full_name: body.full_name.trim(), parent_name: (body.parent_name || '').trim(), email: rem, phone: (body.phone || '').trim(), address: (body.address || '').trim(), district: (body.district || '').trim(), grade_group: body.grade_group || 'unassigned', batch_label: '2026 Batch 01', password: body.password, is_active: true, certificate_term: '', certificate_code: '', certificate_issued_at: '', created_at: now };
      db.users.push(nu);
      db.payments[nu.id + ':month-01'] = { status: 'unpaid', amount_note: '', paid_at: '', updated_at: now };
      db.sessionUserId = nu.id;
      saveStaticDB(db);
      return { user: safeUser(nu) };
    }
    if (path === '/api/auth/change-password' && method === 'POST') {
      if (!curUser) throw new Error('Please sign in first.');
      if (curUser.password !== body.current_password) throw new Error('Current password is incorrect.');
      if ((body.new_password || '').length < 6) throw new Error('New password must be at least 6 characters.');
      curUser.password = body.new_password;
      saveStaticDB(db);
      return { ok: true };
    }
    if (path === '/api/student/dashboard' && method === 'GET') {
      if (!curUser) throw new Error('Please sign in first.');
      var pays = db.months.map(function (m) {
        var p = db.payments[curUser.id + ':' + m.month_key] || { status: 'unpaid', amount_note: '', paid_at: '', updated_at: '' };
        return Object.assign({}, m, p);
      });
      var recs = db.recordings.filter(function (r) {
        return r.grade_group === 'all' || (curUser.grade_group !== 'unassigned' && r.grade_group === curUser.grade_group);
      }).map(function (r) {
        var ps = (db.payments[curUser.id + ':' + r.month_key] || {}).status || 'unpaid';
        var unlocked = ps === 'paid' || curUser.role === 'admin';
        var mo = monthMap[r.month_key] || {};
        return Object.assign({}, r, {
          month_label_en: mo.label_en || r.month_key,
          month_label_si: mo.label_si || r.month_key,
          is_free: false,
          payment_status: ps,
          locked: !unlocked,
          youtube_id: unlocked ? r.youtube_id : null,
          youtube_url: null,
        });
      });
      var stuBooks = (db.books || getStaticSeed().books).filter(function (b) {
        return curUser.grade_group !== 'unassigned' && b.grade_group === curUser.grade_group;
      }).map(function (b) {
        var pi = db.payments[curUser.id + ':' + b.month_key] || { status: 'unpaid', delivery_status: 'not_sent' };
        var unlocked = pi.status === 'paid' || curUser.role === 'admin';
        return Object.assign({}, b, {
          payment_status: pi.status || 'unpaid',
          delivery_status: pi.delivery_status || (pi.status === 'paid' ? 'preparing' : 'not_sent'),
          locked: !unlocked,
          download_url: unlocked ? '#static-pdf' : null,
        });
      });
      var stuSubs = (db.submissions || []).filter(function (s) { return s.student_id === curUser.id; }).map(function (s) {
        var mo = monthMap[s.month_key] || {};
        return Object.assign({}, s, { month_label_en: mo.label_en || s.month_key, month_label_si: mo.label_si || s.month_key });
      });
      var hasPaidAny = pays.some(function (p) { return p.status === 'paid'; }) || curUser.role === 'admin';
      var liveLinks = db.live_links || getStaticSeed().live_links;
      var llMatch = liveLinks.find(function (l) { return l.grade_group === curUser.grade_group; });
      var liveClass = llMatch ? {
        grade_group: llMatch.grade_group,
        session_label: llMatch.session_label,
        schedule_note: llMatch.schedule_note,
        meeting_url: hasPaidAny ? (llMatch.meeting_url || null) : null,
        locked: !hasPaidAny,
        updated_at: llMatch.updated_at || '',
      } : null;
      return { user: safeUser(curUser), payments: pays, books: stuBooks, recordings: recs, submissions: stuSubs, live_class: liveClass };
    }
    if (path === '/api/student/submissions' && method === 'POST') {
      if (!curUser) throw new Error('Please sign in first.');
      if (!body.activity_number || !body.title || !(body.files && body.files.length)) throw new Error('Activity number, title, and at least one attachment are required.');
      db.submissions = db.submissions || [];
      db.nextSubId = db.nextSubId || 1;
      var subItem = {
        id: db.nextSubId++,
        student_id: curUser.id,
        student_name: curUser.full_name,
        student_code: curUser.student_code,
        grade_group: curUser.grade_group,
        month_key: body.month_key || 'month-01',
        activity_number: body.activity_number.trim(),
        title: body.title.trim(),
        notes: (body.notes || '').trim(),
        status: 'submitted',
        teacher_feedback: '',
        attachments: body.files.map(function (f) { return { name: f.name, mime: f.type || '', size: (f.data_base64 || '').length, url: f.data_base64 || '#' }; }),
        created_at: now,
      };
      db.submissions.unshift(subItem);
      saveStaticDB(db);
      return { ok: true, id: subItem.id };
    }
    var subDelM = path.match(/^\/api\/submissions\/(\d+)$/);
    if (subDelM && method === 'DELETE') {
      if (!curUser) throw new Error('Please sign in first.');
      var sdid = Number(subDelM[1]);
      db.submissions = (db.submissions || []).filter(function (s) {
        if (s.id !== sdid) return true;
        if (curUser.role !== 'admin' && s.student_id !== curUser.id) return true;
        return false;
      });
      saveStaticDB(db);
      return { ok: true };
    }
    if (path === '/api/student/payment-claim' && method === 'POST') {
      if (!curUser) throw new Error('Please sign in first.');
      var k = curUser.id + ':' + body.month_key;
      var prevClaim = db.payments[k] || {};
      var slipObj = body.slip_file && body.slip_file.data_base64 ? body.slip_file : null;
      db.payments[k] = {
        status: 'pending',
        amount_note: (body.amount_note || '').trim() || (slipObj ? 'Bank slip uploaded in portal' : 'Slip sent via WhatsApp'),
        paid_at: '',
        delivery_status: prevClaim.delivery_status || 'not_sent',
        has_slip: !!(slipObj || prevClaim.has_slip),
        slip_name: slipObj ? slipObj.name : (prevClaim.slip_name || ''),
        slip_url: slipObj ? slipObj.data_base64 : (prevClaim.slip_url || null),
        updated_at: now,
      };
      saveStaticDB(db);
      return { ok: true, status: 'pending', has_slip: db.payments[k].has_slip };
    }
    if (!curUser || curUser.role !== 'admin') throw new Error('Admin access required.');

    if (path === '/api/admin/overview' && method === 'GET') {
      var selM = qs.get('month') || 'month-01';
      var stus = db.users.filter(function (x) { return x.role === 'student'; });
      var counts = { total_students: stus.length, grade_6_7: 0, grade_8_9: 0, unassigned: 0, paid_month: 0, pending_month: 0, unpaid_month: 0, total_recordings: db.recordings.length };
      var stuOut = stus.map(function (s) {
        var sp = {};
        db.months.forEach(function (m) {
          var v = db.payments[s.id + ':' + m.month_key];
          if (v) sp[m.month_key] = v;
        });
        if (s.grade_group === 'grade-6-7') counts.grade_6_7++;
        else if (s.grade_group === 'grade-8-9') counts.grade_8_9++;
        else counts.unassigned++;
        var mst = (sp[selM] && sp[selM].status) || 'unpaid';
        if (mst === 'paid') counts.paid_month++;
        else if (mst === 'pending') counts.pending_month++;
        else counts.unpaid_month++;
        return Object.assign(safeUser(s), { payments: sp });
      });
      var recsOut = db.recordings.map(function (r) {
        var mo = monthMap[r.month_key] || {};
        return Object.assign({}, r, { month_label_en: mo.label_en || r.month_key, month_label_si: mo.label_si || r.month_key });
      });
      var allSubs = (db.submissions || []).map(function (s) {
        var mo = monthMap[s.month_key] || {};
        return Object.assign({}, s, { month_label_en: mo.label_en || s.month_key, month_label_si: mo.label_si || s.month_key });
      });
      counts.pending_submissions = allSubs.filter(function (s) { return s.status === 'submitted'; }).length;
      counts.total_submissions = allSubs.length;
      return { admin: safeUser(curUser), selected_month: selM, counts: counts, months: db.months, books: db.books || getStaticSeed().books, students: stuOut, recordings: recsOut, submissions: allSubs, live_links: db.live_links || getStaticSeed().live_links };
    }
    if (path === '/api/admin/live-links' && method === 'POST') {
      db.live_links = db.live_links || getStaticSeed().live_links;
      var llIdx = db.live_links.findIndex(function (l) { return l.grade_group === body.grade_group; });
      var llItem = {
        grade_group: body.grade_group,
        meeting_url: (body.meeting_url || '').trim(),
        session_label: (body.session_label || '').trim() || 'Weekly Live Online Class',
        schedule_note: (body.schedule_note || '').trim() || '6:30 – 8:00 PM / 8:00 – 9:30 PM (SLST)',
        updated_at: now,
      };
      if (llIdx === -1) db.live_links.push(llItem);
      else db.live_links[llIdx] = llItem;
      saveStaticDB(db);
      return { ok: true, live_link: llItem };
    }
    if (path === '/api/admin/certificate' && method === 'POST') {
      var targetStu = db.users.find(function (x) { return x.id === Number(body.student_id) && x.role === 'student'; });
      if (!targetStu) throw new Error('Student not found.');
      if (body.action === 'revoke') {
        targetStu.certificate_term = '';
        targetStu.certificate_code = '';
        targetStu.certificate_issued_at = '';
      } else {
        targetStu.certificate_term = (body.certificate_term || 'Term 01 — Prompt Pro Foundations').trim();
        targetStu.certificate_code = targetStu.certificate_code || ('AFK-CERT-' + new Date().getFullYear() + '-' + String(targetStu.id).padStart(3, '0'));
        targetStu.certificate_issued_at = now;
      }
      saveStaticDB(db);
      return { ok: true, student: safeUser(targetStu) };
    }
    var subUpdM = path.match(/^\/api\/admin\/submissions\/(\d+)$/);
    if (subUpdM && method === 'PUT') {
      var suid = Number(subUpdM[1]);
      var foundS = (db.submissions || []).find(function (s) { return s.id === suid; });
      if (!foundS) throw new Error('Submission not found.');
      if (body.status) foundS.status = body.status;
      if (body.teacher_feedback != null) foundS.teacher_feedback = body.teacher_feedback.trim();
      saveStaticDB(db);
      return { ok: true };
    }
    if (path === '/api/admin/students' && method === 'POST') {
      var sem = (body.email || '').trim().toLowerCase();
      if (!body.full_name || !sem || (body.password || '').length < 6) throw new Error('Name, email, and 6+ char password are required.');
      if (db.users.some(function (x) { return x.email.toLowerCase() === sem; })) throw new Error('Email already exists.');
      var sc = db.users.filter(function (x) { return x.role === 'student'; }).length + 1;
      var ns = { id: db.nextUserId++, student_code: 'AFK-' + new Date().getFullYear() + '-' + String(sc).padStart(3, '0'), role: 'student', full_name: body.full_name.trim(), parent_name: (body.parent_name || '').trim(), email: sem, phone: (body.phone || '').trim(), address: (body.address || '').trim(), district: (body.district || '').trim(), grade_group: body.grade_group || 'unassigned', batch_label: body.batch_label || '2026 Batch 01', password: body.password, is_active: true, certificate_term: '', certificate_code: '', certificate_issued_at: '', created_at: now };
      db.users.push(ns);
      var im = body.initial_month || 'month-01';
      var ip = body.initial_payment || 'unpaid';
      db.payments[ns.id + ':' + im] = { status: ip, amount_note: '', paid_at: ip === 'paid' ? now : '', updated_at: now };
      saveStaticDB(db);
      return { student: safeUser(ns) };
    }
    var sm = path.match(/^\/api\/admin\/students\/(\d+)$/);
    if (sm) {
      var sid = Number(sm[1]);
      var idx = db.users.findIndex(function (x) { return x.id === sid && x.role === 'student'; });
      if (idx === -1) throw new Error('Student not found.');
      if (method === 'PUT') {
        var t = db.users[idx];
        if (body.full_name != null) t.full_name = body.full_name.trim() || t.full_name;
        if (body.parent_name != null) t.parent_name = body.parent_name.trim();
        if (body.phone != null) t.phone = body.phone.trim();
        if (body.address != null) t.address = body.address.trim();
        if (body.district != null) t.district = body.district.trim();
        if (body.grade_group != null) t.grade_group = body.grade_group;
        if (body.batch_label != null) t.batch_label = body.batch_label.trim();
        if (body.new_password) t.password = body.new_password;
        saveStaticDB(db);
        return { student: safeUser(t) };
      }
      if (method === 'DELETE') {
        db.users.splice(idx, 1);
        saveStaticDB(db);
        return { ok: true };
      }
    }
    if (path === '/api/admin/payments' && method === 'POST') {
      var pk = body.student_id + ':' + body.month_key;
      var prev = db.payments[pk] || {};
      var delSt = body.delivery_status || (body.status === 'paid' ? (prev.delivery_status && prev.delivery_status !== 'not_sent' ? prev.delivery_status : 'preparing') : 'not_sent');
      db.payments[pk] = {
        status: body.status,
        amount_note: (body.amount_note || '').trim(),
        paid_at: body.status === 'paid' ? now : '',
        delivery_status: delSt,
        has_slip: !!prev.has_slip,
        slip_name: prev.slip_name || '',
        slip_url: prev.slip_url || null,
        updated_at: now,
      };
      saveStaticDB(db);
      return { ok: true };
    }
    if (path === '/api/admin/recordings' && method === 'POST') {
      var yid = extractYouTubeId(body.youtube_url);
      if (!body.title || !yid) throw new Error('Title and a valid YouTube link are required.');
      var nr = { id: db.nextRecId++, title: body.title.trim(), description: (body.description || '').trim(), youtube_url: 'https://www.youtube.com/watch?v=' + yid, youtube_id: yid, grade_group: body.grade_group || 'grade-6-7', month_key: body.month_key || 'month-01', week_label: body.week_label || 'Week 01', recorded_date: body.recorded_date || '', is_free: !!body.is_free, created_at: now };
      db.recordings.unshift(nr);
      saveStaticDB(db);
      return { recording: nr };
    }
    var rm = path.match(/^\/api\/admin\/recordings\/(\d+)$/);
    if (rm) {
      var rid = Number(rm[1]);
      var ridx = db.recordings.findIndex(function (x) { return x.id === rid; });
      if (ridx === -1) throw new Error('Recording not found.');
      if (method === 'PUT') {
        var r = db.recordings[ridx];
        var yid2 = extractYouTubeId(body.youtube_url || r.youtube_url);
        if (!yid2) throw new Error('Invalid YouTube link.');
        Object.assign(r, { title: (body.title || r.title).trim(), description: (body.description || '').trim(), youtube_url: 'https://www.youtube.com/watch?v=' + yid2, youtube_id: yid2, grade_group: body.grade_group || r.grade_group, month_key: body.month_key || r.month_key, week_label: body.week_label || r.week_label, recorded_date: body.recorded_date || '', is_free: !!body.is_free });
        saveStaticDB(db);
        return { recording: r };
      }
      if (method === 'DELETE') {
        db.recordings.splice(ridx, 1);
        saveStaticDB(db);
        return { ok: true };
      }
    }
    throw new Error('Route not found.');
  }

  async function api(url, opts) {
    if (useStaticMode) {
      return staticApi(url, opts);
    }
    var res = await fetch(url, Object.assign({
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
    }, opts || {}));
    var ct = res.headers.get('content-type') || '';
    if (!ct.includes('application/json')) {
      throw new Error('NON_JSON_BACKEND');
    }
    var data = {};
    try {
      data = await res.json();
    } catch (e) {
      data = {};
    }
    if (!res.ok) {
      throw new Error(data.error || ('Request failed (' + res.status + ')'));
    }
    return data;
  }

  function applyPortalLanguage(lang) {
    state.lang = lang === 'si' ? 'si' : 'en';
    var dict = PORTAL_I18N[state.lang] || PORTAL_I18N.en;
    document.querySelectorAll('[data-p-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-p-i18n');
      if (dict[key] == null) return;
      if (key === 'loginHint') {
        el.innerHTML = dict[key];
      } else {
        el.textContent = dict[key];
      }
    });

    if (state.studentData) renderStudentDashboard();
    if (state.adminData) renderAdminDashboard();
  }

  function switchView(viewName) {
    $('auth-view').classList.toggle('hidden', viewName !== 'auth');
    $('student-view').classList.toggle('hidden', viewName !== 'student');
    $('admin-view').classList.toggle('hidden', viewName !== 'admin');

    var loggedIn = viewName === 'student' || viewName === 'admin';
    $('hdr-user-box').classList.toggle('hidden', !loggedIn);
    $('hdr-back-btn').classList.toggle('hidden', loggedIn);
    if (loggedIn && state.user) {
      $('hdr-user-name').textContent = state.user.full_name;
    }
  }

  /* ==================== PROTECTED YOUTUBE PLAYER + ROAMING WATERMARK ==================== */
  var ytPlayer = null;
  var ytTickTimer = null;
  var wmTimer = null;
  var ytApiPromise = null;
  var ytSpeeds = [1, 1.25, 1.5, 2];
  var ytSpeedIdx = 0;

  function loadYouTubeApi() {
    if (window.YT && window.YT.Player) return Promise.resolve();
    if (ytApiPromise) return ytApiPromise;
    ytApiPromise = new Promise(function (resolve) {
      var prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () {
        if (typeof prev === 'function') prev();
        resolve();
      };
      var tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      document.head.appendChild(tag);
    });
    return ytApiPromise;
  }

  function fmtTime(sec) {
    sec = Math.max(0, Math.floor(sec || 0));
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function moveWatermark() {
    var wm = $('yt-watermark');
    if (!wm) return;
    var left = 6 + Math.floor(Math.random() * 52);
    var top = 10 + Math.floor(Math.random() * 68);
    wm.style.left = left + '%';
    wm.style.top = top + '%';
  }

  function startWatermarkDrift() {
    stopWatermarkDrift();
    var wm = $('yt-watermark');
    if (wm) {
      var suffix = state.user && state.user.role === 'student' ? ' · ' + state.user.student_code : '';
      wm.textContent = 'AI for Kids by Deshan & Theekshana' + suffix;
      moveWatermark();
    }
    wmTimer = setInterval(moveWatermark, 4200);
  }

  function stopWatermarkDrift() {
    if (wmTimer) {
      clearInterval(wmTimer);
      wmTimer = null;
    }
  }

  function destroyYtPlayer() {
    stopWatermarkDrift();
    if (ytTickTimer) {
      clearInterval(ytTickTimer);
      ytTickTimer = null;
    }
    if (ytPlayer && typeof ytPlayer.destroy === 'function') {
      try { ytPlayer.destroy(); } catch (e) {}
    }
    ytPlayer = null;
    var wrap = $('protected-player-shell');
    if (wrap) {
      var hostParent = wrap.querySelector('.video-embed-wrap');
      if (hostParent) {
        var oldIframe = hostParent.querySelector('iframe, #yt-player-host');
        if (oldIframe) oldIframe.remove();
        var fresh = document.createElement('div');
        fresh.id = 'yt-player-host';
        hostParent.insertBefore(fresh, hostParent.firstChild);
      }
    }
  }

  function updatePlayerPlayUi(isPlaying) {
    var btn = $('cp-play');
    var cover = $('yt-pause-cover');
    if (btn) btn.textContent = isPlaying ? '❚❚' : '▶';
    if (cover) cover.classList.toggle('hidden', !!isPlaying);
  }

  function openVideoModal(rec) {
    if (!rec || !rec.youtube_id) return;
    destroyYtPlayer();
    ytSpeedIdx = 0;
    $('cp-speed').textContent = '1x';
    $('cp-time').textContent = '0:00 / 0:00';
    $('cp-seek').value = '0';
    updatePlayerPlayUi(false);

    $('video-modal-title').textContent = rec.title;
    var mLabel = state.lang === 'si' ? (rec.month_label_si || rec.month_label_en) : rec.month_label_en;
    $('video-modal-tags').innerHTML =
      '<span class="meta-pill ' + gradeTone(rec.grade_group) + '">' + esc(gradeLabel(rec.grade_group)) + '</span>' +
      '<span class="meta-pill">' + esc(mLabel) + '</span>' +
      '<span class="meta-pill">' + esc(rec.week_label) + '</span>' +
      '<span class="meta-pill paid">Protected Playback</span>';
    $('video-modal-desc').textContent = rec.description || '';
    $('video-modal').classList.remove('hidden');
    startWatermarkDrift();

    loadYouTubeApi().then(function () {
      if ($('video-modal').classList.contains('hidden')) return;
      ytPlayer = new window.YT.Player('yt-player-host', {
        host: 'https://www.youtube-nocookie.com',
        videoId: rec.youtube_id,
        playerVars: {
          controls: 0,
          disablekb: 1,
          fs: 0,
          modestbranding: 1,
          rel: 0,
          iv_load_policy: 3,
          playsinline: 1,
          origin: window.location.origin,
        },
        events: {
          onReady: function (ev) {
            try { ev.target.playVideo(); } catch (e) {}
            ytTickTimer = setInterval(function () {
              if (!ytPlayer || typeof ytPlayer.getCurrentTime !== 'function') return;
              var cur = ytPlayer.getCurrentTime() || 0;
              var dur = ytPlayer.getDuration() || 0;
              $('cp-time').textContent = fmtTime(cur) + ' / ' + fmtTime(dur);
              if (dur > 0) $('cp-seek').value = String(((cur / dur) * 100).toFixed(2));
            }, 400);
          },
          onStateChange: function (ev) {
            var st = ev.data;
            if (st === window.YT.PlayerState.PLAYING) {
              updatePlayerPlayUi(true);
            } else if (st === window.YT.PlayerState.PAUSED || st === window.YT.PlayerState.ENDED) {
              updatePlayerPlayUi(false);
            }
          },
        },
      });
    });
  }

  function closeModal(id) {
    var modal = $(id);
    if (!modal) return;
    modal.classList.add('hidden');
    if (id === 'video-modal') {
      if (document.fullscreenElement) {
        try { document.exitFullscreen(); } catch (e) {}
      }
      destroyYtPlayer();
    }
  }

  function updateYtLivePreview() {
    var box = $('yt-live-preview');
    var id = extractYouTubeId($('rec-url').value);
    if (!id) {
      box.innerHTML = '<span>Paste YouTube link</span>';
      return;
    }
    box.innerHTML = '<img src="https://i.ytimg.com/vi/' + encodeURIComponent(id) + '/hqdefault.jpg" alt="YouTube preview" />';
  }

  function openRecordingModal(rec) {
    if (rec) {
      $('rec-edit-id').value = String(rec.id);
      $('rec-form-heading').textContent = 'Edit Class Recording';
      $('rec-title').value = rec.title;
      $('rec-url').value = rec.youtube_url;
      if ($('rec-subject')) $('rec-subject').value = (rec.subject || 'ai');
      $('rec-grade').value = rec.grade_group;
      $('rec-month').value = rec.month_key;
      $('rec-week').value = rec.week_label;
      $('rec-date').value = rec.recorded_date || '';
      $('rec-desc').value = rec.description || '';
      $('btn-save-rec').textContent = 'Save Changes';
    } else {
      $('rec-edit-id').value = '';
      $('recording-form').reset();
      $('rec-form-heading').textContent = 'Add YouTube Class Recording';
      $('rec-month').value = state.adminMonth;
      $('btn-save-rec').textContent = 'Publish Recording';
    }
    updateYtLivePreview();
    $('recording-modal').classList.remove('hidden');
    $('rec-title').focus();
  }

  function openStudentModal(student) {
    if (student) {
      $('student-modal-title').textContent = 'Edit Student — ' + student.student_code;
      $('ms-id').value = String(student.id);
      $('ms-name').value = student.full_name;
      $('ms-parent').value = student.parent_name || '';
      $('ms-email').value = student.email;
      $('ms-email').disabled = true;
      $('ms-phone').value = student.phone || '';
      $('ms-district').value = student.district || '';
      $('ms-address').value = student.address || '';
      $('ms-grade').value = student.grade_group;
      $('ms-batch').value = student.batch_label || '2026 Batch 01';
      $('ms-pay-wrap').classList.add('hidden');
      $('ms-pw-label').textContent = 'Reset Password (optional)';
      $('ms-password').value = '';
      $('ms-password').required = false;
      $('ms-submit-btn').textContent = 'Save Changes';
    } else {
      $('student-modal-title').textContent = 'Register New Student';
      $('ms-id').value = '';
      $('admin-student-form').reset();
      $('ms-email').disabled = false;
      $('ms-batch').value = '2026 Batch 01';
      $('ms-pay-wrap').classList.remove('hidden');
      $('ms-pw-label').textContent = 'Login Password (min. 6 chars)';
      $('ms-password').required = true;
      $('ms-submit-btn').textContent = 'Register Student';
    }
    $('student-modal').classList.remove('hidden');
    $('ms-name').focus();
  }

  /* ==================== STUDENT DASHBOARD ==================== */
  async function loadStudentDashboard() {
    var data = await api('/api/student/dashboard');
    state.studentData = data;
    state.user = data.user;
    switchView('student');
    renderStudentDashboard();
  }

  function renderStudentDashboard() {
    var d = state.studentData;
    if (!d) return;
    var u = d.user;

    $('stu-welcome').textContent = (state.lang === 'si' ? 'ආයුබෝවන්, ' : 'Welcome, ') + u.full_name;
    $('stu-code-pill').textContent = u.student_code;

    var gPill = $('stu-grade-pill');
    gPill.textContent = gradeLabel(u.grade_group);
    gPill.className = 'meta-pill ' + gradeTone(u.grade_group);

    $('stu-batch-pill').textContent = u.batch_label || '2026 Batch 01';

    var waHelpText = 'Hi! I am ' + u.full_name + ' (' + u.student_code + ', ' + gradeLabel(u.grade_group) + '). I need help with the AI for Kids portal.';
    $('stu-wa-support').href = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(waHelpText);

    // 1) Weekly Live Class Banners (ICT Class for individual grade + AI Class for combined grade pair)
    var liveBox = $('stu-live-class-card');
    if (liveBox) {
      var liveList = (d.live_classes && d.live_classes.length) ? d.live_classes : (d.live_class ? [d.live_class] : []);
      if (liveList.length > 0) {
        liveBox.classList.remove('hidden');
        liveBox.className = 'live-classes-stack';
        liveBox.style.display = 'flex';
        liveBox.style.flexDirection = 'column';
        liveBox.style.gap = '10px';
        liveBox.innerHTML = liveList.map(function (lc) {
          var isAi = lc.subject === 'ai' || lc.grade_group === 'grade-6-7' || lc.grade_group === 'grade-8-9' || lc.grade_group === 'grade-10-11';
          var subjPill = '<span class="meta-pill ' + (isAi ? 'purple' : 'ict') + '" style="margin-right:8px;">' + (isAi ? 'AI Class' : 'ICT Class') + '</span>';
          if (lc.locked) {
            return (
              '<div class="live-class-banner locked">' +
                '<div class="live-class-left">' +
                  '<div class="live-class-dot-wrap" aria-hidden="true">' +
                    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>' +
                  '</div>' +
                  '<div class="live-class-text">' +
                    '<h3>' + subjPill + esc(lc.session_label || 'Weekly Live Online Class') + '</h3>' +
                    '<p>' + (state.lang === 'si' ? 'මාසික ගෙවීම තහවුරු වූ පසු සජීවී පන්ති link එක මෙහි විවෘත වේ · ' : 'Live class link unlocks once monthly payment is verified · ') + esc(lc.schedule_note || '') + '</p>' +
                  '</div>' +
                '</div>' +
                '<button type="button" class="btn-mini paid-btn" data-open-pay-claim="month-01">' + (state.lang === 'si' ? 'ගෙවීම තහවුරු කරන්න' : 'Confirm Payment') + '</button>' +
              '</div>'
            );
          } else if (lc.meeting_url) {
            return (
              '<div class="live-class-banner">' +
                '<div class="live-class-left">' +
                  '<div class="live-class-dot-wrap" aria-hidden="true"><span class="live-dot"></span></div>' +
                  '<div class="live-class-text">' +
                    '<h3>' + subjPill + esc(lc.session_label || 'Weekly Live Online Class') + '</h3>' +
                    '<p>' + esc(lc.schedule_note || '') + ' · ' + esc(gradeLabel(lc.grade_group)) + '</p>' +
                  '</div>' +
                '</div>' +
                '<a class="btn btn-navy btn-sm" href="' + esc(lc.meeting_url) + '" target="_blank" rel="noopener noreferrer">' +
                  (state.lang === 'si' ? 'Live පන්තියට එක්වන්න →' : 'Join Live Class Now →') +
                '</a>' +
              '</div>'
            );
          }
          return (
            '<div class="live-class-banner">' +
              '<div class="live-class-left">' +
                '<div class="live-class-dot-wrap" aria-hidden="true"><span class="live-dot"></span></div>' +
                '<div class="live-class-text">' +
                  '<h3>' + subjPill + esc(lc.session_label || 'Weekly Live Online Class') + '</h3>' +
                  '<p>' + (state.lang === 'si' ? 'පන්තිය ආරම්භ වීමට පෙර Zoom / Meet link එක මෙහි දිස්වේ · ' : 'Your Zoom / Meet link will appear here before class starts · ') + esc(lc.schedule_note || '') + '</p>' +
                '</div>' +
              '</div>' +
              '<span class="meta-pill ' + (lc.is_free_card ? 'paid' : 'teal') + '">' +
                (lc.is_free_card
                  ? (state.lang === 'si' ? '✓ ජනවාරි නොමිලේ Card' : '✓ Free Card · January')
                  : (state.lang === 'si' ? 'විවෘතයි' : 'Paid Access Ready')) +
              '</span>' +
            '</div>'
          );
        }).join('');
      } else {
        liveBox.classList.add('hidden');
      }
    }

    // 2) Term Certificate Card
    var certBox = $('stu-certificate-card');
    if (certBox) {
      if (u.certificate_code) {
        certBox.classList.remove('hidden');
        certBox.innerHTML =
          '<div class="cert-banner-left">' +
            '<div class="cert-banner-ico" aria-hidden="true">' +
              '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>' +
            '</div>' +
            '<div class="cert-banner-text">' +
              '<h3>' + esc(u.certificate_term || 'Term Certificate Awarded') + '</h3>' +
              '<p>' + (state.lang === 'si' ? 'සහතික අංකය: ' : 'Verification ID: ') + '<strong>' + esc(u.certificate_code) + '</strong>' + (u.certificate_issued_at ? ' · ' + esc(u.certificate_issued_at.slice(0, 10)) : '') + '</p>' +
            '</div>' +
          '</div>' +
          '<button type="button" class="btn btn-navy btn-sm" data-open-cert="1">' +
            (state.lang === 'si' ? 'සහතිකය බලන්න / Print PDF' : 'View / Print PDF Certificate') +
          '</button>';
      } else {
        certBox.classList.add('hidden');
      }
    }

    $('stu-payments-grid').innerHTML = d.payments.map(function (p) {
      var st = p.status || 'unpaid';
      var isFreeCard = (st === 'free_card' || p.is_free_card);
      var cardStatusClass = isFreeCard ? 'paid' : st;
      var actionBtn = '';
      if (isFreeCard) {
        actionBtn = '';
      } else if (st === 'unpaid') {
        actionBtn = '<button type="button" class="btn-mini paid-btn" data-open-pay-claim="' + esc(p.month_key) + '">' +
          (state.lang === 'si' ? 'ගෙවීම තහවුරු කරන්න' : 'Confirm Payment') + '</button>';
      } else if (st === 'pending') {
        actionBtn = '<button type="button" class="btn-mini wa-btn" data-open-pay-claim="' + esc(p.month_key) + '">' +
          (state.lang === 'si' ? 'WhatsApp Slip යවන්න' : 'Send Slip') + '</button>';
      }

      var badgeText = isFreeCard
        ? (state.lang === 'si' ? '✓ ජනවාරි නොමිලේ Card' : '✓ Free Card · January')
        : statusLabel(st);
      var noteHtml = '';
      if (isFreeCard) {
        noteHtml = '<div class="pay-month-note">' + (state.lang === 'si' ? 'G.C.E. O/L ජනවාරි නොමිලේ ප්‍රවේශය — සජීවී පන්ති සහ PDF විවෘතයි' : 'Free Card for January — Live Classes & Activity Book PDF Active') + '</div>';
      } else if (st === 'paid' && p.paid_at) {
        noteHtml = '<div class="pay-month-note">' + (state.lang === 'si' ? 'තහවුරු කළා: ' : 'Paid: ') + esc(p.paid_at.slice(0, 10)) + '</div>';
      } else if (p.amount_note) {
        noteHtml = '<div class="pay-month-note">' + esc(p.amount_note) + '</div>';
      }
      var slipBadge = (!isFreeCard && p.has_slip && p.slip_url)
        ? '<div><a class="slip-link-pill" href="' + esc(p.slip_url) + '" target="_blank" rel="noopener noreferrer">📎 ' + (state.lang === 'si' ? 'Slip බලන්න' : 'View Uploaded Slip') + '</a></div>'
        : '';

      return (
        '<div class="pay-month-card status-' + esc(cardStatusClass) + '">' +
          '<div>' +
            '<div class="pay-month-title">' + esc(monthLabel(p)) + '</div>' +
            '<div style="margin-top:6px;"><span class="meta-pill ' + esc(cardStatusClass) + '">' + esc(badgeText) + '</span></div>' +
            noteHtml +
            slipBadge +
          '</div>' +
          (actionBtn ? '<div>' + actionBtn + '</div>' : '') +
        '</div>'
      );
    }).join('');

    var sBar = $('stu-subject-filters');
    if (sBar) {
      sBar.innerHTML =
        '<button type="button" class="filter-pill' + (state.studentSubjectFilter === 'all' ? ' active' : '') + '" data-stu-subject="all">' + (state.lang === 'si' ? 'සියලු විෂයන් (ICT + AI)' : 'All Subjects (ICT + AI)') + '</button>' +
        '<button type="button" class="filter-pill' + (state.studentSubjectFilter === 'ai' ? ' active' : '') + '" data-stu-subject="ai">AI</button>' +
        '<button type="button" class="filter-pill' + (state.studentSubjectFilter === 'ict' ? ' active' : '') + '" data-stu-subject="ict">ICT</button>';
    }

    var fBar = $('stu-month-filters');
    var filtersHtml = '<button type="button" class="filter-pill' + (state.studentMonthFilter === 'all' ? ' active' : '') + '" data-stu-month="all">' +
      (state.lang === 'si' ? 'සියලු මාස' : 'All Months') + '</button>';
    d.payments.forEach(function (m) {
      filtersHtml += '<button type="button" class="filter-pill' + (state.studentMonthFilter === m.month_key ? ' active' : '') + '" data-stu-month="' + esc(m.month_key) + '">' +
        esc(monthLabel(m)) + '</button>';
    });
    fBar.innerHTML = filtersHtml;

    var recs = d.recordings.filter(function (r) {
      var rSubj = String(r.subject || 'ai').toLowerCase();
      var subjOk = state.studentSubjectFilter === 'all' || rSubj === state.studentSubjectFilter;
      var monthOk = state.studentMonthFilter === 'all' || r.month_key === state.studentMonthFilter;
      return subjOk && monthOk;
    });

    var bGrid = $('stu-books-grid');
    var bCountPill = $('stu-books-count-pill');
    if (bGrid) {
      var books = d.books || [];
      var readyCount = books.filter(function (b) { return !b.locked && b.available !== false && !!b.download_url; }).length;
      if (bCountPill) {
        if (readyCount > 0) {
          bCountPill.classList.remove('hidden');
          bCountPill.innerHTML =
            '<span class="books-ready-dot" aria-hidden="true"></span>' +
            '<span>' + (state.lang === 'si'
              ? (readyCount + ' පොත් බාගැනීමට සූදානම්')
              : (readyCount + (readyCount === 1 ? ' Book Ready to Download' : ' Books Ready to Download'))) + '</span>';
        } else {
          bCountPill.classList.add('hidden');
        }
      }
      bGrid.classList.toggle('is-single', books.length === 1);
      bGrid.classList.toggle('is-multi', books.length > 1);

      if (books.length === 0) {
        bGrid.innerHTML =
          '<div class="empty-box" style="grid-column:1/-1;">' +
            '<strong>' + (state.lang === 'si' ? 'Activity Books ඉක්මනින් ලැබේ' : 'ICT & AI Activity Books available once class is assigned') + '</strong>' +
            '<p>' + (state.lang === 'si' ? 'ඔබව පන්තියට වෙන් කළ පසු ඔබේ A4 Activity Books මෙහි දිස්වේ.' : 'Your grade ICT & AI A4 Activity Books will appear here once assigned.') + '</p>' +
          '</div>';
      } else {
        bGrid.innerHTML = books.map(function (b) {
          var title = state.lang === 'si' ? (b.title_si || b.title_en) : b.title_en;
          var subj = String(b.subject || 'ai').toLowerCase();
          var isAvail = b.available !== false;
          var medTag = b.medium === 'en' ? 'English Medium' : (b.medium === 'si' ? (state.lang === 'si' ? 'සිංහල මාධ්‍ය' : 'Sinhala Medium') : (state.lang === 'si' ? 'දෙභාෂා' : 'Bilingual'));
          var dlIcon = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>';
          var pagesIcon = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>';
          var sizeIcon = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>';
          var langIcon = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>';

          var specsHtml = isAvail
            ? (
                '<div class="book-spec-row">' +
                  '<span class="book-spec-chip">' + pagesIcon + '<span>' + esc(b.pages + (state.lang === 'si' ? ' පිටු · A4 PDF' : ' Pages · A4 PDF')) + '</span></span>' +
                  '<span class="book-spec-chip">' + langIcon + '<span>' + esc(medTag) + '</span></span>' +
                  (b.size_mb ? '<span class="book-spec-chip">' + sizeIcon + '<span>' + esc(b.size_mb + ' MB') + '</span></span>' : '') +
                '</div>'
              )
            : '<div class="book-spec-row"><span class="book-spec-chip">' + (state.lang === 'si' ? 'Demo Cover · PDF එක ඉක්මනින් upload කෙරේ' : 'Demo Cover · PDF uploading soon') + '</span></div>';

          if (b.locked) {
            return (
              '<article class="book-portal-card locked subject-' + esc(subj) + '">' +
                '<div class="book-portal-cover-wrap">' +
                  '<div class="book-portal-cover">' +
                    '<img src="' + esc(b.cover) + '" alt="' + esc(title) + '" loading="lazy" />' +
                    '<div class="book-lock-badge" aria-hidden="true">' +
                      '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>' +
                    '</div>' +
                  '</div>' +
                '</div>' +
                '<div class="book-portal-info">' +
                  '<div class="book-badge-row">' +
                    '<span class="meta-pill ' + subjectTone(subj) + '">' + esc(subjectLabel(subj)) + '</span>' +
                    '<span class="meta-pill ' + gradeTone(b.grade_group) + '">' + esc(gradeLabel(b.grade_group)) + '</span>' +
                  '</div>' +
                  '<h3>' + esc(title) + '</h3>' +
                  specsHtml +
                  '<div class="book-delivery-pill locked">' + (state.lang === 'si' ? 'රු. 2,500/- ICT + AI ගෙවීමෙන් පසු විවෘත වේ + නොමිලේ නිවසට එවයි' : 'Included FREE in Rs. 2,500/- ICT + AI fee · Unlocks after payment') + '</div>' +
                  '<div class="book-portal-actions">' +
                    '<button type="button" class="btn-book-unlock" data-open-pay-claim="' + esc(b.month_key) + '">' +
                      (state.lang === 'si' ? 'ගෙවීම තහවුරු කර විවෘත කරන්න' : 'Confirm Payment to Unlock') +
                    '</button>' +
                  '</div>' +
                '</div>' +
              '</article>'
            );
          }

          var sizeBadge = b.size_mb ? '<span class="btn-dl-size">' + esc(b.size_mb + ' MB') + '</span>' : '';
          var dlAction;
          var canDirectDownload = isAvail && !!b.download_url && !useStaticMode;
          if (!isAvail || !b.download_url) {
            dlAction = '<span class="meta-pill ict">' + (state.lang === 'si' ? 'ICT PDF ඉක්මනින් · මුද්‍රිත පොත නොමිලේ නිවසටම' : 'ICT PDF Uploading Soon · Printed Copy Free') + '</span>';
          } else if (useStaticMode) {
            dlAction =
              '<button type="button" class="btn-book-download" data-static-book-dl="1">' +
                dlIcon +
                '<span>' + (state.lang === 'si' ? 'PDF පොත බාගන්න' : 'Download Book PDF') + '</span>' +
                sizeBadge +
              '</button>';
          } else {
            dlAction =
              '<a class="btn-book-download" href="' + esc(b.download_url) + '">' +
                dlIcon +
                '<span>' + (state.lang === 'si' ? 'PDF පොත බාගන්න' : 'Download Book PDF') + '</span>' +
                sizeBadge +
              '</a>';
          }

          var statusPillText = (b.payment_status === 'free_card')
            ? (state.lang === 'si' ? '✓ ජනවාරි නොමිලේ Card' : '✓ Free Card · January')
            : (state.lang === 'si' ? '✓ නොමිලේ බාගන්න' : '✓ Unlocked · Ready');

          var delivText = (b.payment_status === 'paid')
            ? deliveryLabel(b.delivery_status)
            : (b.payment_status === 'free_card'
                ? (state.lang === 'si' ? 'ජනවාරි නොමිලේ පිරිනැමීම · Activity Book PDF පොත දැන්ම බාගන්න' : 'Free Card for January · Download your print-ready Activity Book PDF')
                : (state.lang === 'si' ? 'මාසය 01 නොමිලේ PDF බාගත කරගන්න · මුද්‍රිත පොත් ගෙවූ පසු නිවසටම' : 'Month 01 Free PDF Download · Printed copy delivered after monthly payment'));

          var coverInner =
            '<div class="book-portal-cover">' +
              '<img src="' + esc(b.cover) + '" alt="' + esc(title) + '" loading="lazy" />' +
            '</div>';

          var coverBlock = canDirectDownload
            ? '<a class="book-portal-cover-wrap" href="' + esc(b.download_url) + '" title="' + esc(state.lang === 'si' ? 'PDF බාගන්න' : 'Download PDF') + '">' + coverInner + '</a>'
            : '<div class="book-portal-cover-wrap">' + coverInner + '</div>';

          return (
            '<article class="book-portal-card subject-' + esc(subj) + '">' +
              coverBlock +
              '<div class="book-portal-info">' +
                '<div class="book-badge-row">' +
                  '<span class="meta-pill ' + subjectTone(subj) + '">' + esc(subjectLabel(subj)) + '</span>' +
                  '<span class="meta-pill ' + gradeTone(b.grade_group) + '">' + esc(gradeLabel(b.grade_group)) + '</span>' +
                  '<span class="meta-pill paid">' + esc(statusPillText) + '</span>' +
                '</div>' +
                '<h3>' + esc(title) + '</h3>' +
                specsHtml +
                '<div class="book-delivery-pill">' +
                  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>' +
                  '<span>' + esc(delivText) + '</span>' +
                '</div>' +
                '<div class="book-portal-actions">' + dlAction + '</div>' +
              '</div>' +
            '</article>'
          );
        }).join('');
      }
    }

    var subList = $('stu-submissions-list');
    if (subList) {
      var subs = d.submissions || [];
      if (subs.length === 0) {
        subList.innerHTML =
          '<div class="empty-box">' +
            '<strong>' + (state.lang === 'si' ? 'තවම activities upload කර නැත' : 'No activity uploads yet') + '</strong>' +
            '<p>' + (state.lang === 'si' ? 'ඉහත "+ Activity Upload කරන්න" ක්ලික් කර ඔබේ activity අංකය, මාතෘකාව සහ ගොනු upload කරන්න.' : 'Click "+ Upload Activity" above to submit your activity number, title, and photos or files.') + '</p>' +
          '</div>';
      } else {
        subList.innerHTML = subs.map(function (s) {
          var mLabel = state.lang === 'si' ? (s.month_label_si || s.month_label_en) : s.month_label_en;
          var attsHtml = (s.attachments || []).map(function (a) {
            return '<a class="att-chip" href="' + esc(a.url) + '" target="_blank" rel="noopener noreferrer">📎 <span>' + esc(a.name) + '</span></a>';
          }).join('');
          return (
            '<article class="sub-card">' +
              '<div class="sub-card-top">' +
                '<div>' +
                  '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">' +
                    '<span class="sub-act-badge">' + esc(s.activity_number) + '</span>' +
                    '<span class="meta-pill">' + esc(mLabel) + '</span>' +
                    '<span class="meta-pill ' + (s.status === 'reviewed' ? 'paid' : 'pending') + '">' +
                      (s.status === 'reviewed' ? (state.lang === 'si' ? '✓ පරීක්ෂා කළා' : '✓ Reviewed') : (state.lang === 'si' ? 'යොමු කළා' : 'Submitted')) +
                    '</span>' +
                  '</div>' +
                  '<h3 class="sub-title">' + esc(s.title) + '</h3>' +
                  '<div class="sub-meta">' + esc((s.created_at || '').slice(0, 10)) + '</div>' +
                '</div>' +
                (s.status !== 'reviewed' ? '<button type="button" class="btn-mini danger-btn" data-del-sub="' + s.id + '">Delete</button>' : '') +
              '</div>' +
              (s.notes ? '<p class="sub-notes">' + esc(s.notes) + '</p>' : '') +
              '<div class="att-chips">' + attsHtml + '</div>' +
              (s.teacher_feedback ? '<div class="sub-feedback-box"><strong>Teacher Feedback:</strong> ' + esc(s.teacher_feedback) + '</div>' : '') +
            '</article>'
          );
        }).join('');
      }
    }

    var rGrid = $('stu-recordings-grid');
    if (recs.length === 0) {
      rGrid.innerHTML =
        '<div class="empty-box" style="grid-column:1/-1;">' +
          '<strong>' + (state.lang === 'si' ? 'තවම recordings නැත' : 'No recordings yet') + '</strong>' +
          '<p>' + (state.lang === 'si' ? 'පන්ති පැවැත්වූ පසු ඔබේ YouTube recordings මෙහි දිස්වේ.' : 'Class recordings for ' + esc(gradeLabel(u.grade_group)) + ' will appear here after each live session.') + '</p>' +
        '</div>';
      return;
    }

    rGrid.innerHTML = recs.map(function (r) {
      var mLabel = state.lang === 'si' ? (r.month_label_si || r.month_label_en) : r.month_label_en;
      if (r.locked) {
        var lockMsg = r.payment_status === 'pending'
          ? (state.lang === 'si' ? 'ගෙවීම පරීක්ෂා වෙමින් පවතී' : 'Payment pending verification')
          : (state.lang === 'si' ? 'මෙම මාසය Paid වූ පසු විවෘත වේ' : 'Unlocks once ' + mLabel + ' is Paid');
        return (
          '<article class="rec-card">' +
            '<div class="rec-thumb">' +
              '<span class="rec-thumb-badge">' + esc(r.week_label) + '</span>' +
              '<span class="rec-thumb-access locked">' + (state.lang === 'si' ? 'අගුළු දමා ඇත' : 'Locked') + '</span>' +
              '<div class="rec-locked-overlay">' +
                '<div class="rec-lock-ico">' +
                  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>' +
                '</div>' +
                '<span>' + esc(lockMsg) + '</span>' +
              '</div>' +
            '</div>' +
            '<div class="rec-body">' +
              '<div class="rec-tags">' +
                '<span class="meta-pill ' + subjectTone(r.subject) + '">' + esc(subjectLabel(r.subject)) + '</span>' +
                '<span class="meta-pill ' + gradeTone(r.grade_group) + '">' + esc(gradeLabel(r.grade_group)) + '</span>' +
                '<span class="meta-pill">' + esc(mLabel) + '</span>' +
              '</div>' +
              '<h3 class="rec-title">' + esc(r.title) + '</h3>' +
              '<p class="rec-desc">' + esc(r.description || '') + '</p>' +
              '<div class="rec-foot">' +
                '<span class="rec-date">' + esc(r.recorded_date || '') + '</span>' +
                '<button type="button" class="btn-mini paid-btn" data-open-pay-claim="' + esc(r.month_key) + '">' +
                  (state.lang === 'si' ? 'ගෙවීම තහවුරු කරන්න' : 'Unlock via Payment') +
                '</button>' +
              '</div>' +
            '</div>' +
          '</article>'
        );
      }

      var thumbUrl = 'https://i.ytimg.com/vi/' + encodeURIComponent(r.youtube_id) + '/hqdefault.jpg';
      return (
        '<article class="rec-card">' +
          '<div class="rec-thumb">' +
            '<img src="' + thumbUrl + '" alt="' + esc(r.title) + '" loading="lazy" />' +
            '<span class="rec-thumb-badge">' + esc(r.week_label) + '</span>' +
            '<span class="rec-thumb-access ' + (r.is_free ? 'free' : 'paid') + '">' +
              (r.is_free ? (state.lang === 'si' ? 'නොමිලේ' : 'Free') : (state.lang === 'si' ? 'විවෘතයි' : 'Unlocked')) +
            '</span>' +
            '<button type="button" class="rec-play-btn" data-watch-rec="' + r.id + '" aria-label="Watch ' + esc(r.title) + '">' +
              '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><polygon points="7 4 20 12 7 20 7 4"/></svg>' +
            '</button>' +
          '</div>' +
          '<div class="rec-body">' +
            '<div class="rec-tags">' +
              '<span class="meta-pill ' + subjectTone(r.subject) + '">' + esc(subjectLabel(r.subject)) + '</span>' +
              '<span class="meta-pill ' + gradeTone(r.grade_group) + '">' + esc(gradeLabel(r.grade_group)) + '</span>' +
              '<span class="meta-pill">' + esc(mLabel) + '</span>' +
            '</div>' +
            '<h3 class="rec-title">' + esc(r.title) + '</h3>' +
            '<p class="rec-desc">' + esc(r.description || '') + '</p>' +
            '<div class="rec-foot">' +
              '<span class="rec-date">' + esc(r.recorded_date || '') + '</span>' +
              '<button type="button" class="btn-mini" data-watch-rec="' + r.id + '">' +
                (state.lang === 'si' ? 'නරඹන්න ▶' : 'Watch ▶') +
              '</button>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join('');
  }

  var pendingSlipFile = null;
  function renderPendingSlipChip() {
    var box = $('pc-slip-chip');
    if (!box) return;
    if (!pendingSlipFile) {
      box.innerHTML = '';
      return;
    }
    var kb = Math.max(1, Math.round(pendingSlipFile.size / 1024));
    box.innerHTML =
      '<span class="att-chip"><span>📎 ' + esc(pendingSlipFile.name) + ' (' + kb + ' KB)</span>' +
      '<button type="button" id="btn-rm-slip-file" aria-label="Remove slip">×</button></span>';
  }

  function openPayClaimModal(monthKey) {
    if (!state.studentData) return;
    var u = state.studentData.user;
    var m = state.studentData.payments.find(function (x) { return x.month_key === monthKey; });
    var mName = m ? monthLabel(m) : monthKey;
    $('pc-month-key').value = monthKey;
    $('pc-note').value = (m && m.amount_note) || '';
    pendingSlipFile = null;
    if ($('pc-slip-file')) $('pc-slip-file').value = '';
    renderPendingSlipChip();
    $('pay-claim-title').textContent = (state.lang === 'si' ? 'ගෙවීම තහවුරු කරන්න — ' : 'Confirm Payment — ') + mName;

    var waMsg = 'Hi! Monthly payment slip (Rs. 2,500/- ICT + AI Pack):\n' +
      'Student: ' + u.full_name + ' (' + u.student_code + ')\n' +
      'Class: ' + gradeLabel(u.grade_group) + '\n' +
      'Month: ' + mName;
    $('pc-wa-link').href = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(waMsg);
    $('pay-claim-modal').classList.remove('hidden');
  }

  function openCertificateModal(u) {
    if (!u || !u.certificate_code) return;
    $('cert-stu-name').textContent = u.full_name;
    $('cert-grade-text').textContent = gradeLabel(u.grade_group);
    $('cert-term-name').textContent = u.certificate_term || 'Term 01 — Prompt Pro Foundations';
    $('cert-verify-code').textContent = u.certificate_code;
    $('cert-issue-date').textContent = 'Issued: ' + (u.certificate_issued_at ? u.certificate_issued_at.slice(0, 10) : new Date().toISOString().slice(0, 10));
    $('certificate-modal').classList.remove('hidden');
  }

  function openAdminCertModal(stu) {
    if (!stu) return;
    $('ac-student-id').value = String(stu.id);
    $('ac-student-summary').innerHTML =
      'Student: <strong>' + esc(stu.full_name) + '</strong> (' + esc(stu.student_code) + ' · ' + esc(gradeLabel(stu.grade_group)) + ')';
    $('ac-term').value = stu.certificate_term || 'Term 01 — Prompt Pro Foundations';
    var info = $('ac-existing-info');
    var revBtn = $('btn-revoke-cert');
    if (stu.certificate_code) {
      info.classList.remove('hidden');
      info.innerHTML = 'Currently issued: <strong>' + esc(stu.certificate_code) + '</strong> (' + esc((stu.certificate_issued_at || '').slice(0, 10)) + ')';
      revBtn.classList.remove('hidden');
    } else {
      info.classList.add('hidden');
      revBtn.classList.add('hidden');
    }
    $('admin-cert-modal').classList.remove('hidden');
  }

  /* ==================== ADMIN DASHBOARD ==================== */
  async function loadAdminDashboard() {
    var data = await api('/api/admin/overview?month=' + encodeURIComponent(state.adminMonth));
    state.adminData = data;
    state.months = data.months || [];
    state.adminMonth = data.selected_month;
    state.user = data.admin;
    switchView('admin');
    populateMonthSelects();
    renderAdminDashboard();
  }

  function populateMonthSelects() {
    var months = state.months;
    $('admin-month-select').innerHTML = months.map(function (m) {
      return '<option value="' + esc(m.month_key) + '"' + (m.month_key === state.adminMonth ? ' selected' : '') + '>' +
        esc(monthLabel(m)) + '</option>';
    }).join('');

    var recMonth = $('rec-month');
    var curRecMonth = recMonth.value || state.adminMonth;
    recMonth.innerHTML = months.map(function (m) {
      return '<option value="' + esc(m.month_key) + '"' + (m.month_key === curRecMonth ? ' selected' : '') + '>' +
        esc(monthLabel(m)) + '</option>';
    }).join('');

    var filterMonth = $('admin-rec-month-filter');
    var curF = filterMonth.value || 'all';
    filterMonth.innerHTML = '<option value="all">All Months</option>' + months.map(function (m) {
      return '<option value="' + esc(m.month_key) + '"' + (m.month_key === curF ? ' selected' : '') + '>' +
        esc(monthLabel(m)) + '</option>';
    }).join('');
  }

  function switchAdminTab(tab) {
    state.adminTab = tab;
    document.querySelectorAll('[data-admin-tab]').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-admin-tab') === tab);
    });
    ['students', 'payments', 'recordings', 'activities', 'settings'].forEach(function (t) {
      var panel = $('admin-tab-' + t);
      if (panel) panel.classList.toggle('hidden', t !== tab);
    });
  }

  function renderAdminDashboard() {
    var d = state.adminData;
    if (!d) return;
    var c = d.counts;
    var activeMonthObj = d.months.find(function (m) { return m.month_key === state.adminMonth; }) || d.months[0];
    var mLabel = monthLabel(activeMonthObj);

    $('admin-email-pill').textContent = d.admin.email;
    $('nav-count-students').textContent = c.total_students;
    $('nav-count-recs').textContent = c.total_recordings;

    var subBadge = $('nav-count-subs');
    if (subBadge) {
      var pSubs = c.pending_submissions || 0;
      if (pSubs > 0) {
        subBadge.textContent = pSubs;
        subBadge.className = 'nav-count warn';
      } else if ((c.total_submissions || 0) > 0) {
        subBadge.textContent = c.total_submissions;
        subBadge.className = 'nav-count';
      } else {
        subBadge.classList.add('hidden');
      }
    }

    var pendBadge = $('nav-count-pending');
    if (c.pending_month > 0) {
      pendBadge.textContent = c.pending_month;
      pendBadge.className = 'nav-count warn';
      $('pending-banner').classList.remove('hidden');
      $('pending-banner-text').innerHTML =
        '<strong>' + c.pending_month + '</strong> ' +
        (state.lang === 'si' ? 'දෙනෙකුගේ ගෙවීම් පරීක්ෂා කිරීමට ඇත (' + esc(mLabel) + ').' : (c.pending_month === 1 ? 'student is' : 'students are') + ' waiting for payment verification (' + esc(mLabel) + ').');
    } else {
      pendBadge.classList.add('hidden');
      $('pending-banner').classList.add('hidden');
    }

    $('kpi-total-students').textContent = c.total_students;
    $('kpi-grade-split').textContent = 'G6–7: ' + c.grade_6_7 + ' · G8–9: ' + c.grade_8_9;
    $('kpi-paid-count').textContent = c.paid_month;
    $('kpi-paid-month-label').textContent = mLabel;
    $('kpi-unpaid-count').textContent = c.pending_month + c.unpaid_month;
    $('kpi-pending-sub').textContent = (state.lang === 'si' ? 'Pending: ' : 'Pending: ') + c.pending_month;
    $('kpi-recs-count').textContent = c.total_recordings;
    $('pay-tab-heading').textContent = (state.lang === 'si' ? 'ගෙවීම් — ' : 'Payments — ') + mLabel;

    renderAdminStudentsTable();
    renderAdminPaymentsTable();
    renderAdminRecordingsGrid();
    renderAdminSubmissionsList();
    renderAdminLiveLinks();
    renderAdminSheetSync();
  }

  function renderAdminSheetSync() {
    var d = state.adminData;
    var s = (d && d.sheet_sync) || {};
    if ($('gs-sheet-url')) $('gs-sheet-url').value = s.sheet_url || '';
    if ($('gs-webhook-url')) $('gs-webhook-url').value = s.webhook_url || '';
    if ($('gs-sync-secret')) $('gs-sync-secret').value = s.sync_secret || '';
    if ($('gs-last-sync-note')) {
      $('gs-last-sync-note').textContent = s.last_sync_note
        ? ('Last sync: ' + s.last_sync_note + (s.last_sync_at ? ' (' + s.last_sync_at.replace('T', ' ').slice(0, 16) + ' UTC)' : ''))
        : 'Not synced yet';
    }
    var hasUrl = !!(s.sheet_url && /^https?:\/\//i.test(s.sheet_url));
    ['btn-open-gsheet-top', 'btn-open-gsheet-settings'].forEach(function (id) {
      var el = $(id);
      if (!el) return;
      if (hasUrl) {
        el.href = s.sheet_url;
        el.classList.remove('hidden');
      } else {
        el.classList.add('hidden');
      }
    });
  }

  function renderAdminLiveLinks() {
    var d = state.adminData;
    if (!d || !d.live_links) return;
    var map = {};
    d.live_links.forEach(function (l) { map[l.grade_group] = l; });
    var keys = [
      ['grade-6', '6'], ['grade-7', '7'], ['grade-8', '8'], ['grade-9', '9'], ['grade-10', '10'], ['grade-11', '11'],
      ['grade-6-7', '67'], ['grade-8-9', '89'], ['grade-10-11', '1011']
    ];
    keys.forEach(function (pair) {
      var l = map[pair[0]] || {};
      var suf = pair[1];
      if ($('ll-url-' + suf)) $('ll-url-' + suf).value = l.meeting_url || '';
      if ($('ll-label-' + suf)) $('ll-label-' + suf).value = l.session_label || '';
      if ($('ll-note-' + suf)) $('ll-note-' + suf).value = l.schedule_note || '';
      if ($('ll-upd-' + suf)) $('ll-upd-' + suf).textContent = l.meeting_url ? 'Active ✓' : 'Not set yet';
    });
  }

  function renderAdminSubmissionsList() {
    var d = state.adminData;
    var container = $('admin-submissions-list');
    if (!d || !container) return;
    var q = ($('sub-search').value || '').trim().toLowerCase();
    var gf = $('sub-grade-filter').value || 'all';
    var sf = $('sub-status-filter').value || 'all';

    var list = (d.submissions || []).filter(function (s) {
      if (gf !== 'all' && s.grade_group !== gf) return false;
      if (sf !== 'all' && s.status !== sf) return false;
      if (!q) return true;
      var hay = (s.student_name + ' ' + s.student_code + ' ' + s.activity_number + ' ' + s.title).toLowerCase();
      return hay.indexOf(q) !== -1;
    });

    if (list.length === 0) {
      container.innerHTML =
        '<div class="empty-box">' +
          '<strong>No activity uploads yet</strong>' +
          '<p>When students upload their completed activities with attachments from their dashboard, they will appear here for review.</p>' +
        '</div>';
      return;
    }

    container.innerHTML = list.map(function (s) {
      var mLabel = state.lang === 'si' ? (s.month_label_si || s.month_label_en) : s.month_label_en;
      var attsHtml = (s.attachments || []).map(function (a) {
        return '<a class="att-chip" href="' + esc(a.url) + '" target="_blank" rel="noopener noreferrer">📎 <span>' + esc(a.name) + '</span></a>';
      }).join('');

      return (
        '<article class="sub-card">' +
          '<div class="sub-card-top">' +
            '<div>' +
              '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">' +
                '<span class="sub-act-badge">' + esc(s.activity_number) + '</span>' +
                '<span class="meta-pill ' + gradeTone(s.grade_group) + '">' + esc(gradeLabel(s.grade_group)) + '</span>' +
                '<span class="meta-pill">' + esc(mLabel) + '</span>' +
                '<span class="meta-pill ' + (s.status === 'reviewed' ? 'paid' : 'pending') + '">' + (s.status === 'reviewed' ? '✓ Reviewed' : 'Needs Review') + '</span>' +
              '</div>' +
              '<h3 class="sub-title">' + esc(s.title) + '</h3>' +
              '<div class="sub-meta"><strong>' + esc(s.student_name) + '</strong> (' + esc(s.student_code) + ') · ' + esc((s.created_at || '').slice(0, 10)) + '</div>' +
            '</div>' +
            '<button type="button" class="btn-mini danger-btn" data-admin-del-sub="' + s.id + '">Delete</button>' +
          '</div>' +
          (s.notes ? '<p class="sub-notes">' + esc(s.notes) + '</p>' : '') +
          '<div class="att-chips">' + attsHtml + '</div>' +
          '<div class="sub-admin-review">' +
            '<input type="text" id="sub-fb-' + s.id + '" value="' + esc(s.teacher_feedback || '') + '" placeholder="Write encouraging feedback for student..." />' +
            '<button type="button" class="btn-mini paid-btn" data-review-sub="' + s.id + '">✓ Save &amp; Mark Reviewed</button>' +
          '</div>' +
        '</article>'
      );
    }).join('');
  }

  function renderAdminStudentsTable() {
    var d = state.adminData;
    if (!d) return;
    var q = ($('stu-search').value || '').trim().toLowerCase();
    var gf = $('stu-grade-filter').value || 'all';

    var list = d.students.filter(function (s) {
      if (gf !== 'all' && s.grade_group !== gf) return false;
      if (!q) return true;
      var hay = (s.full_name + ' ' + s.parent_name + ' ' + s.student_code + ' ' + s.email + ' ' + s.phone).toLowerCase();
      return hay.indexOf(q) !== -1;
    });

    var tbody = $('admin-students-tbody');
    var empty = $('admin-students-empty');
    if (list.length === 0) {
      tbody.innerHTML = '';
      empty.classList.remove('hidden');
      return;
    }
    empty.classList.add('hidden');

    tbody.innerHTML = list.map(function (s) {
      var pObj = (s.payments && s.payments[state.adminMonth]) || { status: 'unpaid', amount_note: '' };
      var pStatus = pObj.status || 'unpaid';
      var waNum = formatWaPhone(s.phone);
      var nextStatus = pStatus === 'paid' ? 'unpaid' : 'paid';

      return (
        '<tr>' +
          '<td>' +
            '<div class="student-cell">' +
              '<span class="stu-avatar ' + gradeTone(s.grade_group) + '">' + esc(initials(s.full_name)) + '</span>' +
              '<div>' +
                '<div class="cell-primary">' + esc(s.full_name) + '</div>' +
                '<div class="cell-sub">' + esc(s.student_code) + ' · ' + esc(s.email) + '</div>' +
              '</div>' +
            '</div>' +
          '</td>' +
          '<td>' +
            '<div class="cell-primary">' + esc(s.parent_name || '—') + '</div>' +
            '<div class="cell-sub">' +
              (waNum
                ? '<a class="phone-link" href="https://wa.me/' + esc(waNum) + '" target="_blank" rel="noopener noreferrer">' + esc(s.phone) + '</a>'
                : esc(s.phone || '—')) +
              (s.district ? ' · ' + esc(s.district) : '') +
            '</div>' +
            (s.address ? '<div class="cell-sub" style="max-width:210px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="' + esc(s.address) + '">📍 ' + esc(s.address) + '</div>' : '') +
          '</td>' +
          '<td>' +
            '<select class="select-inline ' + esc(s.grade_group) + '" data-assign-grade="' + s.id + '" aria-label="Assign class for ' + esc(s.full_name) + '">' +
              '<option value="grade-6"' + (s.grade_group === 'grade-6' ? ' selected' : '') + '>Grade 6</option>' +
              '<option value="grade-7"' + (s.grade_group === 'grade-7' ? ' selected' : '') + '>Grade 7</option>' +
              '<option value="grade-8"' + (s.grade_group === 'grade-8' ? ' selected' : '') + '>Grade 8</option>' +
              '<option value="grade-9"' + (s.grade_group === 'grade-9' ? ' selected' : '') + '>Grade 9</option>' +
              '<option value="grade-10"' + (s.grade_group === 'grade-10' ? ' selected' : '') + '>Grade 10 (O/L)</option>' +
              '<option value="grade-11"' + (s.grade_group === 'grade-11' ? ' selected' : '') + '>Grade 11 (O/L)</option>' +
              '<option value="unassigned"' + (s.grade_group === 'unassigned' ? ' selected' : '') + '>Unassigned</option>' +
            '</select>' +
          '</td>' +
          '<td>' +
            '<button type="button" class="btn-mini ' + (pStatus === 'paid' ? 'paid-btn' : 'unpaid-btn') + '" ' +
              'data-quick-pay="' + s.id + '" data-next-status="' + nextStatus + '" title="Click to toggle Paid / Unpaid">' +
              (pStatus === 'paid' ? '✓ Paid' : pStatus === 'pending' ? '⏳ Pending · Approve' : 'Unpaid · Mark Paid') +
            '</button>' +
          '</td>' +
          '<td>' +
            '<div class="row-actions">' +
              '<button type="button" class="btn-mini ' + (s.certificate_code ? 'paid-btn' : '') + '" data-cert-student="' + s.id + '" title="Issue or view Term Certificate">' + (s.certificate_code ? '✓ Cert' : 'Cert') + '</button>' +
              '<button type="button" class="btn-mini" data-edit-student="' + s.id + '">Edit</button>' +
              '<button type="button" class="btn-mini danger-btn" data-delete-student="' + s.id + '">Delete</button>' +
            '</div>' +
          '</td>' +
        '</tr>'
      );
    }).join('');
  }

  function renderAdminPaymentsTable() {
    var d = state.adminData;
    if (!d) return;
    var q = ($('pay-search').value || '').trim().toLowerCase();
    var sf = $('pay-status-filter').value || 'all';
    var activeMonthObj = d.months.find(function (m) { return m.month_key === state.adminMonth; }) || d.months[0];
    var mLabel = monthLabel(activeMonthObj);

    var list = d.students.filter(function (s) {
      var pObj = (s.payments && s.payments[state.adminMonth]) || { status: 'unpaid' };
      var st = pObj.status || 'unpaid';
      if (sf !== 'all' && st !== sf) return false;
      if (!q) return true;
      var hay = (s.full_name + ' ' + s.parent_name + ' ' + s.student_code + ' ' + s.phone).toLowerCase();
      return hay.indexOf(q) !== -1;
    });

    var tbody = $('admin-payments-tbody');
    var empty = $('admin-payments-empty');
    if (list.length === 0) {
      tbody.innerHTML = '';
      empty.classList.remove('hidden');
      return;
    }
    empty.classList.add('hidden');

    tbody.innerHTML = list.map(function (s) {
      var pObj = (s.payments && s.payments[state.adminMonth]) || { status: 'unpaid', amount_note: '', paid_at: '', delivery_status: 'not_sent' };
      var st = pObj.status || 'unpaid';
      var delSt = pObj.delivery_status || (st === 'paid' ? 'preparing' : 'not_sent');
      var cleanPhone = formatWaPhone(s.phone);
      var waMsg = st === 'paid'
        ? 'Hi! Monthly payment (Rs. 2,500/- ICT + AI) for ' + s.full_name + ' (' + mLabel + ') is verified. Your ICT & AI recordings and Activity Books are now unlocked on aiforkids.lk, and we will deliver your printed books free of charge!'
        : 'Hi! Friendly reminder from ICT & AI with Deshan & Theekshana: ' + mLabel + ' all-in-one fee (Rs. 2,500/- for both ICT + AI) for ' + s.full_name + ' (' + s.student_code + ') is pending. Once paid, your ICT & AI recordings and PDFs unlock and we deliver the printed books free of charge.';

      return (
        '<tr>' +
          '<td>' +
            '<div class="cell-primary">' + esc(s.full_name) + '</div>' +
            '<div class="cell-sub">' + esc(s.student_code) + (pObj.paid_at ? ' · Paid ' + esc(pObj.paid_at.slice(0, 10)) : '') + '</div>' +
          '</td>' +
          '<td><span class="meta-pill ' + gradeTone(s.grade_group) + '">' + esc(gradeLabel(s.grade_group)) + '</span></td>' +
          '<td>' +
            '<div class="pay-seg" role="group" aria-label="Payment status for ' + esc(s.full_name) + '">' +
              '<button type="button" class="pay-seg-btn paid' + (st === 'paid' ? ' active' : '') + '" data-set-pay="' + s.id + '" data-pay-status="paid">Paid</button>' +
              '<button type="button" class="pay-seg-btn pending' + (st === 'pending' ? ' active' : '') + '" data-set-pay="' + s.id + '" data-pay-status="pending">Pending</button>' +
              '<button type="button" class="pay-seg-btn unpaid' + (st === 'unpaid' ? ' active' : '') + '" data-set-pay="' + s.id + '" data-pay-status="unpaid">Unpaid</button>' +
            '</div>' +
          '</td>' +
          '<td>' +
            '<select class="select-delivery ' + esc(delSt) + '" data-delivery-student="' + s.id + '" data-delivery-paystatus="' + esc(st) + '"' + (st !== 'paid' ? ' disabled title="Mark Paid first to enable free delivery"' : '') + '>' +
              '<option value="not_sent"' + (delSt === 'not_sent' ? ' selected' : '') + '>Not Sent</option>' +
              '<option value="preparing"' + (delSt === 'preparing' ? ' selected' : '') + '>Preparing</option>' +
              '<option value="dispatched"' + (delSt === 'dispatched' ? ' selected' : '') + '>Dispatched</option>' +
              '<option value="delivered"' + (delSt === 'delivered' ? ' selected' : '') + '>Delivered ✓</option>' +
            '</select>' +
          '</td>' +
          '<td>' +
            '<input type="text" class="note-input" id="pay-note-' + s.id + '" data-note-student="' + s.id + '" data-note-status="' + esc(st) + '" value="' + esc(pObj.amount_note || '') + '" placeholder="Slip / bank ref" />' +
            (pObj.has_slip && pObj.slip_url
              ? '<div><a class="slip-link-pill" href="' + esc(pObj.slip_url) + '" target="_blank" rel="noopener noreferrer">📎 View Bank Slip</a></div>'
              : '') +
          '</td>' +
          '<td>' +
            (cleanPhone
              ? '<a class="btn-mini wa-btn" href="https://wa.me/' + esc(cleanPhone) + '?text=' + encodeURIComponent(waMsg) + '" target="_blank" rel="noopener noreferrer">WhatsApp</a>'
              : '—') +
          '</td>' +
        '</tr>'
      );
    }).join('');

    var booksBar = $('admin-books-bar');
    if (booksBar && d.books) {
      var monthBooks = d.books.filter(function (b) { return b.month_key === state.adminMonth; });
      if (monthBooks.length > 0) {
        booksBar.innerHTML =
          '<span><strong>ICT &amp; AI Activity Books (' + esc(mLabel) + '):</strong> Included FREE in Rs. 2,500/- fee + delivered home free.</span>' +
          '<div class="admin-books-links">' +
          monthBooks.map(function (b) {
            var sTag = subjectLabel(b.subject);
            var bLbl = b.short_label || (sTag + ' · ' + gradeLabel(b.grade_group));
            if (!b.available || !b.download_url) {
              return '<span class="meta-pill ' + subjectTone(b.subject) + '">' + esc(bLbl) + ' (Upload PDF)</span>';
            }
            return useStaticMode
              ? '<span class="meta-pill ' + gradeTone(b.grade_group) + '">' + esc(bLbl) + ' · ' + b.pages + 'p PDF</span>'
              : '<a class="btn-mini" href="' + esc(b.download_url) + '">↓ ' + esc(bLbl) + ' (' + b.size_mb + ' MB)</a>';
          }).join('') +
          '</div>';
      } else {
        booksBar.innerHTML = '<span>No PDF uploaded yet for ' + esc(mLabel) + '.</span>';
      }
    }
  }

  function renderAdminRecordingsGrid() {
    var d = state.adminData;
    if (!d) return;
    var sf = ($('admin-rec-subject-filter') && $('admin-rec-subject-filter').value) || 'all';
    var gf = $('admin-rec-grade-filter').value || 'all-filter';
    var mf = $('admin-rec-month-filter').value || 'all';

    var list = d.recordings.filter(function (r) {
      var rSubj = String(r.subject || 'ai').toLowerCase();
      if (sf !== 'all' && rSubj !== sf) return false;
      if (gf !== 'all-filter' && r.grade_group !== gf) return false;
      if (mf !== 'all' && r.month_key !== mf) return false;
      return true;
    });

    var grid = $('admin-recordings-grid');
    if (list.length === 0) {
      grid.innerHTML =
        '<div class="empty-box" style="grid-column:1/-1;">' +
          '<strong>' + (state.lang === 'si' ? 'තවම recordings එකතු කර නැත' : 'No recordings yet') + '</strong>' +
          '<p>' + (state.lang === 'si' ? '"+ Recording එකක්" ක්ලික් කර YouTube වීඩියෝවක් embed කරන්න.' : 'Click "+ Add Recording" above to embed your first YouTube class video.') + '</p>' +
        '</div>';
      return;
    }

    grid.innerHTML = list.map(function (r) {
      var mLabel = state.lang === 'si' ? (r.month_label_si || r.month_label_en) : r.month_label_en;
      var thumbUrl = 'https://i.ytimg.com/vi/' + encodeURIComponent(r.youtube_id) + '/hqdefault.jpg';
      return (
        '<article class="rec-card">' +
          '<div class="rec-thumb">' +
            '<img src="' + thumbUrl + '" alt="' + esc(r.title) + '" loading="lazy" />' +
            '<span class="rec-thumb-badge">' + esc(r.week_label) + '</span>' +
            '<span class="rec-thumb-access ' + (r.is_free ? 'free' : 'paid') + '">' +
              (r.is_free ? 'Free' : 'Paid Month') +
            '</span>' +
            '<button type="button" class="rec-play-btn" data-admin-watch="' + r.id + '" aria-label="Preview ' + esc(r.title) + '">' +
              '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><polygon points="7 4 20 12 7 20 7 4"/></svg>' +
            '</button>' +
          '</div>' +
          '<div class="rec-body">' +
            '<div class="rec-tags">' +
              '<span class="meta-pill ' + subjectTone(r.subject) + '">' + esc(subjectLabel(r.subject)) + '</span>' +
              '<span class="meta-pill ' + gradeTone(r.grade_group) + '">' + esc(gradeLabel(r.grade_group)) + '</span>' +
              '<span class="meta-pill">' + esc(mLabel) + '</span>' +
            '</div>' +
            '<h3 class="rec-title">' + esc(r.title) + '</h3>' +
            '<p class="rec-desc">' + esc(r.description || '') + '</p>' +
            '<div class="rec-foot">' +
              '<span class="rec-date">' + esc(r.recorded_date || '') + '</span>' +
              '<div class="row-actions">' +
                '<button type="button" class="btn-mini" data-edit-rec="' + r.id + '">Edit</button>' +
                '<button type="button" class="btn-mini danger-btn" data-delete-rec="' + r.id + '">Delete</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join('');
  }

  /* ==================== EVENTS ==================== */
  function bindEvents() {
    new MutationObserver(function () {
      applyPortalLanguage(document.documentElement.lang);
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

    document.querySelectorAll('[data-auth-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = btn.getAttribute('data-auth-tab');
        document.querySelectorAll('[data-auth-tab]').forEach(function (b) {
          var act = b.getAttribute('data-auth-tab') === target;
          b.classList.toggle('active', act);
          b.setAttribute('aria-selected', String(act));
        });
        $('login-form').classList.toggle('hidden', target !== 'login');
        $('register-form').classList.toggle('hidden', target !== 'register');
        showAuthAlert('');
      });
    });

    document.querySelectorAll('[data-toggle-pw]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var inp = $(btn.getAttribute('data-toggle-pw'));
        if (inp) inp.type = inp.type === 'password' ? 'text' : 'password';
      });
    });

    $('login-form').addEventListener('submit', async function (e) {
      e.preventDefault();
      showAuthAlert('');
      try {
        var res = await api('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({
            email: $('login-email').value.trim(),
            password: $('login-password').value,
          }),
        });
        state.user = res.user;
        if (res.user.role === 'admin') {
          await loadAdminDashboard();
        } else {
          await loadStudentDashboard();
        }
        showToast('Signed in as ' + res.user.full_name);
      } catch (err) {
        showAuthAlert(err.message);
      }
    });

    $('register-form').addEventListener('submit', async function (e) {
      e.preventDefault();
      showAuthAlert('');
      try {
        var res = await api('/api/auth/register', {
          method: 'POST',
          body: JSON.stringify({
            full_name: $('reg-name').value.trim(),
            parent_name: $('reg-parent').value.trim(),
            phone: $('reg-phone').value.trim(),
            district: $('reg-district') ? $('reg-district').value : '',
            address: $('reg-address') ? $('reg-address').value.trim() : '',
            grade_group: $('reg-grade').value,
            email: $('reg-email').value.trim(),
            password: $('reg-password').value,
          }),
        });
        state.user = res.user;
        $('register-form').reset();
        await loadStudentDashboard();
        showToast('Account created! ID: ' + res.user.student_code);
      } catch (err) {
        showAuthAlert(err.message);
      }
    });

    $('btn-logout').addEventListener('click', async function () {
      await api('/api/auth/logout', { method: 'POST' });
      state.user = null;
      state.studentData = null;
      state.adminData = null;
      $('login-form').reset();
      switchView('auth');
      showToast('Signed out');
    });

    document.querySelectorAll('[data-close-modal]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        closeModal(btn.getAttribute('data-close-modal'));
      });
    });
    document.querySelectorAll('.portal-modal-backdrop').forEach(function (bg) {
      bg.addEventListener('click', function (e) {
        if (e.target === bg) closeModal(bg.id);
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        ['video-modal', 'recording-modal', 'student-modal', 'pay-claim-modal', 'pw-modal', 'submission-modal', 'certificate-modal', 'admin-cert-modal'].forEach(closeModal);
      }
    });

    // Anti-right-click / anti-copy protection on protected video modal
    ['protected-player-shell', 'video-modal'].forEach(function (id) {
      var el = $(id);
      if (!el) return;
      el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      el.addEventListener('dragstart', function (e) { e.preventDefault(); });
    });

    // Custom YouTube Player Controls
    function toggleYtPlay() {
      if (!ytPlayer || typeof ytPlayer.getPlayerState !== 'function') return;
      var st = ytPlayer.getPlayerState();
      if (st === window.YT.PlayerState.PLAYING) {
        ytPlayer.pauseVideo();
      } else {
        ytPlayer.playVideo();
      }
    }

    $('yt-shield').addEventListener('click', toggleYtPlay);
    $('yt-big-play').addEventListener('click', toggleYtPlay);
    $('cp-play').addEventListener('click', toggleYtPlay);

    $('cp-back10').addEventListener('click', function () {
      if (!ytPlayer || typeof ytPlayer.getCurrentTime !== 'function') return;
      ytPlayer.seekTo(Math.max(0, ytPlayer.getCurrentTime() - 10), true);
    });

    $('cp-fwd10').addEventListener('click', function () {
      if (!ytPlayer || typeof ytPlayer.getCurrentTime !== 'function') return;
      var dur = ytPlayer.getDuration() || 0;
      ytPlayer.seekTo(Math.min(dur, ytPlayer.getCurrentTime() + 10), true);
    });

    $('cp-seek').addEventListener('input', function () {
      if (!ytPlayer || typeof ytPlayer.getDuration !== 'function') return;
      var dur = ytPlayer.getDuration() || 0;
      if (dur > 0) ytPlayer.seekTo((Number(this.value) / 100) * dur, true);
    });

    $('cp-speed').addEventListener('click', function () {
      if (!ytPlayer || typeof ytPlayer.setPlaybackRate !== 'function') return;
      ytSpeedIdx = (ytSpeedIdx + 1) % ytSpeeds.length;
      var rate = ytSpeeds[ytSpeedIdx];
      ytPlayer.setPlaybackRate(rate);
      this.textContent = rate + 'x';
    });

    $('cp-mute').addEventListener('click', function () {
      if (!ytPlayer || typeof ytPlayer.isMuted !== 'function') return;
      if (ytPlayer.isMuted()) {
        ytPlayer.unMute();
        this.textContent = '🔊';
      } else {
        ytPlayer.mute();
        this.textContent = '🔇';
      }
    });

    $('cp-fs').addEventListener('click', function () {
      var shell = $('protected-player-shell');
      if (!shell) return;
      if (!document.fullscreenElement) {
        if (shell.requestFullscreen) shell.requestFullscreen();
        else if (shell.webkitRequestFullscreen) shell.webkitRequestFullscreen();
      } else {
        if (document.exitFullscreen) document.exitFullscreen();
      }
    });

    // Student Activity Upload Modal & Multi-File Picker
    var pendingUploadFiles = [];
    function renderSelectedFileChips() {
      var box = $('sub-file-chips');
      if (!box) return;
      box.innerHTML = pendingUploadFiles.map(function (f, idx) {
        var kb = Math.max(1, Math.round(f.size / 1024));
        return '<span class="att-chip"><span>' + esc(f.name) + ' (' + kb + ' KB)</span><button type="button" data-rm-file="' + idx + '" aria-label="Remove">×</button></span>';
      }).join('');
    }

    $('btn-open-upload-activity').addEventListener('click', function () {
      $('student-submission-form').reset();
      pendingUploadFiles = [];
      renderSelectedFileChips();
      var mSel = $('sub-month');
      var months = (state.studentData && state.studentData.payments) || state.months || [];
      mSel.innerHTML = months.map(function (m) {
        return '<option value="' + esc(m.month_key) + '">' + esc(monthLabel(m)) + '</option>';
      }).join('');
      $('submission-modal').classList.remove('hidden');
      $('sub-act-no').focus();
    });

    $('sub-files').addEventListener('change', function () {
      var chosen = Array.from(this.files || []);
      chosen.forEach(function (file) {
        if (pendingUploadFiles.length >= 5) return;
        if (file.size > 8 * 1024 * 1024) {
          showToast(file.name + ' is over 8 MB', true);
          return;
        }
        pendingUploadFiles.push(file);
      });
      this.value = '';
      renderSelectedFileChips();
    });

    $('sub-file-chips').addEventListener('click', function (e) {
      var rm = e.target.closest('[data-rm-file]');
      if (!rm) return;
      pendingUploadFiles.splice(Number(rm.getAttribute('data-rm-file')), 1);
      renderSelectedFileChips();
    });

    function fileToBase64(file) {
      return new Promise(function (resolve, reject) {
        var reader = new FileReader();
        reader.onload = function () { resolve({ name: file.name, type: file.type, data_base64: reader.result }); };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    }

    $('student-submission-form').addEventListener('submit', async function (e) {
      e.preventDefault();
      if (pendingUploadFiles.length === 0) {
        showToast('Please attach at least one photo or file.', true);
        return;
      }
      var btn = $('btn-submit-activity');
      btn.disabled = true;
      btn.textContent = 'Uploading...';
      try {
        var encoded = await Promise.all(pendingUploadFiles.map(fileToBase64));
        await api('/api/student/submissions', {
          method: 'POST',
          body: JSON.stringify({
            month_key: $('sub-month').value,
            activity_number: $('sub-act-no').value.trim(),
            title: $('sub-title').value.trim(),
            notes: $('sub-notes').value.trim(),
            files: encoded,
          }),
        });
        closeModal('submission-modal');
        await loadStudentDashboard();
        showToast('Activity uploaded successfully!');
      } catch (err) {
        showToast(err.message, true);
      } finally {
        btn.disabled = false;
        btn.textContent = 'Upload Activity';
      }
    });

    // Student dashboard
    $('student-view').addEventListener('click', function (e) {
      var subjBtn = e.target.closest('[data-stu-subject]');
      if (subjBtn) {
        state.studentSubjectFilter = subjBtn.getAttribute('data-stu-subject');
        renderStudentDashboard();
        return;
      }
      var filterBtn = e.target.closest('[data-stu-month]');
      if (filterBtn) {
        state.studentMonthFilter = filterBtn.getAttribute('data-stu-month');
        renderStudentDashboard();
        return;
      }
      var watchBtn = e.target.closest('[data-watch-rec]');
      if (watchBtn && state.studentData) {
        var rid = Number(watchBtn.getAttribute('data-watch-rec'));
        var rec = state.studentData.recordings.find(function (x) { return x.id === rid; });
        if (rec && !rec.locked) openVideoModal(rec);
        return;
      }
      var claimBtn = e.target.closest('[data-open-pay-claim]');
      if (claimBtn) {
        openPayClaimModal(claimBtn.getAttribute('data-open-pay-claim'));
        return;
      }
      var certBtn = e.target.closest('[data-open-cert]');
      if (certBtn && state.studentData) {
        openCertificateModal(state.studentData.user);
        return;
      }
      var staticDl = e.target.closest('[data-static-book-dl]');
      if (staticDl) {
        showToast('Protected 41-page PDF downloads work on the live portal server (python3 server.py 8092).');
        return;
      }
      var delSub = e.target.closest('[data-del-sub]');
      if (delSub) {
        var sid = Number(delSub.getAttribute('data-del-sub'));
        if (!confirm('Remove this uploaded activity?')) return;
        api('/api/submissions/' + sid, { method: 'DELETE' }).then(function () {
          loadStudentDashboard();
          showToast('Activity upload removed');
        }).catch(function (err) {
          showToast(err.message, true);
        });
      }
    });

    $('btn-stu-pw').addEventListener('click', function () {
      $('stu-pw-form').reset();
      $('pw-modal').classList.remove('hidden');
    });

    $('stu-pw-form').addEventListener('submit', async function (e) {
      e.preventDefault();
      try {
        await api('/api/auth/change-password', {
          method: 'POST',
          body: JSON.stringify({
            current_password: $('spw-cur').value,
            new_password: $('spw-new').value,
          }),
        });
        closeModal('pw-modal');
        showToast('Password updated');
      } catch (err) {
        showToast(err.message, true);
      }
    });

    if ($('btn-print-cert')) {
      $('btn-print-cert').addEventListener('click', function () {
        window.print();
      });
    }

    if ($('pc-slip-file')) {
      $('pc-slip-file').addEventListener('change', function () {
        var f = (this.files && this.files[0]) || null;
        if (!f) return;
        if (f.size > 6 * 1024 * 1024) {
          showToast('Bank slip file must be under 6 MB', true);
          this.value = '';
          return;
        }
        pendingSlipFile = f;
        this.value = '';
        renderPendingSlipChip();
      });
    }

    if ($('pc-slip-chip')) {
      $('pc-slip-chip').addEventListener('click', function (e) {
        if (e.target.closest('#btn-rm-slip-file')) {
          pendingSlipFile = null;
          renderPendingSlipChip();
        }
      });
    }

    $('pay-claim-form').addEventListener('submit', async function (e) {
      e.preventDefault();
      var btn = $('btn-submit-pay-claim');
      if (btn) {
        btn.disabled = true;
        btn.textContent = 'Submitting...';
      }
      try {
        var payload = {
          month_key: $('pc-month-key').value,
          amount_note: $('pc-note').value.trim(),
        };
        if (pendingSlipFile) {
          payload.slip_file = await fileToBase64(pendingSlipFile);
        }
        await api('/api/student/payment-claim', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        pendingSlipFile = null;
        closeModal('pay-claim-modal');
        await loadStudentDashboard();
        showToast(payload.slip_file ? 'Bank slip uploaded! Teachers will verify shortly.' : 'Marked Pending — you can also share your slip on WhatsApp');
      } catch (err) {
        showToast(err.message, true);
      } finally {
        if (btn) {
          btn.disabled = false;
          btn.textContent = 'Submit Slip & Notify';
        }
      }
    });

    // Admin sidebar & navigation
    $('admin-month-select').addEventListener('change', function () {
      state.adminMonth = this.value;
      loadAdminDashboard();
    });

    document.querySelectorAll('[data-admin-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchAdminTab(btn.getAttribute('data-admin-tab'));
      });
    });

    $('btn-review-pending').addEventListener('click', function () {
      $('pay-status-filter').value = 'pending';
      switchAdminTab('payments');
      renderAdminPaymentsTable();
    });

    $('btn-open-add-student').addEventListener('click', function () { openStudentModal(null); });
    $('btn-add-student-inline').addEventListener('click', function () { openStudentModal(null); });
    $('btn-open-add-video').addEventListener('click', function () { openRecordingModal(null); });
    $('btn-add-video-inline').addEventListener('click', function () { openRecordingModal(null); });

    $('stu-search').addEventListener('input', renderAdminStudentsTable);
    $('stu-grade-filter').addEventListener('change', renderAdminStudentsTable);
    $('pay-search').addEventListener('input', renderAdminPaymentsTable);
    $('pay-status-filter').addEventListener('change', renderAdminPaymentsTable);
    if ($('admin-rec-subject-filter')) $('admin-rec-subject-filter').addEventListener('change', renderAdminRecordingsGrid);
    $('admin-rec-grade-filter').addEventListener('change', renderAdminRecordingsGrid);
    $('admin-rec-month-filter').addEventListener('change', renderAdminRecordingsGrid);
    $('rec-url').addEventListener('input', updateYtLivePreview);

    // Admin Students table: inline class assign + quick 1-click Paid toggle + edit/delete
    $('admin-students-tbody').addEventListener('change', async function (e) {
      var sel = e.target.closest('[data-assign-grade]');
      if (!sel) return;
      var sid = Number(sel.getAttribute('data-assign-grade'));
      var nextGrade = sel.value;
      try {
        await api('/api/admin/students/' + sid, {
          method: 'PUT',
          body: JSON.stringify({ grade_group: nextGrade }),
        });
        await loadAdminDashboard();
        showToast('Class updated to ' + gradeLabel(nextGrade));
      } catch (err) {
        showToast(err.message, true);
      }
    });

    $('admin-students-tbody').addEventListener('click', async function (e) {
      var quickPay = e.target.closest('[data-quick-pay]');
      if (quickPay && state.adminData) {
        var qsid = Number(quickPay.getAttribute('data-quick-pay'));
        var nextSt = quickPay.getAttribute('data-next-status');
        var stuObj = state.adminData.students.find(function (x) { return x.id === qsid; });
        var curNote = (stuObj && stuObj.payments && stuObj.payments[state.adminMonth] && stuObj.payments[state.adminMonth].amount_note) || '';
        try {
          await api('/api/admin/payments', {
            method: 'POST',
            body: JSON.stringify({
              student_id: qsid,
              month_key: state.adminMonth,
              status: nextSt,
              amount_note: curNote,
            }),
          });
          await loadAdminDashboard();
          showToast(nextSt === 'paid' ? 'Marked Paid — recordings unlocked' : 'Marked Unpaid — recordings locked');
        } catch (err) {
          showToast(err.message, true);
        }
        return;
      }

      var certStuBtn = e.target.closest('[data-cert-student]');
      if (certStuBtn && state.adminData) {
        var csid = Number(certStuBtn.getAttribute('data-cert-student'));
        var cstu = state.adminData.students.find(function (x) { return x.id === csid; });
        if (cstu) openAdminCertModal(cstu);
        return;
      }

      var editBtn = e.target.closest('[data-edit-student]');
      if (editBtn && state.adminData) {
        var sid = Number(editBtn.getAttribute('data-edit-student'));
        var stu = state.adminData.students.find(function (x) { return x.id === sid; });
        if (stu) openStudentModal(stu);
        return;
      }

      var delBtn = e.target.closest('[data-delete-student]');
      if (delBtn && state.adminData) {
        var did = Number(delBtn.getAttribute('data-delete-student'));
        var s = state.adminData.students.find(function (x) { return x.id === did; });
        if (!confirm('Delete student ' + (s ? s.full_name : '') + '?')) return;
        try {
          await api('/api/admin/students/' + did, { method: 'DELETE' });
          await loadAdminDashboard();
          showToast('Student removed');
        } catch (err) {
          showToast(err.message, true);
        }
      }
    });

    // Admin Student modal submit
    $('admin-student-form').addEventListener('submit', async function (e) {
      e.preventDefault();
      var editId = $('ms-id').value;
      try {
        if (editId) {
          var payload = {
            full_name: $('ms-name').value.trim(),
            parent_name: $('ms-parent').value.trim(),
            phone: $('ms-phone').value.trim(),
            district: $('ms-district').value.trim(),
            address: $('ms-address').value.trim(),
            grade_group: $('ms-grade').value,
            batch_label: $('ms-batch').value.trim(),
          };
          if ($('ms-password').value) payload.new_password = $('ms-password').value;
          await api('/api/admin/students/' + editId, { method: 'PUT', body: JSON.stringify(payload) });
          showToast('Student updated');
        } else {
          await api('/api/admin/students', {
            method: 'POST',
            body: JSON.stringify({
              full_name: $('ms-name').value.trim(),
              parent_name: $('ms-parent').value.trim(),
              email: $('ms-email').value.trim(),
              phone: $('ms-phone').value.trim(),
              district: $('ms-district').value.trim(),
              address: $('ms-address').value.trim(),
              grade_group: $('ms-grade').value,
              batch_label: $('ms-batch').value.trim(),
              password: $('ms-password').value,
              initial_month: state.adminMonth,
              initial_payment: $('ms-init-pay').value,
            }),
          });
          showToast('Student registered');
        }
        closeModal('student-modal');
        await loadAdminDashboard();
      } catch (err) {
        showToast(err.message, true);
      }
    });

    // Admin Payments: 3-way segmented status toggle + note save on blur
    $('admin-payments-tbody').addEventListener('click', async function (e) {
      var btn = e.target.closest('[data-set-pay]');
      if (!btn) return;
      var sid = Number(btn.getAttribute('data-set-pay'));
      var status = btn.getAttribute('data-pay-status');
      var noteInput = $('pay-note-' + sid);
      try {
        await api('/api/admin/payments', {
          method: 'POST',
          body: JSON.stringify({
            student_id: sid,
            month_key: state.adminMonth,
            status: status,
            amount_note: noteInput ? noteInput.value.trim() : '',
          }),
        });
        await loadAdminDashboard();
        showToast(status === 'paid' ? 'Marked Paid — recordings unlocked' : 'Status set to ' + status);
      } catch (err) {
        showToast(err.message, true);
      }
    });

    $('admin-payments-tbody').addEventListener('change', async function (e) {
      var delSel = e.target.closest('[data-delivery-student]');
      if (delSel) {
        var dsid = Number(delSel.getAttribute('data-delivery-student'));
        var dst = delSel.getAttribute('data-delivery-paystatus') || 'paid';
        var noteEl = $('pay-note-' + dsid);
        try {
          await api('/api/admin/payments', {
            method: 'POST',
            body: JSON.stringify({
              student_id: dsid,
              month_key: state.adminMonth,
              status: dst,
              delivery_status: delSel.value,
              amount_note: noteEl ? noteEl.value.trim() : '',
            }),
          });
          await loadAdminDashboard();
          showToast('Book delivery updated: ' + delSel.value);
        } catch (err) {
          showToast(err.message, true);
        }
        return;
      }

      var inp = e.target.closest('[data-note-student]');
      if (!inp) return;
      var sid = Number(inp.getAttribute('data-note-student'));
      var st = inp.getAttribute('data-note-status') || 'unpaid';
      try {
        await api('/api/admin/payments', {
          method: 'POST',
          body: JSON.stringify({
            student_id: sid,
            month_key: state.adminMonth,
            status: st,
            amount_note: inp.value.trim(),
          }),
        });
        showToast('Receipt note saved');
      } catch (err) {
        showToast(err.message, true);
      }
    });

    // Admin Recording modal submit
    $('recording-form').addEventListener('submit', async function (e) {
      e.preventDefault();
      var editId = $('rec-edit-id').value;
      var payload = {
        title: $('rec-title').value.trim(),
        youtube_url: $('rec-url').value.trim(),
        subject: ($('rec-subject') && $('rec-subject').value) || 'ai',
        grade_group: $('rec-grade').value,
        month_key: $('rec-month').value,
        week_label: $('rec-week').value,
        recorded_date: $('rec-date').value,
        description: $('rec-desc').value.trim(),
        is_free: false,
      };
      try {
        if (editId) {
          await api('/api/admin/recordings/' + editId, { method: 'PUT', body: JSON.stringify(payload) });
          showToast('Recording updated');
        } else {
          await api('/api/admin/recordings', { method: 'POST', body: JSON.stringify(payload) });
          showToast('Recording published');
        }
        closeModal('recording-modal');
        await loadAdminDashboard();
      } catch (err) {
        showToast(err.message, true);
      }
    });

    // Admin Recordings grid
    $('admin-recordings-grid').addEventListener('click', async function (e) {
      var watchBtn = e.target.closest('[data-admin-watch]');
      if (watchBtn && state.adminData) {
        var rid = Number(watchBtn.getAttribute('data-admin-watch'));
        var rec = state.adminData.recordings.find(function (x) { return x.id === rid; });
        if (rec) openVideoModal(rec);
        return;
      }
      var editBtn = e.target.closest('[data-edit-rec]');
      if (editBtn && state.adminData) {
        var eid = Number(editBtn.getAttribute('data-edit-rec'));
        var r = state.adminData.recordings.find(function (x) { return x.id === eid; });
        if (r) openRecordingModal(r);
        return;
      }
      var delBtn = e.target.closest('[data-delete-rec]');
      if (delBtn) {
        var did = Number(delBtn.getAttribute('data-delete-rec'));
        if (!confirm('Delete this class recording?')) return;
        try {
          await api('/api/admin/recordings/' + did, { method: 'DELETE' });
          await loadAdminDashboard();
          showToast('Recording deleted');
        } catch (err) {
          showToast(err.message, true);
        }
      }
    });

    // Admin Activities filters & review actions
    $('sub-search').addEventListener('input', renderAdminSubmissionsList);
    $('sub-grade-filter').addEventListener('change', renderAdminSubmissionsList);
    $('sub-status-filter').addEventListener('change', renderAdminSubmissionsList);

    $('admin-submissions-list').addEventListener('click', async function (e) {
      var revBtn = e.target.closest('[data-review-sub]');
      if (revBtn) {
        var sid = Number(revBtn.getAttribute('data-review-sub'));
        var fb = $('sub-fb-' + sid);
        try {
          await api('/api/admin/submissions/' + sid, {
            method: 'PUT',
            body: JSON.stringify({
              status: 'reviewed',
              teacher_feedback: fb ? fb.value.trim() : '',
            }),
          });
          await loadAdminDashboard();
          showToast('Marked Reviewed & feedback saved!');
        } catch (err) {
          showToast(err.message, true);
        }
        return;
      }
      var delBtn = e.target.closest('[data-admin-del-sub]');
      if (delBtn) {
        var did = Number(delBtn.getAttribute('data-admin-del-sub'));
        if (!confirm('Delete this student activity submission?')) return;
        try {
          await api('/api/submissions/' + did, { method: 'DELETE' });
          await loadAdminDashboard();
          showToast('Submission deleted');
        } catch (err) {
          showToast(err.message, true);
        }
      }
    });

    // Admin Courier CSV Export (Paid Students for Free Printed A4 Book Delivery)
    if ($('btn-export-courier-csv')) {
      $('btn-export-courier-csv').addEventListener('click', function () {
        if (!useStaticMode) {
          window.location.href = '/api/admin/courier-csv?month=' + encodeURIComponent(state.adminMonth);
          showToast('Downloading Courier CSV for ' + state.adminMonth);
          return;
        }
        if (!state.adminData) return;
        var rows = [['Student ID', 'Student Name', 'Parent Name', 'Phone / WhatsApp', 'Grade Group', 'District', 'Postal Address', 'Delivery Status', 'Paid At']];
        state.adminData.students.forEach(function (s) {
          var p = (s.payments && s.payments[state.adminMonth]) || {};
          if (p.status !== 'paid') return;
          rows.push([s.student_code, s.full_name, s.parent_name || '', s.phone || '', s.grade_group, s.district || '', s.address || '', p.delivery_status || 'preparing', p.paid_at || '']);
        });
        var csvText = '\ufeff' + rows.map(function (r) {
          return r.map(function (cell) { return '"' + String(cell == null ? '' : cell).replace(/"/g, '""') + '"'; }).join(',');
        }).join('\r\n');
        var blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'AI_for_Kids_Courier_' + state.adminMonth + '.csv';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        showToast('Courier CSV exported (' + (rows.length - 1) + ' paid student(s))');
      });
    }

    // Admin Weekly Live Class Links forms
    document.querySelectorAll('[data-live-form]').forEach(function (form) {
      form.addEventListener('submit', async function (e) {
        e.preventDefault();
        var grade = form.getAttribute('data-live-form');
        var sufMap = { 'grade-6':'6', 'grade-7':'7', 'grade-8':'8', 'grade-9':'9', 'grade-10':'10', 'grade-11':'11', 'grade-6-7':'67', 'grade-8-9':'89', 'grade-10-11':'1011' };
        var suf = sufMap[grade] || '6';
        try {
          await api('/api/admin/live-links', {
            method: 'POST',
            body: JSON.stringify({
              grade_group: grade,
              meeting_url: $('ll-url-' + suf).value.trim(),
              session_label: $('ll-label-' + suf).value.trim(),
              schedule_note: $('ll-note-' + suf).value.trim(),
            }),
          });
          await loadAdminDashboard();
          showToast(gradeLabel(grade) + ' live class link saved!');
        } catch (err) {
          showToast(err.message, true);
        }
      });
    });

    // Admin Issue / Revoke Term Certificate
    if ($('admin-cert-form')) {
      $('admin-cert-form').addEventListener('submit', async function (e) {
        e.preventDefault();
        try {
          await api('/api/admin/certificate', {
            method: 'POST',
            body: JSON.stringify({
              student_id: Number($('ac-student-id').value),
              action: 'issue',
              certificate_term: $('ac-term').value.trim(),
            }),
          });
          closeModal('admin-cert-modal');
          await loadAdminDashboard();
          showToast('Term Certificate issued! Student can now print/save PDF.');
        } catch (err) {
          showToast(err.message, true);
        }
      });
    }

    if ($('btn-revoke-cert')) {
      $('btn-revoke-cert').addEventListener('click', async function () {
        if (!confirm('Revoke this student\'s Term Certificate?')) return;
        try {
          await api('/api/admin/certificate', {
            method: 'POST',
            body: JSON.stringify({
              student_id: Number($('ac-student-id').value),
              action: 'revoke',
            }),
          });
          closeModal('admin-cert-modal');
          await loadAdminDashboard();
          showToast('Certificate revoked');
        } catch (err) {
          showToast(err.message, true);
        }
      });
    }

    // Admin Google Sheet 2-Way Sync Settings & Manual Push
    async function triggerPushAllToSheet() {
      try {
        showToast('Syncing all students to Google Sheet...');
        var res = await api('/api/admin/sheet-sync', {
          method: 'POST',
          body: JSON.stringify({ action: 'push_all' }),
        });
        await loadAdminDashboard();
        if (res && res.result && res.result.skipped) {
          showToast('Connect your Google Sheet Webhook URL in Settings first.', true);
        } else if (res && res.ok) {
          showToast('Synced ' + (res.pushed || 0) + ' student(s) to Google Sheet (0 duplicates)!');
        } else {
          showToast('Sheet sync warning: check Apps Script Web App URL in Settings.', true);
        }
      } catch (err) {
        showToast(err.message, true);
      }
    }

    if ($('btn-push-gsheet-top')) {
      $('btn-push-gsheet-top').addEventListener('click', triggerPushAllToSheet);
    }
    if ($('btn-push-gsheet-settings')) {
      $('btn-push-gsheet-settings').addEventListener('click', triggerPushAllToSheet);
    }
    if ($('btn-export-students-csv')) {
      $('btn-export-students-csv').addEventListener('click', function () {
        if (!useStaticMode) {
          window.location.href = '/api/admin/students-csv';
          showToast('Downloading Students Excel CSV...');
        }
      });
    }
    if ($('admin-sheet-sync-form')) {
      $('admin-sheet-sync-form').addEventListener('submit', async function (e) {
        e.preventDefault();
        try {
          await api('/api/admin/sheet-sync', {
            method: 'POST',
            body: JSON.stringify({
              action: 'save',
              sheet_url: $('gs-sheet-url').value.trim(),
              webhook_url: $('gs-webhook-url').value.trim(),
            }),
          });
          await loadAdminDashboard();
          showToast('Google Sheet 2-way sync settings saved!');
        } catch (err) {
          showToast(err.message, true);
        }
      });
    }

    // Admin Password
    $('admin-pw-form').addEventListener('submit', async function (e) {
      e.preventDefault();
      try {
        await api('/api/auth/change-password', {
          method: 'POST',
          body: JSON.stringify({
            current_password: $('adm-cur-pw').value,
            new_password: $('adm-new-pw').value,
          }),
        });
        $('admin-pw-form').reset();
        showToast('Admin password updated');
      } catch (err) {
        showToast(err.message, true);
      }
    });
  }

  async function boot() {
    bindEvents();
    applyPortalLanguage(document.documentElement.lang);
    try {
      var me = await api('/api/me');
      state.months = me.months || [];
      if (me.user && me.user.role === 'admin') {
        await loadAdminDashboard();
      } else if (me.user && me.user.role === 'student') {
        await loadStudentDashboard();
      } else {
        switchView('auth');
      }
    } catch (err) {
      // Automatically fall back to browser-persisted demo mode on static hosts (e.g., GitHub Pages)
      useStaticMode = true;
      var localMe = staticApi('/api/me', { method: 'GET' });
      state.months = localMe.months || [];
      if (localMe.user && localMe.user.role === 'admin') {
        await loadAdminDashboard();
      } else if (localMe.user && localMe.user.role === 'student') {
        await loadStudentDashboard();
      } else {
        switchView('auth');
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
