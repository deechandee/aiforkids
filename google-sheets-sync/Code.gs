/**
 * AI for Kids (aiforkids.lk) — 2-Way Deduplicated Google Sheet <-> LMS Auto-Sync
 * Account: aiforkidsdt@gmail.com | Spreadsheet: "Ai for Kids"
 *
 * Features:
 *  - LMS -> Google Sheet: Auto-adds / updates students (with Password column) via doPost()
 *  - Google Sheet -> LMS: Auto-creates / updates students on edit + 5-min safety sync
 *  - Zero Duplicates: Enforced by Email (case-insensitive) + Student ID + LockService + red highlight
 */

const LMS_BASE_URL = 'https://aiforkids.lk';
const SYNC_SECRET  = 'PASTE_YOUR_SYNC_SECRET_HERE';
const SHEET_NAME   = 'Students';

const HEADERS = [
  'Student ID',              // A (1)
  'Full Name',               // B (2)
  'Email (Unique Login)',    // C (3)
  'Password',                // D (4)
  'Grade',                   // E (5)
  'Parent Name',             // F (6)
  'Phone / WhatsApp',        // G (7)
  'District',                // H (8)
  'Address',                 // I (9)
  'Batch',                   // J (10)
  'Payment Status',          // K (11)
  'Account Status',          // L (12)
  'Last Synced',             // M (13)
  'Sync Status',             // N (14)
];

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('🎓 AI for Kids LMS')
    .addItem('⚡ Sync Sheet → LMS Now', 'syncSheetToLMS')
    .addItem('⬇️ Pull All Students from LMS', 'pullLMSToSheet')
    .addSeparator()
    .addItem('🎨 Format Sheet & Duplicate Guard', 'setupSheetLayout')
    .addItem('🔁 Enable Auto-Sync Triggers', 'installAutoSyncTriggers')
    .addToUi();
}

function getStudentsSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    const first = ss.getSheets()[0];
    if (first && first.getLastRow() <= 1) {
      first.setName(SHEET_NAME);
      sheet = first;
    } else {
      sheet = ss.insertSheet(SHEET_NAME);
    }
  }
  return sheet;
}

function nowStamp_() {
  return Utilities.formatDate(new Date(), 'Asia/Colombo', 'yyyy-MM-dd HH:mm:ss');
}

function setupSheetLayout() {
  const sheet = getStudentsSheet_();
  sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);

  const headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
  headerRange
    .setBackground('#170044')
    .setFontColor('#FFFFFF')
    .setFontWeight('bold')
    .setFontFamily('Poppins')
    .setFontSize(10)
    .setVerticalAlignment('middle')
    .setHorizontalAlignment('left');
  sheet.setRowHeight(1, 36);
  sheet.setFrozenRows(1);
  sheet.setFrozenColumns(3);

  const widths = [135, 190, 230, 145, 125, 170, 145, 120, 240, 130, 130, 120, 155, 200];
  widths.forEach((w, i) => sheet.setColumnWidth(i + 1, w));

  // Dropdown data validations for Grade (E), Payment Status (K), Account Status (L)
  const gradeRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(['Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'unassigned'], true)
    .setAllowInvalid(true)
    .build();
  const payRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(['paid', 'pending', 'unpaid'], true)
    .setAllowInvalid(true)
    .build();
  const activeRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(['Active', 'Paused'], true)
    .setAllowInvalid(true)
    .build();

  sheet.getRange('E2:E1000').setDataValidation(gradeRule);
  sheet.getRange('K2:K1000').setDataValidation(payRule);
  sheet.getRange('L2:L1000').setDataValidation(activeRule);

  // Format phone (G) & password (D) as plain text so leading zeros are never stripped!
  sheet.getRange('D2:D1000').setNumberFormat('@');
  sheet.getRange('G2:G1000').setNumberFormat('@');

  // Conditional Formatting: Duplicate Email Alert (Red), Paid (Green), Pending (Amber), Unpaid (Soft Rose)
  const rules = [
    SpreadsheetApp.newConditionalFormatRule()
      .whenFormulaSatisfied('=AND(LEN(TRIM($C2))>0, COUNTIF($C$2:$C$1000, TRIM($C2))>1)')
      .setBackground('#FEE2E2')
      .setFontColor('#991B1B')
      .setBold(true)
      .setRanges([sheet.getRange('C2:C1000')])
      .build(),
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo('paid')
      .setBackground('#DCFCE7')
      .setFontColor('#166534')
      .setBold(true)
      .setRanges([sheet.getRange('K2:K1000')])
      .build(),
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo('pending')
      .setBackground('#FEF3C7')
      .setFontColor('#92400E')
      .setBold(true)
      .setRanges([sheet.getRange('K2:K1000')])
      .build(),
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo('unpaid')
      .setBackground('#FFE4E6')
      .setFontColor('#9F1239')
      .setRanges([sheet.getRange('K2:K1000')])
      .build(),
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextContains('Duplicate')
      .setBackground('#FEE2E2')
      .setFontColor('#991B1B')
      .setBold(true)
      .setRanges([sheet.getRange('N2:N1000')])
      .build(),
  ];
  sheet.setConditionalFormatRules(rules);
}

function installAutoSyncTriggers() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ScriptApp.getProjectTriggers().forEach((t) => {
    const fn = t.getHandlerFunction();
    if (fn === 'onSheetEdit' || fn === 'syncSheetToLMS') {
      ScriptApp.deleteTrigger(t);
    }
  });
  ScriptApp.newTrigger('onSheetEdit').forSpreadsheet(ss).onEdit().create();
  ScriptApp.newTrigger('syncSheetToLMS').timeBased().everyMinutes(5).create();
}

/**
 * LMS -> Google Sheet Webhook Receiver (Zero Duplicates!)
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (String(body.secret || '') !== SYNC_SECRET) {
      return jsonOut_({ ok: false, error: 'Unauthorized secret' });
    }

    const sheet = getStudentsSheet_();
    if (sheet.getLastRow() === 0) setupSheetLayout();

    const action = String(body.action || 'upsert');
    if (action === 'sync_all' && Array.isArray(body.students)) {
      let upserted = 0;
      body.students.forEach((stu) => {
        upsertRowInSheet_(sheet, stu, '✓ Synced from LMS');
        upserted++;
      });
      return jsonOut_({ ok: true, upserted: upserted });
    }

    if (action === 'delete' && body.student) {
      const idx = findRowIndex_(sheet, body.student.email, body.student.student_code);
      if (idx > 0) {
        sheet.getRange(idx, 12).setValue('Deleted');
        sheet.getRange(idx, 13).setValue(nowStamp_());
        sheet.getRange(idx, 14).setValue('Deleted in LMS');
      }
      return jsonOut_({ ok: true, deleted_row: idx });
    }

    if (body.student) {
      const rowNum = upsertRowInSheet_(sheet, body.student, '✓ Auto-synced from LMS');
      return jsonOut_({ ok: true, row: rowNum });
    }

    return jsonOut_({ ok: false, error: 'No student payload provided' });
  } catch (err) {
    return jsonOut_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return jsonOut_({ ok: true, service: 'AI for Kids 2-Way LMS Sync' });
}

function jsonOut_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function findRowIndex_(sheet, email, studentCode) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return -1;
  const targetEmail = String(email || '').trim().toLowerCase();
  const targetCode = String(studentCode || '').trim().toUpperCase();
  const data = sheet.getRange(2, 1, lastRow - 1, 3).getValues();

  // Match by normalized Email first (primary unique key)
  if (targetEmail) {
    for (let i = 0; i < data.length; i++) {
      if (String(data[i][2] || '').trim().toLowerCase() === targetEmail) {
        return i + 2;
      }
    }
  }
  // Fallback match by Student ID
  if (targetCode) {
    for (let i = 0; i < data.length; i++) {
      if (String(data[i][0] || '').trim().toUpperCase() === targetCode) {
        return i + 2;
      }
    }
  }
  return -1;
}

function upsertRowInSheet_(sheet, stu, statusNote) {
  const idx = findRowIndex_(sheet, stu.email, stu.student_code);
  let existingPw = '';
  if (idx > 0) {
    existingPw = String(sheet.getRange(idx, 4).getValue() || '').trim();
  }
  const finalPw = (stu.password && String(stu.password).trim() !== '') ? String(stu.password).trim() : existingPw;
  const rowVals = [
    String(stu.student_code || ''),
    String(stu.full_name || ''),
    String(stu.email || '').trim().toLowerCase(),
    finalPw,
    String(stu.grade_group || 'unassigned'),
    String(stu.parent_name || ''),
    String(stu.phone || ''),
    String(stu.district || ''),
    String(stu.address || ''),
    String(stu.batch_label || '2026 Batch 01'),
    String(stu.payment_status || 'unpaid'),
    stu.is_active === false ? 'Paused' : 'Active',
    nowStamp_(),
    statusNote || '✓ Synced',
  ];

  if (idx > 0) {
    sheet.getRange(idx, 1, 1, HEADERS.length).setValues([rowVals]);
    return idx;
  }
  const newRow = Math.max(2, sheet.getLastRow() + 1);
  sheet.getRange(newRow, 1, 1, HEADERS.length).setValues([rowVals]);
  return newRow;
}

/**
 * Installable onEdit Trigger: Google Sheet -> LMS Instant Sync!
 */
function onSheetEdit(e) {
  if (!e || !e.range) return;
  const sheet = e.range.getSheet();
  if (sheet.getName() !== SHEET_NAME) return;
  const startRow = e.range.getRow();
  const numRows = e.range.getNumRows();
  const startCol = e.range.getColumn();
  if (startRow < 2 || startCol > 12) return; // Ignore header or sync metadata edits

  const endRow = Math.min(sheet.getLastRow(), startRow + numRows - 1);
  syncRowRangeToLMS_(sheet, startRow, endRow);
}

/**
 * Sync ALL rows from Google Sheet -> LMS (Zero Duplicates!)
 */
function syncSheetToLMS() {
  const sheet = getStudentsSheet_();
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return;
  syncRowRangeToLMS_(sheet, 2, lastRow);
}

function syncRowRangeToLMS_(sheet, fromRow, toRow) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return;
  try {
    const lastRow = sheet.getLastRow();
    if (lastRow < 2) return;

    // Build global email index to catch duplicates BEFORE hitting the server
    const allEmails = sheet.getRange(2, 3, lastRow - 1, 1).getValues();
    const firstRowForEmail = {};
    for (let i = 0; i < allEmails.length; i++) {
      const em = String(allEmails[i][0] || '').trim().toLowerCase();
      if (em && !firstRowForEmail[em]) firstRowForEmail[em] = i + 2;
    }

    const vals = sheet.getRange(fromRow, 1, toRow - fromRow + 1, HEADERS.length).getValues();
    const batch = [];

    for (let i = 0; i < vals.length; i++) {
      const rIdx = fromRow + i;
      const r = vals[i];
      const fullName = String(r[1] || '').trim();
      const email = String(r[2] || '').trim().toLowerCase();
      const acctStatus = String(r[11] || 'Active').trim().toLowerCase();

      if (!fullName && !email) continue; // Blank row
      if (acctStatus === 'deleted') continue;

      if (!email || email.indexOf('@') === -1) {
        sheet.getRange(rIdx, 14).setValue('Waiting for valid Email');
        continue;
      }
      if (fullName.length < 2) {
        sheet.getRange(rIdx, 14).setValue('Waiting for Full Name');
        continue;
      }

      // Duplicate Email Check inside Sheet
      if (firstRowForEmail[email] && firstRowForEmail[email] !== rIdx) {
        sheet.getRange(rIdx, 13).setValue(nowStamp_());
        sheet.getRange(rIdx, 14).setValue('⚠ Duplicate Email (already on Row ' + firstRowForEmail[email] + ') — Skipped');
        continue;
      }

      batch.push({
        row_index: rIdx,
        student_code: String(r[0] || '').trim(),
        full_name: fullName,
        email: email,
        password: String(r[3] || '').trim(),
        grade_group: String(r[4] || 'unassigned').trim(),
        parent_name: String(r[5] || '').trim(),
        phone: String(r[6] || '').trim(),
        district: String(r[7] || '').trim(),
        address: String(r[8] || '').trim(),
        batch_label: String(r[9] || '2026 Batch 01').trim() || '2026 Batch 01',
        payment_status: String(r[10] || 'unpaid').trim(),
        is_active: acctStatus !== 'paused',
      });
    }

    if (batch.length === 0) return;

    const resp = UrlFetchApp.fetch(LMS_BASE_URL + '/api/sync/sheet-upsert', {
      method: 'post',
      contentType: 'application/json',
      headers: { 'X-Sync-Secret': SYNC_SECRET },
      payload: JSON.stringify({ secret: SYNC_SECRET, students: batch }),
      muteHttpExceptions: true,
    });

    const data = JSON.parse(resp.getContentText() || '{}');
    if (!data.ok || !Array.isArray(data.results)) {
      const errTxt = '❌ Sync error: ' + (data.error || ('HTTP ' + resp.getResponseCode()));
      batch.forEach((b) => sheet.getRange(b.row_index, 14).setValue(errTxt));
      return;
    }

    const stamp = nowStamp_();
    data.results.forEach((res) => {
      const rIdx = res.row_index;
      if (!rIdx) return;
      if (res.status === 'created' || res.status === 'updated') {
        if (res.student_code) sheet.getRange(rIdx, 1).setValue(res.student_code);
        if (res.email) sheet.getRange(rIdx, 3).setValue(res.email);
        if (res.password) sheet.getRange(rIdx, 4).setValue(res.password);
        if (res.grade_group) sheet.getRange(rIdx, 5).setValue(res.grade_group);
        if (res.payment_status) sheet.getRange(rIdx, 11).setValue(res.payment_status);
        sheet.getRange(rIdx, 13).setValue(stamp);
        sheet.getRange(rIdx, 14).setValue(res.status === 'created' ? '✓ Created in LMS' : '✓ Updated in LMS');
      } else if (res.status === 'duplicate_skipped') {
        sheet.getRange(rIdx, 13).setValue(stamp);
        sheet.getRange(rIdx, 14).setValue('⚠ ' + (res.message || 'Duplicate skipped'));
      } else {
        sheet.getRange(rIdx, 13).setValue(stamp);
        sheet.getRange(rIdx, 14).setValue('❌ ' + (res.message || 'Error'));
      }
    });
  } finally {
    lock.releaseLock();
  }
}

/**
 * Pull ALL existing students from LMS -> Google Sheet (Zero Duplicates!)
 */
function pullLMSToSheet() {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sheet = getStudentsSheet_();
    if (sheet.getLastRow() === 0) setupSheetLayout();

    const resp = UrlFetchApp.fetch(
      LMS_BASE_URL + '/api/sync/export-students?secret=' + encodeURIComponent(SYNC_SECRET),
      { method: 'get', muteHttpExceptions: true }
    );
    const data = JSON.parse(resp.getContentText() || '{}');
    if (!data.ok || !Array.isArray(data.students)) {
      throw new Error(data.error || ('HTTP ' + resp.getResponseCode()));
    }
    data.students.forEach((stu) => upsertRowInSheet_(sheet, stu, '✓ Pulled from LMS'));
  } finally {
    lock.releaseLock();
  }
}
