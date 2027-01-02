<?php
declare(strict_types=1);

/**
 * AI for Kids (aiforkids.lk) — Hostinger Native PHP 8 + SQLite LMS Backend
 * 100% API parity with server.py for zero-extra-cost deployment on Hostinger Shared/WordPress Hosting.
 */

ini_set('display_errors', '0');
error_reporting(E_ALL);

const ROOT_DIR = __DIR__;
const DATA_DIR = __DIR__ . '/data';
const DB_PATH = __DIR__ . '/data/portal.db';
const BOOKS_DIR = __DIR__ . '/data/books';
const SUBMISSIONS_DIR = __DIR__ . '/data/submissions';
const SLIPS_DIR = __DIR__ . '/data/slips';
const SESSION_COOKIE = 'afk_session';
const SESSION_DAYS = 14;

const VALID_GRADES = ['grade-6', 'grade-7', 'grade-8', 'grade-9', 'grade-10', 'grade-11', 'grade-6-7', 'grade-8-9', 'grade-10-11', 'unassigned'];
const VALID_STUDENT_GRADES = ['grade-6', 'grade-7', 'grade-8', 'grade-9', 'grade-10', 'grade-11', 'unassigned'];
const VALID_RECORDING_GRADES = ['grade-6', 'grade-7', 'grade-8', 'grade-9', 'grade-10', 'grade-11', 'grade-6-7', 'grade-8-9', 'grade-10-11', 'all'];
const VALID_LIVE_LINK_GRADES = ['grade-6', 'grade-7', 'grade-8', 'grade-9', 'grade-10', 'grade-11', 'grade-6-7', 'grade-8-9', 'grade-10-11'];
const VALID_SUBJECTS = ['ai', 'ict'];
const VALID_PAYMENT_STATUSES = ['unpaid', 'pending', 'paid'];
const VALID_DELIVERY_STATUSES = ['not_sent', 'preparing', 'dispatched', 'delivered'];
const ALLOWED_UPLOAD_EXTS = ['.png', '.jpg', '.jpeg', '.webp', '.gif', '.pdf', '.doc', '.docx', '.txt', '.zip', '.ppt', '.pptx'];
const ALLOWED_SLIP_EXTS = ['.png', '.jpg', '.jpeg', '.webp', '.pdf'];

const DEFAULT_MONTHS = [
    ['month-01', 'Month 01 · Prompt Pro', 'මාසය 01 · Prompt Pro', 1],
    ['month-02', 'Month 02 · Content Creation', 'මාසය 02 · Content Creation', 2],
    ['month-03', 'Month 03 · Games & Logic', 'මාසය 03 · Games & Logic', 3],
    ['month-04', 'Month 04 · Websites with AI', 'මාසය 04 · AI වෙබ් අඩවි', 4],
    ['month-05', 'Month 05 · Smart Automation', 'මාසය 05 · Automation', 5],
    ['month-06', 'Month 06 · Prompt Engineering', 'මාසය 06 · Prompt Engineering', 6],
];

const ACTIVITY_BOOKS = [
    [
        'id' => 'ai-m01-g6-7',
        'month_key' => 'month-01',
        'grade_group' => 'grade-6-7',
        'grade_num' => null,
        'medium' => 'both',
        'subject' => 'ai',
        'short_label' => 'AI · Gr 6–7',
        'title_en' => 'Month 01 AI Activity Book · Prompt Pro (Grade 6–7)',
        'title_si' => 'මාසය 01 AI Activity Book · Prompt Pro (Grade 6–7)',
        'cover' => 'assets/optimized/book-grade-6-7.webp',
        'filename' => 'month-01-grade-6-7.pdf',
        'download_name' => 'AI_for_Kids_Month01_AI_Activity_Book_Grade_6-7.pdf',
        'pages' => 41,
    ],
    [
        'id' => 'ai-m01-g8-9',
        'month_key' => 'month-01',
        'grade_group' => 'grade-8-9',
        'grade_num' => null,
        'medium' => 'both',
        'subject' => 'ai',
        'short_label' => 'AI · Gr 8–9',
        'title_en' => 'Month 01 AI Activity Book · Prompt Pro (Grade 8–9)',
        'title_si' => 'මාසය 01 AI Activity Book · Prompt Pro (Grade 8–9)',
        'cover' => 'assets/optimized/book-grade-8-9.webp',
        'filename' => 'month-01-grade-8-9.pdf',
        'download_name' => 'AI_for_Kids_Month01_AI_Activity_Book_Grade_8-9.pdf',
        'pages' => 41,
    ],
    [
        'id' => 'ai-m01-g10-11',
        'month_key' => 'month-01',
        'grade_group' => 'grade-10-11',
        'grade_num' => null,
        'medium' => 'both',
        'subject' => 'ai',
        'short_label' => 'AI · Gr 10–11',
        'title_en' => 'Month 01 AI Activity Book · Prompt Pro (Grade 10–11)',
        'title_si' => 'මාසය 01 AI Activity Book · Prompt Pro (Grade 10–11)',
        'cover' => 'assets/optimized/book-grade-10-11.webp',
        'filename' => 'month-01-grade-10-11.pdf',
        'download_name' => 'AI_for_Kids_Month01_AI_Activity_Book_Grade_10-11.pdf',
        'pages' => 41,
    ],
    [
        'id' => 'ict-m01-g6-en',
        'month_key' => 'month-01',
        'grade_group' => 'grade-6',
        'grade_num' => 6,
        'medium' => 'en',
        'subject' => 'ict',
        'short_label' => 'ICT · Gr 6 (EN)',
        'title_en' => 'Grade 06 ICT · Month 01 Activity Book (English Medium)',
        'title_si' => '6 ශ්‍රේණිය ICT · මාසය 01 ක්‍රියාකාරකම් පොත (English Medium)',
        'cover' => 'assets/optimized/book-ict-grade-6-en.webp',
        'filename' => 'ict-month-01-grade-6-en.pdf',
        'download_name' => 'Grade_6_ICT_Month_01_Activity_Book_English_Medium.pdf',
        'pages' => 17,
    ],
    [
        'id' => 'ict-m01-g6-si',
        'month_key' => 'month-01',
        'grade_group' => 'grade-6',
        'grade_num' => 6,
        'medium' => 'si',
        'subject' => 'ict',
        'short_label' => 'ICT · Gr 6 (සිං)',
        'title_en' => 'Grade 06 ICT · Month 01 Activity Book (Sinhala Medium)',
        'title_si' => '6 ශ්‍රේණිය ICT · මාසය 01 ක්‍රියාකාරකම් පොත (සිංහල මාධ්‍ය)',
        'cover' => 'assets/optimized/book-ict-grade-6-si.webp',
        'filename' => 'ict-month-01-grade-6-si.pdf',
        'download_name' => 'Grade_6_ICT_Month_01_Activity_Book_Sinhala_Medium.pdf',
        'pages' => 17,
    ],
    [
        'id' => 'ict-m01-g7-en',
        'month_key' => 'month-01',
        'grade_group' => 'grade-7',
        'grade_num' => 7,
        'medium' => 'en',
        'subject' => 'ict',
        'short_label' => 'ICT · Gr 7 (EN)',
        'title_en' => 'Grade 07 ICT · Month 01 Activity Book (English Medium)',
        'title_si' => '7 ශ්‍රේණිය ICT · මාසය 01 ක්‍රියාකාරකම් පොත (English Medium)',
        'cover' => 'assets/optimized/book-ict-grade-7-en.webp',
        'filename' => 'ict-month-01-grade-7-en.pdf',
        'download_name' => 'Grade_7_ICT_Month_01_Activity_Book_English_Medium.pdf',
        'pages' => 10,
    ],
    [
        'id' => 'ict-m01-g7-si',
        'month_key' => 'month-01',
        'grade_group' => 'grade-7',
        'grade_num' => 7,
        'medium' => 'si',
        'subject' => 'ict',
        'short_label' => 'ICT · Gr 7 (සිං)',
        'title_en' => 'Grade 07 ICT · Month 01 Activity Book (Sinhala Medium)',
        'title_si' => '7 ශ්‍රේණිය ICT · මාසය 01 ක්‍රියාකාරකම් පොත (සිංහල මාධ්‍ය)',
        'cover' => 'assets/optimized/book-ict-grade-7-si.webp',
        'filename' => 'ict-month-01-grade-7-si.pdf',
        'download_name' => 'Grade_7_ICT_Month_01_Activity_Book_Sinhala_Medium.pdf',
        'pages' => 10,
    ],
    [
        'id' => 'ict-m01-g8-en',
        'month_key' => 'month-01',
        'grade_group' => 'grade-8',
        'grade_num' => 8,
        'medium' => 'en',
        'subject' => 'ict',
        'short_label' => 'ICT · Gr 8 (EN)',
        'title_en' => 'Grade 08 ICT · Month 01 Activity Book (English Medium)',
        'title_si' => '8 ශ්‍රේණිය ICT · මාසය 01 ක්‍රියාකාරකම් පොත (English Medium)',
        'cover' => 'assets/optimized/book-ict-grade-8-en.webp',
        'filename' => 'ict-month-01-grade-8-en.pdf',
        'download_name' => 'Grade_8_ICT_Month_01_Activity_Book_English_Medium.pdf',
        'pages' => 13,
    ],
    [
        'id' => 'ict-m01-g8-si',
        'month_key' => 'month-01',
        'grade_group' => 'grade-8',
        'grade_num' => 8,
        'medium' => 'si',
        'subject' => 'ict',
        'short_label' => 'ICT · Gr 8 (සිං)',
        'title_en' => 'Grade 08 ICT · Month 01 Activity Book (Sinhala Medium)',
        'title_si' => '8 ශ්‍රේණිය ICT · මාසය 01 ක්‍රියාකාරකම් පොත (සිංහල මාධ්‍ය)',
        'cover' => 'assets/optimized/book-ict-grade-8-si.webp',
        'filename' => 'ict-month-01-grade-8-si.pdf',
        'download_name' => 'Grade_8_ICT_Month_01_Activity_Book_Sinhala_Medium.pdf',
        'pages' => 13,
    ],
    [
        'id' => 'ict-m01-g9-en',
        'month_key' => 'month-01',
        'grade_group' => 'grade-9',
        'grade_num' => 9,
        'medium' => 'en',
        'subject' => 'ict',
        'short_label' => 'ICT · Gr 9 (EN)',
        'title_en' => 'Grade 09 ICT · Month 01 Activity Book (English Medium)',
        'title_si' => '9 ශ්‍රේණිය ICT · මාසය 01 ක්‍රියාකාරකම් පොත (English Medium)',
        'cover' => 'assets/optimized/book-ict-grade-9-en.webp',
        'filename' => 'ict-month-01-grade-9-en.pdf',
        'download_name' => 'Grade_9_ICT_Month_01_Activity_Book_English_Medium.pdf',
        'pages' => 14,
    ],
    [
        'id' => 'ict-m01-g9-si',
        'month_key' => 'month-01',
        'grade_group' => 'grade-9',
        'grade_num' => 9,
        'medium' => 'si',
        'subject' => 'ict',
        'short_label' => 'ICT · Gr 9 (සිං)',
        'title_en' => 'Grade 09 ICT · Month 01 Activity Book (Sinhala Medium)',
        'title_si' => '9 ශ්‍රේණිය ICT · මාසය 01 ක්‍රියාකාරකම් පොත (සිංහල මාධ්‍ය)',
        'cover' => 'assets/optimized/book-ict-grade-9-si.webp',
        'filename' => 'ict-month-01-grade-9-si.pdf',
        'download_name' => 'Grade_9_ICT_Month_01_Activity_Book_Sinhala_Medium.pdf',
        'pages' => 14,
    ],
    [
        'id' => 'ict-m01-g10-en',
        'month_key' => 'month-01',
        'grade_group' => 'grade-10',
        'grade_num' => 10,
        'medium' => 'en',
        'subject' => 'ict',
        'short_label' => 'ICT · Gr 10 (EN)',
        'title_en' => 'Grade 10 G.C.E. O/L ICT · Month 01 Activity Book (English Medium)',
        'title_si' => '10 ශ්‍රේණිය O/L ICT · මාසය 01 ක්‍රියාකාරකම් පොත (English Medium)',
        'cover' => 'assets/optimized/book-ict-grade-10-en.webp',
        'filename' => 'ict-month-01-grade-10-en.pdf',
        'download_name' => 'Grade_10_ICT_Month_01_Activity_Book_English_Medium.pdf',
        'pages' => 18,
    ],
    [
        'id' => 'ict-m01-g10-si',
        'month_key' => 'month-01',
        'grade_group' => 'grade-10',
        'grade_num' => 10,
        'medium' => 'si',
        'subject' => 'ict',
        'short_label' => 'ICT · Gr 10 (සිං)',
        'title_en' => 'Grade 10 G.C.E. O/L ICT · Month 01 Activity Book (Sinhala Medium)',
        'title_si' => '10 ශ්‍රේණිය O/L ICT · මාසය 01 ක්‍රියාකාරකම් පොත (සිංහල මාධ්‍ය)',
        'cover' => 'assets/optimized/book-ict-grade-10-si.webp',
        'filename' => 'ict-month-01-grade-10-si.pdf',
        'download_name' => 'Grade_10_ICT_Month_01_Activity_Book_Sinhala_Medium.pdf',
        'pages' => 19,
    ],
    [
        'id' => 'ict-m01-g11-en',
        'month_key' => 'month-01',
        'grade_group' => 'grade-11',
        'grade_num' => 11,
        'medium' => 'en',
        'subject' => 'ict',
        'short_label' => 'ICT · Gr 11 (EN)',
        'title_en' => 'Grade 11 G.C.E. O/L ICT · Month 01 Activity Book (English Medium)',
        'title_si' => '11 ශ්‍රේණිය O/L ICT · මාසය 01 ක්‍රියාකාරකම් පොත (English Medium)',
        'cover' => 'assets/optimized/book-ict-grade-11-en.webp',
        'filename' => 'ict-month-01-grade-11-en.pdf',
        'download_name' => 'Grade_11_ICT_Month_01_Activity_Book_English_Medium.pdf',
        'pages' => 12,
    ],
    [
        'id' => 'ict-m01-g11-si',
        'month_key' => 'month-01',
        'grade_group' => 'grade-11',
        'grade_num' => 11,
        'medium' => 'si',
        'subject' => 'ict',
        'short_label' => 'ICT · Gr 11 (සිං)',
        'title_en' => 'Grade 11 G.C.E. O/L ICT · Month 01 Activity Book (Sinhala Medium)',
        'title_si' => '11 ශ්‍රේණිය O/L ICT · මාසය 01 ක්‍රියාකාරකම් පොත (සිංහල මාධ්‍ය)',
        'cover' => 'assets/optimized/book-ict-grade-11-si.webp',
        'filename' => 'ict-month-01-grade-11-si.pdf',
        'download_name' => 'Grade_11_ICT_Month_01_Activity_Book_Sinhala_Medium.pdf',
        'pages' => 12,
    ],
];

function ai_group_for_grade(string $g): string {
    return match ($g) {
        'grade-6', 'grade-7', 'grade-6-7' => 'grade-6-7',
        'grade-8', 'grade-9', 'grade-8-9' => 'grade-8-9',
        'grade-10', 'grade-11', 'grade-10-11' => 'grade-10-11',
        default => 'unassigned',
    };
}

function student_matches_target_grade(string $studentGrade, string $targetGrade): bool {
    if ($targetGrade === 'all') return true;
    if ($studentGrade === 'unassigned') return false;
    if ($studentGrade === $targetGrade) return true;
    $aiGrp = ai_group_for_grade($studentGrade);
    if ($aiGrp !== 'unassigned' && $targetGrade === $aiGrp) return true;
    // Legacy compatibility: if student still holds grade-6-7, match grade-6 or grade-7 targets
    if ($studentGrade === 'grade-6-7' && in_array($targetGrade, ['grade-6', 'grade-7'], true)) return true;
    if ($studentGrade === 'grade-8-9' && in_array($targetGrade, ['grade-8', 'grade-9'], true)) return true;
    if ($studentGrade === 'grade-10-11' && in_array($targetGrade, ['grade-10', 'grade-11'], true)) return true;
    return false;
}

function format_grade_for_sheet(string $g): string {
    return match ($g) {
        'grade-6' => 'Grade 6',
        'grade-7' => 'Grade 7',
        'grade-8' => 'Grade 8',
        'grade-9' => 'Grade 9',
        'grade-10' => 'Grade 10',
        'grade-11' => 'Grade 11',
        'grade-6-7' => 'Grade 6-7',
        'grade-8-9' => 'Grade 8-9',
        'grade-10-11' => 'Grade 10-11',
        default => 'unassigned',
    };
}

function student_matches_book(array $u, array $b): bool {
    if (($u['role'] ?? '') === 'admin') return true;
    $grade = $u['grade_group'] ?? 'unassigned';
    if ($grade !== 'unassigned' && !student_matches_target_grade($grade, $b['grade_group'])) return false;
    $batch = (string)($u['batch_label'] ?? '');
    $bGrade = $b['grade_num'] ?? null;
    if ($bGrade !== null && preg_match('/\bgrade\s*(6|7|8|9|10|11)\b/i', $batch, $gm)) {
        if ((int)$gm[1] !== (int)$bGrade) return false;
    }
    $bMed = $b['medium'] ?? 'both';
    if ($bMed !== 'both') {
        if (preg_match('/\(\s*(en|english)\s*\)|\benglish\s*medium\b/i', $batch)) {
            if ($bMed !== 'en') return false;
        } elseif (preg_match('/\(\s*(si|sin|sinhala)\s*\)|\bsinhala\s*medium\b/i', $batch)) {
            if ($bMed !== 'si') return false;
        }
    }
    return true;
}

function utc_now(): string {
    return gmdate('Y-m-d\TH:i:s\Z');
}

function send_json(int $status, array $payload): never {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function is_https(): bool {
    if (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') return true;
    if (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https') return true;
    return false;
}

function set_session_cookie(string $token, int $maxAge): void {
    setcookie(SESSION_COOKIE, $token, [
        'expires' => $maxAge > 0 ? time() + $maxAge : time() - 3600,
        'path' => '/',
        'secure' => is_https(),
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
}

function hash_pw(string $password): string {
    return password_hash($password, PASSWORD_DEFAULT);
}

function verify_pw(string $password, string $stored): bool {
    if (str_starts_with($stored, 'pbkdf2_sha256$')) {
        $parts = explode('$', $stored);
        if (count($parts) !== 4) return false;
        [, $iters, $salt, $hex] = $parts;
        $calc = hash_pbkdf2('sha256', $password, $salt, (int)$iters, 0, false);
        return hash_equals($hex, $calc);
    }
    return password_verify($password, $stored);
}

function extract_youtube_id(string $raw): ?string {
    $s = trim($raw);
    if ($s === '') return null;
    if (preg_match('/^[A-Za-z0-9_-]{11}$/', $s)) return $s;
    $patterns = [
        '/(?:youtube\.com\/watch\?(?:[^#]*&)?v=)([A-Za-z0-9_-]{11})/',
        '/(?:youtu\.be\/)([A-Za-z0-9_-]{11})/',
        '/(?:youtube\.com\/embed\/)([A-Za-z0-9_-]{11})/',
        '/(?:youtube-nocookie\.com\/embed\/)([A-Za-z0-9_-]{11})/',
        '/(?:youtube\.com\/live\/)([A-Za-z0-9_-]{11})/',
        '/(?:youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/',
    ];
    foreach ($patterns as $pat) {
        if (preg_match($pat, $s, $m)) return $m[1];
    }
    return null;
}

function read_json_body(int $maxBytes = 262144): array {
    $cl = (int)($_SERVER['CONTENT_LENGTH'] ?? 0);
    if ($cl > $maxBytes) {
        send_json(400, ['error' => 'Request payload too large.']);
    }
    $raw = file_get_contents('php://input');
    if ($raw === false || $raw === '') return [];
    if (strlen($raw) > $maxBytes) {
        send_json(400, ['error' => 'Request payload too large.']);
    }
    $decoded = json_decode($raw, true);
    if (!is_array($decoded)) {
        send_json(400, ['error' => 'Invalid JSON body.']);
    }
    return $decoded;
}

function ensure_private_dirs(): void {
    foreach ([DATA_DIR, BOOKS_DIR, SUBMISSIONS_DIR, SLIPS_DIR] as $d) {
        if (!is_dir($d)) {
            @mkdir($d, 0750, true);
        }
    }
    $hta = DATA_DIR . '/.htaccess';
    if (!file_exists($hta)) {
        @file_put_contents($hta, "<IfModule mod_authz_core.c>\n  Require all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\n  Order allow,deny\n  Deny from all\n</IfModule>\n");
    }
}

function get_db(): PDO {
    ensure_private_dirs();
    $pdo = new PDO('sqlite:' . DB_PATH, null, null, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
    $pdo->exec('PRAGMA foreign_keys = ON;');
    $pdo->exec('PRAGMA journal_mode = WAL;');
    init_db($pdo);
    return $pdo;
}

function init_db(PDO $pdo): void {
    static $initialized = false;
    if ($initialized) return;
    $initialized = true;

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            student_code TEXT UNIQUE NOT NULL,
            role TEXT NOT NULL CHECK(role IN ('admin', 'student')),
            full_name TEXT NOT NULL,
            parent_name TEXT DEFAULT '',
            email TEXT UNIQUE NOT NULL,
            phone TEXT DEFAULT '',
            address TEXT DEFAULT '',
            district TEXT DEFAULT '',
            grade_group TEXT NOT NULL DEFAULT 'unassigned'
                CHECK(grade_group IN ('grade-6-7', 'grade-8-9', 'grade-10-11', 'unassigned')),
            batch_label TEXT DEFAULT '2026 Batch 01',
            password_hash TEXT NOT NULL,
            is_active INTEGER NOT NULL DEFAULT 1,
            certificate_term TEXT DEFAULT '',
            certificate_code TEXT DEFAULT '',
            certificate_issued_at TEXT DEFAULT '',
            created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS sessions (
            token TEXT PRIMARY KEY,
            user_id INTEGER NOT NULL,
            expires_at TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS months (
            month_key TEXT PRIMARY KEY,
            label_en TEXT NOT NULL,
            label_si TEXT NOT NULL,
            sort_order INTEGER NOT NULL
        );

        CREATE TABLE IF NOT EXISTS payments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            student_id INTEGER NOT NULL,
            month_key TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'unpaid'
                CHECK(status IN ('unpaid', 'pending', 'paid')),
            amount_note TEXT DEFAULT '',
            paid_at TEXT DEFAULT '',
            delivery_status TEXT NOT NULL DEFAULT 'not_sent',
            slip_path TEXT DEFAULT '',
            slip_name TEXT DEFAULT '',
            updated_by INTEGER,
            updated_at TEXT NOT NULL,
            UNIQUE(student_id, month_key),
            FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY (month_key) REFERENCES months(month_key) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS recordings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT DEFAULT '',
            youtube_url TEXT NOT NULL,
            youtube_id TEXT NOT NULL,
            grade_group TEXT NOT NULL
                CHECK(grade_group IN ('grade-6-7', 'grade-8-9', 'grade-10-11', 'all')),
            month_key TEXT NOT NULL,
            week_label TEXT DEFAULT 'Week 01',
            recorded_date TEXT DEFAULT '',
            is_free INTEGER NOT NULL DEFAULT 0,
            created_by INTEGER,
            created_at TEXT NOT NULL,
            FOREIGN KEY (month_key) REFERENCES months(month_key) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS submissions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            student_id INTEGER NOT NULL,
            month_key TEXT NOT NULL DEFAULT 'month-01',
            activity_number TEXT NOT NULL,
            title TEXT NOT NULL,
            notes TEXT DEFAULT '',
            attachments_json TEXT NOT NULL DEFAULT '[]',
            status TEXT NOT NULL DEFAULT 'submitted'
                CHECK(status IN ('submitted', 'reviewed')),
            teacher_feedback TEXT DEFAULT '',
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS live_links (
            grade_group TEXT PRIMARY KEY CHECK(grade_group IN ('grade-6-7', 'grade-8-9', 'grade-10-11')),
            meeting_url TEXT DEFAULT '',
            session_label TEXT DEFAULT 'Weekly Live Online Class',
            schedule_note TEXT DEFAULT 'English & Sinhala Medium · Live Online',
            updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS sync_settings (
            id INTEGER PRIMARY KEY CHECK(id = 1),
            sheet_url TEXT DEFAULT '',
            webhook_url TEXT DEFAULT '',
            sync_secret TEXT NOT NULL DEFAULT '',
            last_sync_at TEXT DEFAULT '',
            last_sync_note TEXT DEFAULT ''
        );
    ");

    // Safe column migrations for older DBs
    $payCols = array_column($pdo->query('PRAGMA table_info(payments)')->fetchAll(), 'name');
    if (!in_array('delivery_status', $payCols, true)) {
        $pdo->exec("ALTER TABLE payments ADD COLUMN delivery_status TEXT NOT NULL DEFAULT 'not_sent'");
    }
    if (!in_array('slip_path', $payCols, true)) {
        $pdo->exec("ALTER TABLE payments ADD COLUMN slip_path TEXT DEFAULT ''");
    }
    if (!in_array('slip_name', $payCols, true)) {
        $pdo->exec("ALTER TABLE payments ADD COLUMN slip_name TEXT DEFAULT ''");
    }

    $userCols = array_column($pdo->query('PRAGMA table_info(users)')->fetchAll(), 'name');
    foreach (['address', 'district', 'certificate_term', 'certificate_code', 'certificate_issued_at', 'portal_password'] as $col) {
        if (!in_array($col, $userCols, true)) {
            $pdo->exec("ALTER TABLE users ADD COLUMN {$col} TEXT DEFAULT ''");
        }
    }

    $recCols = array_column($pdo->query('PRAGMA table_info(recordings)')->fetchAll(), 'name');
    if (!in_array('subject', $recCols, true)) {
        $pdo->exec("ALTER TABLE recordings ADD COLUMN subject TEXT NOT NULL DEFAULT 'ai'");
    }

    // Safe migration to allow individual Grades 6–11 (ICT) + paired AI groups (grade-6-7, grade-8-9, grade-10-11)
    $tblSqls = [];
    foreach ($pdo->query("SELECT name, sql FROM sqlite_master WHERE type='table' AND name IN ('users','recordings','live_links')")->fetchAll() as $tr) {
        $tblSqls[$tr['name']] = (string)($tr['sql'] ?? '');
    }
    $needCheckUpgrade = (
        (!empty($tblSqls['users']) && !str_contains($tblSqls['users'], "'grade-6'")) ||
        (!empty($tblSqls['recordings']) && !str_contains($tblSqls['recordings'], "'grade-6'")) ||
        (!empty($tblSqls['live_links']) && !str_contains($tblSqls['live_links'], "'grade-6'"))
    );
    if ($needCheckUpgrade) {
        $pdo->exec('PRAGMA foreign_keys = OFF;');
        $pdo->beginTransaction();
        try {
            if (!empty($tblSqls['users']) && !str_contains($tblSqls['users'], "'grade-6'")) {
                $pdo->exec("
                    CREATE TABLE users_new (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        student_code TEXT UNIQUE NOT NULL,
                        role TEXT NOT NULL CHECK(role IN ('admin', 'student')),
                        full_name TEXT NOT NULL,
                        parent_name TEXT DEFAULT '',
                        email TEXT UNIQUE NOT NULL,
                        phone TEXT DEFAULT '',
                        address TEXT DEFAULT '',
                        district TEXT DEFAULT '',
                        grade_group TEXT NOT NULL DEFAULT 'unassigned'
                            CHECK(grade_group IN ('grade-6', 'grade-7', 'grade-8', 'grade-9', 'grade-10', 'grade-11', 'grade-6-7', 'grade-8-9', 'grade-10-11', 'unassigned')),
                        batch_label TEXT DEFAULT '2027 Batch 01',
                        password_hash TEXT NOT NULL,
                        portal_password TEXT DEFAULT '',
                        is_active INTEGER NOT NULL DEFAULT 1,
                        certificate_term TEXT DEFAULT '',
                        certificate_code TEXT DEFAULT '',
                        certificate_issued_at TEXT DEFAULT '',
                        created_at TEXT NOT NULL
                    );
                    INSERT INTO users_new (id, student_code, role, full_name, parent_name, email, phone, address, district, grade_group, batch_label, password_hash, portal_password, is_active, certificate_term, certificate_code, certificate_issued_at, created_at)
                    SELECT id, student_code, role, full_name, parent_name, email, phone, address, district, grade_group, batch_label, password_hash, COALESCE(portal_password, ''), is_active, certificate_term, certificate_code, certificate_issued_at, created_at FROM users;
                    DROP TABLE users;
                    ALTER TABLE users_new RENAME TO users;
                ");
            }
            if (!empty($tblSqls['recordings']) && !str_contains($tblSqls['recordings'], "'grade-6'")) {
                $pdo->exec("
                    CREATE TABLE recordings_new (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        title TEXT NOT NULL,
                        description TEXT DEFAULT '',
                        youtube_url TEXT NOT NULL,
                        youtube_id TEXT NOT NULL,
                        grade_group TEXT NOT NULL
                            CHECK(grade_group IN ('grade-6', 'grade-7', 'grade-8', 'grade-9', 'grade-10', 'grade-11', 'grade-6-7', 'grade-8-9', 'grade-10-11', 'all')),
                        subject TEXT NOT NULL DEFAULT 'ai',
                        month_key TEXT NOT NULL,
                        week_label TEXT DEFAULT 'Week 01',
                        recorded_date TEXT DEFAULT '',
                        is_free INTEGER NOT NULL DEFAULT 0,
                        created_by INTEGER,
                        created_at TEXT NOT NULL,
                        FOREIGN KEY (month_key) REFERENCES months(month_key) ON DELETE CASCADE
                    );
                    INSERT INTO recordings_new (id, title, description, youtube_url, youtube_id, grade_group, subject, month_key, week_label, recorded_date, is_free, created_by, created_at)
                    SELECT id, title, description, youtube_url, youtube_id, grade_group, subject, month_key, week_label, recorded_date, is_free, created_by, created_at FROM recordings;
                    DROP TABLE recordings;
                    ALTER TABLE recordings_new RENAME TO recordings;
                ");
            }
            if (!empty($tblSqls['live_links']) && !str_contains($tblSqls['live_links'], "'grade-6'")) {
                $pdo->exec("
                    CREATE TABLE live_links_new (
                        grade_group TEXT PRIMARY KEY CHECK(grade_group IN ('grade-6', 'grade-7', 'grade-8', 'grade-9', 'grade-10', 'grade-11', 'grade-6-7', 'grade-8-9', 'grade-10-11')),
                        meeting_url TEXT DEFAULT '',
                        session_label TEXT DEFAULT 'Weekly Live Online Class',
                        schedule_note TEXT DEFAULT 'English & Sinhala Medium · Live Online',
                        updated_at TEXT NOT NULL
                    );
                    INSERT INTO live_links_new (grade_group, meeting_url, session_label, schedule_note, updated_at)
                    SELECT grade_group, meeting_url, session_label, schedule_note, updated_at FROM live_links;
                    DROP TABLE live_links;
                    ALTER TABLE live_links_new RENAME TO live_links;
                ");
            }
            $pdo->commit();
        } catch (Throwable $migErr) {
            $pdo->rollBack();
            throw $migErr;
        } finally {
            $pdo->exec('PRAGMA foreign_keys = ON;');
        }
    }

    $now = utc_now();
    $mStmt = $pdo->prepare('INSERT OR IGNORE INTO months (month_key, label_en, label_si, sort_order) VALUES (?, ?, ?, ?)');
    foreach (DEFAULT_MONTHS as $m) {
        $mStmt->execute($m);
    }

    $llStmt = $pdo->prepare('INSERT OR IGNORE INTO live_links (grade_group, meeting_url, session_label, schedule_note, updated_at) VALUES (?, ?, ?, ?, ?)');
    $llStmt->execute(['grade-6', '', 'Grade 6 ICT Live Class', 'Monday 7:00 – 8:30 PM (ICT)', $now]);
    $llStmt->execute(['grade-7', '', 'Grade 7 ICT Live Class', 'Tuesday 7:00 – 8:30 PM (ICT)', $now]);
    $llStmt->execute(['grade-8', '', 'Grade 8 ICT Live Class', 'Wednesday 7:00 – 8:30 PM (ICT)', $now]);
    $llStmt->execute(['grade-9', '', 'Grade 9 ICT Live Class', 'Thursday 7:00 – 8:30 PM (ICT)', $now]);
    $llStmt->execute(['grade-10', '', 'Grade 10 ICT Live Class (O/L)', 'Mon (EN) / Wed (SI) 8:30 – 10:30 PM', $now]);
    $llStmt->execute(['grade-11', '', 'Grade 11 ICT Live Class (O/L)', 'Tue (EN) / Thu (SI) 8:30 – 10:30 PM', $now]);
    $llStmt->execute(['grade-6-7', '', 'Grade 6–7 AI Live Class', 'Friday 7:00 – 8:30 PM (AI)', $now]);
    $llStmt->execute(['grade-8-9', '', 'Grade 8–9 AI Live Class', 'Monday 7:00 – 8:30 PM (AI)', $now]);
    $llStmt->execute(['grade-10-11', '', 'Grade 10–11 AI Live Class (O/L)', 'Friday 7:00 – 8:30 PM (AI)', $now]);

    // Ensure sync_settings singleton row exists with strong random sync secret
    $syncRow = $pdo->query('SELECT id, sync_secret FROM sync_settings WHERE id = 1')->fetch();
    if (!$syncRow) {
        $pdo->prepare("INSERT INTO sync_settings (id, sheet_url, webhook_url, sync_secret, last_sync_at, last_sync_note) VALUES (1, '', '', ?, '', '')")
            ->execute(['afk_' . bin2hex(random_bytes(16))]);
    } elseif (empty($syncRow['sync_secret'])) {
        $pdo->prepare('UPDATE sync_settings SET sync_secret = ? WHERE id = 1')
            ->execute(['afk_' . bin2hex(random_bytes(16))]);
    }

    // Ensure Deshan's primary Admin account exists (idempotent, bcrypt-hashed only)
    $deshanEmail = 'deshanchandeepa14@gmail.com';
    $deshanChk = $pdo->prepare('SELECT id, role FROM users WHERE LOWER(email) = ? LIMIT 1');
    $deshanChk->execute([$deshanEmail]);
    $deshanRow = $deshanChk->fetch();
    $deshanHash = '$2y$10$uhNXEilcJED8zqur3yzxtOtrtNYu6e5CiIODQthIVNF948ZfXulYK';
    if (!$deshanRow) {
        $pdo->prepare("
            INSERT INTO users (student_code, role, full_name, parent_name, email, phone, grade_group, batch_label, password_hash, is_active, created_at)
            VALUES ('ADMIN-02', 'admin', 'Deshan Wijayasundara', '', ?, '+94 76 141 6114', 'unassigned', 'Admin', ?, 1, ?)
        ")->execute([$deshanEmail, $deshanHash, $now]);
    } elseif (($deshanRow['role'] ?? '') !== 'admin') {
        $pdo->prepare("UPDATE users SET role = 'admin', password_hash = ?, is_active = 1 WHERE id = ?")
            ->execute([$deshanHash, (int)$deshanRow['id']]);
    }

    // Seed initial Admin + sample accounts on fresh DB
    $adminExists = $pdo->query("SELECT id FROM users WHERE role = 'admin' LIMIT 1")->fetch();
    if (!$adminExists) {
        $adminEmail = getenv('AFK_ADMIN_EMAIL') ?: 'aidteducation@gmail.com';
        $adminPass = getenv('AFK_ADMIN_PASSWORD') ?: 'Admin@2026';
        $pdo->prepare("
            INSERT INTO users (student_code, role, full_name, parent_name, email, phone, grade_group, batch_label, password_hash, is_active, created_at)
            VALUES ('ADMIN-01', 'admin', 'Deshan & Theekshana', '', ?, '+94 76 141 6114', 'unassigned', 'Admin', ?, 1, ?)
        ")->execute([strtolower($adminEmail), hash_pw($adminPass), $now]);
        $adminId = (int)$pdo->lastInsertId();

        // Seed 3 helpful test student accounts (Admin can delete anytime)
        $stuStmt = $pdo->prepare("
            INSERT OR IGNORE INTO users (student_code, role, full_name, parent_name, email, phone, address, district, grade_group, batch_label, password_hash, is_active, created_at)
            VALUES (?, 'student', ?, ?, ?, ?, ?, ?, ?, '2026 Batch 01', ?, 1, ?)
        ");
        $payStmt = $pdo->prepare("
            INSERT OR IGNORE INTO payments (student_id, month_key, status, amount_note, paid_at, delivery_status, updated_by, updated_at)
            VALUES (?, 'month-01', ?, ?, ?, ?, ?, ?)
        ");
        $samples = [
            ['AFK-2026-001', 'Kavindu Perera (Test)', 'Nimal Perera', 'student67@aiforkids.lk', '0771112233', 'No. 42, High Level Road, Maharagama', 'Colombo', 'grade-6-7', 'paid', 'Verified test receipt', $now, 'preparing'],
            ['AFK-2026-002', 'Senuli Fernando (Test)', 'Ruwan Fernando', 'student89@aiforkids.lk', '0774445566', 'No. 18, Peradeniya Road, Kandy', 'Kandy', 'grade-8-9', 'unpaid', '', '', 'not_sent'],
            ['AFK-2026-003', 'Dineth Silva (Test)', 'Chaminda Silva', 'pending@aiforkids.lk', '0717778899', 'No. 7, Wakwella Road, Galle', 'Galle', 'grade-6-7', 'pending', 'Slip sent via WhatsApp', '', 'not_sent'],
        ];
        foreach ($samples as $s) {
            $stuStmt->execute([$s[0], $s[1], $s[2], $s[3], $s[4], $s[5], $s[6], $s[7], hash_pw('Student@123'), $now]);
            $sid = (int)$pdo->query("SELECT id FROM users WHERE email = " . $pdo->quote($s[3]))->fetchColumn();
            if ($sid > 0) {
                $payStmt->execute([$sid, $s[8], $s[9], $s[10], $s[11], $adminId, $now]);
            }
        }
    }
}

function serialize_user(array $r): array {
    return [
        'id' => (int)$r['id'],
        'student_code' => $r['student_code'],
        'role' => $r['role'],
        'full_name' => $r['full_name'],
        'parent_name' => $r['parent_name'] ?? '',
        'email' => $r['email'],
        'phone' => $r['phone'] ?? '',
        'address' => $r['address'] ?? '',
        'district' => $r['district'] ?? '',
        'grade_group' => $r['grade_group'],
        'batch_label' => $r['batch_label'] ?? '2026 Batch 01',
        'is_active' => (bool)$r['is_active'],
        'certificate_term' => $r['certificate_term'] ?? '',
        'certificate_code' => $r['certificate_code'] ?? '',
        'certificate_issued_at' => $r['certificate_issued_at'] ?? '',
        'created_at' => $r['created_at'],
    ];
}

function generate_student_code(PDO $pdo): string {
    $year = gmdate('Y');
    $cnt = (int)$pdo->query("SELECT COUNT(*) FROM users WHERE role = 'student'")->fetchColumn();
    for ($n = $cnt + 1; $n < $cnt + 500; $n++) {
        $code = sprintf('AFK-%s-%03d', $year, $n);
        $stmt = $pdo->prepare('SELECT 1 FROM users WHERE student_code = ?');
        $stmt->execute([$code]);
        if (!$stmt->fetch()) return $code;
    }
    return 'AFK-' . $year . '-' . strtoupper(bin2hex(random_bytes(3)));
}

function get_months(PDO $pdo): array {
    return $pdo->query('SELECT month_key, label_en, label_si, sort_order FROM months ORDER BY sort_order ASC')->fetchAll();
}

function current_user(PDO $pdo): ?array {
    $token = $_COOKIE[SESSION_COOKIE] ?? '';
    if ($token === '') return null;
    $stmt = $pdo->prepare('
        SELECT u.*, s.expires_at
        FROM sessions s
        JOIN users u ON u.id = s.user_id
        WHERE s.token = ?
    ');
    $stmt->execute([$token]);
    $row = $stmt->fetch();
    if (!$row) return null;
    if (($row['expires_at'] ?? '') < utc_now()) {
        $pdo->prepare('DELETE FROM sessions WHERE token = ?')->execute([$token]);
        return null;
    }
    if (!$row['is_active']) return null;
    return $row;
}

function require_auth(PDO $pdo, ?string $role = null): array {
    $u = current_user($pdo);
    if (!$u) send_json(401, ['error' => 'Please sign in first.']);
    if ($role !== null && $u['role'] !== $role) send_json(403, ['error' => 'Access denied.']);
    return $u;
}

function create_session(PDO $pdo, int $userId): void {
    $token = bin2hex(random_bytes(32));
    $expires = gmdate('Y-m-d\TH:i:s\Z', time() + SESSION_DAYS * 86400);
    $pdo->prepare('INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)')
        ->execute([$token, $userId, $expires]);
    set_session_cookie($token, SESSION_DAYS * 86400);
}

function guess_mime(string $filename): string {
    $ext = strtolower(pathinfo($filename, PATHINFO_EXTENSION));
    return match ($ext) {
        'png' => 'image/png',
        'jpg', 'jpeg' => 'image/jpeg',
        'webp' => 'image/webp',
        'gif' => 'image/gif',
        'pdf' => 'application/pdf',
        'txt' => 'text/plain',
        'zip' => 'application/zip',
        'doc' => 'application/msword',
        'docx' => 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'ppt' => 'application/vnd.ms-powerpoint',
        'pptx' => 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        default => 'application/octet-stream',
    };
}

function stream_private_file(string $absPath, string $downloadName, bool $asAttachment = false): never {
    if (!is_file($absPath)) send_json(404, ['error' => 'File not found on server.']);
    $mime = guess_mime($downloadName);
    $disp = $asAttachment ? 'attachment' : 'inline';
    $safeName = preg_replace('/[^A-Za-z0-9._ -]/', '_', $downloadName);
    http_response_code(200);
    header('Content-Type: ' . $mime);
    header('Content-Length: ' . (string)filesize($absPath));
    header("Content-Disposition: {$disp}; filename=\"{$safeName}\"");
    header('Cache-Control: private, no-store');
    header('X-Content-Type-Options: nosniff');
    readfile($absPath);
    exit;
}

function resolve_safe_path(string $baseDir, string $relPath): ?string {
    $baseReal = realpath($baseDir);
    $targetReal = realpath($baseDir . '/' . ltrim($relPath, '/'));
    if ($baseReal === false || $targetReal === false) return null;
    if (!str_starts_with($targetReal, $baseReal . DIRECTORY_SEPARATOR)) return null;
    return $targetReal;
}

// ============================================================================
// GOOGLE SHEETS 2-WAY SYNC HELPERS (ZERO DUPLICATES + PASSWORD COLUMN)
// ============================================================================
function get_sync_settings(PDO $pdo): array {
    $row = $pdo->query('SELECT * FROM sync_settings WHERE id = 1')->fetch();
    if (!$row) {
        $sec = 'afk_' . bin2hex(random_bytes(16));
        $pdo->prepare("INSERT OR IGNORE INTO sync_settings (id, sheet_url, webhook_url, sync_secret, last_sync_at, last_sync_note) VALUES (1, '', '', ?, '', '')")->execute([$sec]);
        $row = $pdo->query('SELECT * FROM sync_settings WHERE id = 1')->fetch();
    }
    return $row ?: ['sheet_url' => '', 'webhook_url' => '', 'sync_secret' => '', 'last_sync_at' => '', 'last_sync_note' => ''];
}

function require_sync_auth(PDO $pdo, array $body = []): void {
    $u = current_user($pdo);
    if ($u && $u['role'] === 'admin') return;
    $cfg = get_sync_settings($pdo);
    $expected = (string)($cfg['sync_secret'] ?? '');
    $provided = trim((string)($_SERVER['HTTP_X_SYNC_SECRET'] ?? ($body['secret'] ?? ($_GET['secret'] ?? ''))));
    if ($expected === '' || $provided === '' || !hash_equals($expected, $provided)) {
        send_json(401, ['error' => 'Invalid or missing sync secret.']);
    }
}

function normalize_grade_input(string $raw): string {
    $s = strtolower(trim($raw));
    if (in_array($s, VALID_GRADES, true)) return $s;
    if (preg_match('/\b11\b|grade[\s\-_]*11/', $s)) return 'grade-11';
    if (preg_match('/\b10\b|grade[\s\-_]*10/', $s)) return 'grade-10';
    if (preg_match('/\b9\b|grade[\s\-_]*9/', $s)) return 'grade-9';
    if (preg_match('/\b8\b|grade[\s\-_]*8/', $s)) return 'grade-8';
    if (preg_match('/\b7\b|grade[\s\-_]*7/', $s)) return 'grade-7';
    if (preg_match('/\b6\b|grade[\s\-_]*6/', $s)) return 'grade-6';
    if (preg_match('/10[\s\-–]+11|o\/l|ol/', $s)) return 'grade-10-11';
    if (preg_match('/8[\s\-–]+9/', $s)) return 'grade-8-9';
    if (preg_match('/6[\s\-–]+7/', $s)) return 'grade-6-7';
    return 'unassigned';
}

function normalize_payment_input(string $raw): string {
    $s = strtolower(trim($raw));
    if (in_array($s, ['paid', 'yes', 'done', 'completed', '1', 'true'], true)) return 'paid';
    if (in_array($s, ['pending', 'slip', 'verifying'], true)) return 'pending';
    return 'unpaid';
}

function build_student_sync_payload(PDO $pdo, array $uRow, ?string $overridePlainPw = null): array {
    $pStmt = $pdo->prepare("SELECT status FROM payments WHERE student_id = ? AND month_key = 'month-01'");
    $pStmt->execute([(int)$uRow['id']]);
    $payStatus = (string)($pStmt->fetchColumn() ?: 'unpaid');
    $pw = $overridePlainPw !== null && $overridePlainPw !== ''
        ? $overridePlainPw
        : (string)($uRow['portal_password'] ?? '');
    return [
        'id' => (int)$uRow['id'],
        'student_code' => (string)$uRow['student_code'],
        'full_name' => (string)$uRow['full_name'],
        'email' => strtolower((string)$uRow['email']),
        'password' => $pw,
        'grade_group' => format_grade_for_sheet((string)$uRow['grade_group']),
        'parent_name' => (string)($uRow['parent_name'] ?? ''),
        'phone' => (string)($uRow['phone'] ?? ''),
        'district' => (string)($uRow['district'] ?? ''),
        'address' => (string)($uRow['address'] ?? ''),
        'batch_label' => (string)($uRow['batch_label'] ?? '2026 Batch 01'),
        'payment_status' => $payStatus,
        'is_active' => (bool)$uRow['is_active'],
        'created_at' => (string)($uRow['created_at'] ?? ''),
    ];
}

function post_to_sheet_webhook(PDO $pdo, array $payload): array {
    $cfg = get_sync_settings($pdo);
    $url = trim((string)($cfg['webhook_url'] ?? ''));
    if ($url === '' || !preg_match('#^https://#i', $url)) {
        return ['skipped' => true, 'reason' => 'No Google Sheet webhook URL configured yet'];
    }
    $payload['secret'] = (string)$cfg['sync_secret'];
    $payload['source'] = 'lms';
    $json = json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

    $respBody = '';
    $httpCode = 0;
    $errMsg = '';

    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => $json,
            CURLOPT_HTTPHEADER => ['Content-Type: application/json; charset=utf-8'],
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_MAXREDIRS => 5,
            CURLOPT_CONNECTTIMEOUT => 5,
            CURLOPT_TIMEOUT => 10,
            CURLOPT_SSL_VERIFYPEER => true,
        ]);
        $out = curl_exec($ch);
        $httpCode = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
        if ($out === false) {
            $errMsg = curl_error($ch);
        } else {
            $respBody = (string)$out;
        }
        curl_close($ch);
    } else {
        $ctx = stream_context_create([
            'http' => [
                'method' => 'POST',
                'header' => "Content-Type: application/json; charset=utf-8\r\n",
                'content' => $json,
                'timeout' => 10,
                'ignore_errors' => true,
            ],
        ]);
        $out = @file_get_contents($url, false, $ctx);
        if ($out === false) {
            $errMsg = 'HTTP request failed';
        } else {
            $respBody = (string)$out;
            $httpCode = 200;
        }
    }

    $ok = ($errMsg === '' && $httpCode >= 200 && $httpCode < 400);
    $note = $ok ? 'Synced to Google Sheet' : ('Sheet push warning: ' . ($errMsg ?: "HTTP {$httpCode}"));
    $pdo->prepare('UPDATE sync_settings SET last_sync_at = ?, last_sync_note = ? WHERE id = 1')
        ->execute([utc_now(), mb_substr($note, 0, 180)]);

    return ['ok' => $ok, 'http_code' => $httpCode, 'error' => $errMsg, 'response' => json_decode($respBody, true) ?: $respBody];
}

function push_student_to_sheet(PDO $pdo, array $uRow, string $action = 'upsert', ?string $plainPw = null): void {
    try {
        post_to_sheet_webhook($pdo, [
            'action' => $action,
            'student' => build_student_sync_payload($pdo, $uRow, $plainPw),
        ]);
    } catch (Throwable $e) {
        // Never block LMS operation if Sheet webhook fails temporarily
    }
}

function upsert_student_from_sheet_row(PDO $pdo, array $item, array &$seenEmails): array {
    $rowIndex = isset($item['row_index']) ? (int)$item['row_index'] : null;
    $studentCode = strtoupper(trim((string)($item['student_code'] ?? '')));
    $fullName = trim((string)($item['full_name'] ?? ''));
    $email = strtolower(trim((string)($item['email'] ?? '')));
    $rawPassword = trim((string)($item['password'] ?? ''));
    $grade = normalize_grade_input((string)($item['grade_group'] ?? ''));
    $parentName = mb_substr(trim((string)($item['parent_name'] ?? '')), 0, 120);
    $phone = mb_substr(trim((string)($item['phone'] ?? '')), 0, 40);
    $district = mb_substr(trim((string)($item['district'] ?? '')), 0, 60);
    $address = mb_substr(trim((string)($item['address'] ?? '')), 0, 240);
    $batch = mb_substr(trim((string)($item['batch_label'] ?? '2026 Batch 01')), 0, 60) ?: '2026 Batch 01';
    $payRaw = trim((string)($item['payment_status'] ?? ''));
    $hasPayField = ($payRaw !== '');
    $payStatus = normalize_payment_input($payRaw);
    $activeRaw = strtolower(trim((string)($item['is_active'] ?? 'active')));
    $isActive = !in_array($activeRaw, ['0', 'false', 'paused', 'inactive', 'no'], true) ? 1 : 0;

    if ($email === '' || !str_contains($email, '@')) {
        return ['row_index' => $rowIndex, 'status' => 'error', 'message' => 'Valid email is required'];
    }
    if (mb_strlen($fullName) < 2) {
        return ['row_index' => $rowIndex, 'status' => 'error', 'message' => 'Student Full Name is required'];
    }

    // Strict in-sheet duplicate prevention (case-insensitive email)
    if (isset($seenEmails[$email])) {
        return [
            'row_index' => $rowIndex,
            'status' => 'duplicate_skipped',
            'email' => $email,
            'message' => 'Duplicate email in sheet (already synced on row ' . $seenEmails[$email] . ') — skipped',
        ];
    }
    $seenEmails[$email] = $rowIndex ?: 1;

    // Look up existing user by LOWER(email) first, then UPPER(student_code)
    $stmt = $pdo->prepare('SELECT * FROM users WHERE LOWER(email) = ? LIMIT 1');
    $stmt->execute([$email]);
    $existing = $stmt->fetch();

    if (!$existing && $studentCode !== '') {
        $stmt2 = $pdo->prepare('SELECT * FROM users WHERE UPPER(student_code) = ? LIMIT 1');
        $stmt2->execute([$studentCode]);
        $byCode = $stmt2->fetch();
        if ($byCode && $byCode['role'] === 'student') {
            $existing = $byCode;
        }
    }

    $now = utc_now();

    if ($existing) {
        if ($existing['role'] === 'admin') {
            return ['row_index' => $rowIndex, 'status' => 'duplicate_skipped', 'email' => $email, 'message' => 'Reserved admin email — skipped'];
        }
        $sid = (int)$existing['id'];
        // Prevent hijacking another student's email if matched by student_code
        if (strtolower((string)$existing['email']) !== $email) {
            $dupChk = $pdo->prepare('SELECT id FROM users WHERE LOWER(email) = ? AND id != ?');
            $dupChk->execute([$email, $sid]);
            if ($dupChk->fetch()) {
                return ['row_index' => $rowIndex, 'status' => 'duplicate_skipped', 'email' => $email, 'message' => 'Duplicate email belongs to another student — skipped'];
            }
        }

        $effectivePw = (string)($existing['portal_password'] ?? '');
        $updatePw = ($rawPassword !== '' && !str_starts_with($rawPassword, '••') && strlen($rawPassword) >= 6);
        if ($updatePw) {
            $effectivePw = $rawPassword;
            $pdo->prepare('UPDATE users SET full_name=?, parent_name=?, email=?, phone=?, address=?, district=?, grade_group=?, batch_label=?, is_active=?, password_hash=?, portal_password=? WHERE id=?')
                ->execute([$fullName, $parentName, $email, $phone, $address, $district, $grade, $batch, $isActive, hash_pw($rawPassword), $rawPassword, $sid]);
        } else {
            $pdo->prepare('UPDATE users SET full_name=?, parent_name=?, email=?, phone=?, address=?, district=?, grade_group=?, batch_label=?, is_active=? WHERE id=?')
                ->execute([$fullName, $parentName, $email, $phone, $address, $district, $grade, $batch, $isActive, $sid]);
        }

        if ($hasPayField) {
            $paidAt = $payStatus === 'paid' ? $now : '';
            $deliv = $payStatus === 'paid' ? 'preparing' : 'not_sent';
            $pdo->prepare("
                INSERT INTO payments (student_id, month_key, status, amount_note, paid_at, delivery_status, updated_at)
                VALUES (?, 'month-01', ?, 'Synced from Google Sheet', ?, ?, ?)
                ON CONFLICT(student_id, month_key) DO UPDATE SET
                    status = excluded.status,
                    paid_at = CASE WHEN excluded.status = 'paid' THEN COALESCE(NULLIF(payments.paid_at, ''), excluded.paid_at) ELSE '' END,
                    delivery_status = CASE WHEN excluded.status = 'paid' AND payments.delivery_status = 'not_sent' THEN 'preparing' WHEN excluded.status != 'paid' THEN 'not_sent' ELSE payments.delivery_status END,
                    updated_at = excluded.updated_at
            ")->execute([$sid, $payStatus, $paidAt, $deliv, $now]);
        }

        return [
            'row_index' => $rowIndex,
            'status' => 'updated',
            'id' => $sid,
            'student_code' => (string)$existing['student_code'],
            'email' => $email,
            'password' => $effectivePw,
            'grade_group' => format_grade_for_sheet($grade),
            'payment_status' => $hasPayField ? $payStatus : 'unpaid',
            'message' => 'Updated existing student (no duplicate)',
        ];
    }

    // Create brand-new student from Sheet
    if ($rawPassword !== '' && strlen($rawPassword) < 6) {
        return ['row_index' => $rowIndex, 'status' => 'error', 'email' => $email, 'message' => 'Password must be at least 6 characters'];
    }
    if ($rawPassword !== '') {
        $finalPw = $rawPassword;
    } else {
        $firstToken = preg_replace('/[^a-z0-9]/i', '', explode(' ', trim($fullName))[0] ?? 'student');
        $firstLower = strtolower($firstToken ?: 'student');
        $rawGradeStr = (string)($item['grade_group'] ?? '');
        if (preg_match('/\b(11|10|9|8|7|6)\b/', $rawGradeStr, $gm)) {
            $gradeNum = $gm[1];
        } else {
            $gradeNum = match ($grade) {
                'grade-6', 'grade-6-7' => '6',
                'grade-7' => '7',
                'grade-8', 'grade-8-9' => '8',
                'grade-9' => '9',
                'grade-10', 'grade-10-11' => '10',
                'grade-11' => '11',
                default => '6',
            };
        }
        $finalPw = 'ICTAI' . $firstLower . '@' . $gradeNum;
    }
    $code = ($studentCode !== '' && preg_match('/^[A-Z0-9-]{4,24}$/', $studentCode)) ? $studentCode : generate_student_code($pdo);
    $codeChk = $pdo->prepare('SELECT 1 FROM users WHERE UPPER(student_code) = ?');
    $codeChk->execute([$code]);
    if ($codeChk->fetch()) {
        $code = generate_student_code($pdo);
    }

    $pdo->prepare("
        INSERT INTO users (student_code, role, full_name, parent_name, email, phone, address, district, grade_group, batch_label, password_hash, portal_password, is_active, created_at)
        VALUES (?, 'student', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ")->execute([$code, $fullName, $parentName, $email, $phone, $address, $district, $grade, $batch, hash_pw($finalPw), $finalPw, $isActive, $now]);
    $sid = (int)$pdo->lastInsertId();

    $paidAt = $payStatus === 'paid' ? $now : '';
    $deliv = $payStatus === 'paid' ? 'preparing' : 'not_sent';
    $pdo->prepare("
        INSERT OR IGNORE INTO payments (student_id, month_key, status, amount_note, paid_at, delivery_status, updated_at)
        VALUES (?, 'month-01', ?, 'Synced from Google Sheet', ?, ?, ?)
    ")->execute([$sid, $payStatus, $paidAt, $deliv, $now]);

    return [
        'row_index' => $rowIndex,
        'status' => 'created',
        'id' => $sid,
        'student_code' => $code,
        'email' => $email,
        'password' => $finalPw,
        'grade_group' => $grade,
        'payment_status' => $payStatus,
        'message' => 'Created in LMS',
    ];
}

// ============================================================================
// ROUTER
// ============================================================================
$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
$uri = $_SERVER['REQUEST_URI'] ?? '/';
$path = rawurldecode(parse_url($uri, PHP_URL_PATH) ?: '/');
$path = rtrim($path, '/') ?: '/';

try {
    $pdo = get_db();

    // ---------------------- GET ROUTES ----------------------
    if ($method === 'GET') {
        if ($path === '/api/me') {
            $u = current_user($pdo);
            send_json(200, [
                'user' => $u ? serialize_user($u) : null,
                'months' => get_months($pdo),
            ]);
        }

        if ($path === '/api/books/download') {
            $u = require_auth($pdo);
            $bookId = trim((string)($_GET['id'] ?? ''));
            $monthKey = trim((string)($_GET['month'] ?? 'month-01'));
            $reqGrade = trim((string)($_GET['grade'] ?? ''));
            $subject = strtolower(trim((string)($_GET['subject'] ?? 'ai')));
            if (!in_array($subject, VALID_SUBJECTS, true)) $subject = 'ai';
            $grade = $u['role'] === 'admin' ? ($reqGrade ?: 'grade-6-7') : $u['grade_group'];

            $book = null;
            if ($bookId !== '') {
                foreach (ACTIVITY_BOOKS as $b) {
                    if (($b['id'] ?? '') === $bookId) {
                        $book = $b;
                        break;
                    }
                }
            } else {
                foreach (ACTIVITY_BOOKS as $b) {
                    if ($b['month_key'] === $monthKey && $b['grade_group'] === $grade && ($b['subject'] ?? 'ai') === $subject) {
                        $book = $b;
                        break;
                    }
                }
            }
            if (!$book) send_json(404, ['error' => 'Activity book not found for this grade, subject, and month.']);
            if ($u['role'] !== 'admin' && $grade !== 'unassigned' && !student_matches_target_grade($grade, $book['grade_group'])) {
                send_json(403, ['error' => 'This activity book belongs to another grade.']);
            }

            if ($u['role'] !== 'admin' && $book['month_key'] !== 'month-01') {
                $stmt = $pdo->prepare('SELECT status FROM payments WHERE student_id = ? AND month_key = ?');
                $stmt->execute([$u['id'], $book['month_key']]);
                $st = $stmt->fetchColumn() ?: 'unpaid';
                if ($st !== 'paid') {
                    send_json(403, ['error' => 'Please complete your monthly fee payment to unlock the Activity Book PDF.']);
                }
            }

            $fp = BOOKS_DIR . '/' . $book['filename'];
            if (!is_file($fp)) {
                send_json(404, ['error' => 'Activity book PDF has not been uploaded to data/books/ on the server yet.']);
            }
            stream_private_file($fp, $book['download_name'], true);
        }

        if (preg_match('#^/api/payments/slip/(\d+)/([A-Za-z0-9_-]+)$#', $path, $m)) {
            $u = require_auth($pdo);
            $sid = (int)$m[1];
            $mkey = $m[2];
            if ($u['role'] !== 'admin' && (int)$u['id'] !== $sid) {
                send_json(403, ['error' => 'Access denied.']);
            }
            $stmt = $pdo->prepare('SELECT slip_path, slip_name FROM payments WHERE student_id = ? AND month_key = ?');
            $stmt->execute([$sid, $mkey]);
            $row = $stmt->fetch();
            if (!$row || empty($row['slip_path'])) {
                send_json(404, ['error' => 'Bank slip not found.']);
            }
            $fp = resolve_safe_path(SLIPS_DIR, $row['slip_path']);
            if (!$fp) send_json(404, ['error' => 'Bank slip file missing.']);
            stream_private_file($fp, $row['slip_name'] ?: basename($fp), false);
        }

        if (preg_match('#^/api/submissions/file/(\d+)/(\d+)$#', $path, $m)) {
            $u = require_auth($pdo);
            $subId = (int)$m[1];
            $attIdx = (int)$m[2];
            $stmt = $pdo->prepare('SELECT student_id, attachments_json FROM submissions WHERE id = ?');
            $stmt->execute([$subId]);
            $row = $stmt->fetch();
            if (!$row) send_json(404, ['error' => 'Submission not found.']);
            if ($u['role'] !== 'admin' && (int)$row['student_id'] !== (int)$u['id']) {
                send_json(403, ['error' => 'Access denied.']);
            }
            $atts = json_decode($row['attachments_json'] ?: '[]', true) ?: [];
            if (!isset($atts[$attIdx])) send_json(404, ['error' => 'Attachment not found.']);
            $att = $atts[$attIdx];
            $fp = resolve_safe_path(SUBMISSIONS_DIR, $att['stored_path'] ?? '');
            if (!$fp) send_json(404, ['error' => 'Attachment file missing.']);
            stream_private_file($fp, $att['name'] ?? basename($fp), false);
        }

        if ($path === '/api/admin/students-csv') {
            require_auth($pdo, 'admin');
            $rows = $pdo->query("SELECT * FROM users WHERE role = 'student' ORDER BY id ASC")->fetchAll();
            http_response_code(200);
            header('Content-Type: text/csv; charset=utf-8');
            header('Content-Disposition: attachment; filename="AI_for_Kids_Students.csv"');
            header('Cache-Control: no-store');
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF");
            fputcsv($out, ['Student ID', 'Full Name', 'Email (Unique)', 'Password', 'Grade', 'Parent Name', 'Phone / WhatsApp', 'District', 'Address', 'Batch', 'Payment Status (Month 01)', 'Account Status']);
            foreach ($rows as $r) {
                $p = build_student_sync_payload($pdo, $r);
                fputcsv($out, [
                    $p['student_code'], $p['full_name'], $p['email'], $p['password'],
                    $p['grade_group'], $p['parent_name'], $p['phone'], $p['district'],
                    $p['address'], $p['batch_label'], $p['payment_status'],
                    $p['is_active'] ? 'Active' : 'Paused',
                ]);
            }
            fclose($out);
            exit;
        }

        if ($path === '/api/admin/sheet-sync') {
            require_auth($pdo, 'admin');
            send_json(200, ['sync' => get_sync_settings($pdo)]);
        }

        if ($path === '/api/sync/export-students') {
            require_sync_auth($pdo);
            $rows = $pdo->query("SELECT * FROM users WHERE role = 'student' ORDER BY id ASC")->fetchAll();
            $out = [];
            foreach ($rows as $r) {
                $out[] = build_student_sync_payload($pdo, $r);
            }
            $pdo->prepare('UPDATE sync_settings SET last_sync_at = ?, last_sync_note = ? WHERE id = 1')
                ->execute([utc_now(), 'Pulled ' . count($out) . ' students to Google Sheet']);
            send_json(200, ['ok' => true, 'count' => count($out), 'students' => $out]);
        }

        if ($path === '/api/admin/courier-csv') {
            require_auth($pdo, 'admin');
            $monthKey = trim((string)($_GET['month'] ?? 'month-01'));
            $stmt = $pdo->prepare("
                SELECT u.student_code, u.full_name, u.parent_name, u.phone, u.grade_group,
                       u.address, u.district, p.delivery_status, p.paid_at
                FROM payments p
                JOIN users u ON u.id = p.student_id
                WHERE p.month_key = ? AND p.status = 'paid' AND u.role = 'student'
                ORDER BY u.grade_group ASC, u.student_code ASC
            ");
            $stmt->execute([$monthKey]);
            $rows = $stmt->fetchAll();

            $safeMonth = preg_replace('/[^A-Za-z0-9_-]/', '', $monthKey) ?: 'month-01';
            http_response_code(200);
            header('Content-Type: text/csv; charset=utf-8');
            header("Content-Disposition: attachment; filename=\"AI_for_Kids_Courier_{$safeMonth}.csv\"");
            header('Cache-Control: no-store');

            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF");
            fputcsv($out, ['Student ID', 'Student Name', 'Parent Name', 'Phone / WhatsApp', 'Book Edition', 'Postal Address', 'District', 'Delivery Status', 'Paid Date']);
            foreach ($rows as $r) {
                $edition = match ($r['grade_group']) {
                    'grade-6-7' => 'Grade 6-7 (AI + ICT Pack)',
                    'grade-8-9' => 'Grade 8-9 (AI + ICT Pack)',
                    'grade-10-11' => 'Grade 10-11 (G.C.E. O/L Pack)',
                    default => 'Unassigned',
                };
                fputcsv($out, [
                    $r['student_code'],
                    $r['full_name'],
                    $r['parent_name'] ?? '',
                    $r['phone'] ?? '',
                    $edition,
                    $r['address'] ?? '',
                    $r['district'] ?? '',
                    $r['delivery_status'] ?: 'preparing',
                    substr((string)($r['paid_at'] ?? ''), 0, 10),
                ]);
            }
            fclose($out);
            exit;
        }

        if ($path === '/api/student/dashboard') {
            $u = require_auth($pdo);
            $months = get_months($pdo);
            $pStmt = $pdo->prepare('SELECT * FROM payments WHERE student_id = ?');
            $pStmt->execute([$u['id']]);
            $payMap = [];
            foreach ($pStmt->fetchAll() as $p) {
                $payMap[$p['month_key']] = $p;
            }

            $grade = $u['grade_group'];
            $isOlGrade = in_array($grade, ['grade-10', 'grade-11', 'grade-10-11'], true);

            $paymentsList = [];
            foreach ($months as $m) {
                $mk = $m['month_key'];
                $pi = $payMap[$mk] ?? null;
                $st = $pi['status'] ?? 'unpaid';
                $isFreeCard = ($isOlGrade && $mk === 'month-01' && $st !== 'paid');
                $hasSlip = !empty($pi['slip_path']);
                $paymentsList[] = [
                    'month_key' => $mk,
                    'label_en' => $m['label_en'],
                    'label_si' => $m['label_si'],
                    'status' => $isFreeCard ? 'free_card' : $st,
                    'is_free_card' => $isFreeCard,
                    'amount_note' => $isFreeCard ? 'Free Card for January (G.C.E. O/L Offer)' : ($pi['amount_note'] ?? ''),
                    'paid_at' => $pi['paid_at'] ?? '',
                    'delivery_status' => $pi['delivery_status'] ?? ($st === 'paid' ? 'preparing' : 'not_sent'),
                    'has_slip' => $hasSlip,
                    'slip_name' => $pi['slip_name'] ?? '',
                    'slip_url' => $hasSlip ? "/api/payments/slip/{$u['id']}/{$mk}" : null,
                    'updated_at' => $pi['updated_at'] ?? '',
                ];
            }

            $aiGroup = ai_group_for_grade($grade);
            $recStmt = $pdo->prepare("
                SELECT r.*, m.label_en AS month_label_en, m.label_si AS month_label_si, m.sort_order
                FROM recordings r
                JOIN months m ON m.month_key = r.month_key
                WHERE r.grade_group = 'all'
                   OR (? != 'unassigned' AND (r.grade_group = ? OR r.grade_group = ?))
                ORDER BY m.sort_order ASC, r.recorded_date DESC, r.id DESC
            ");
            $recStmt->execute([$grade, $grade, $aiGroup]);
            $recordingsOut = [];
            foreach ($recStmt->fetchAll() as $r) {
                $pSt = $payMap[$r['month_key']]['status'] ?? 'unpaid';
                $isJanFreeOl = ($isOlGrade && $r['month_key'] === 'month-01');
                $unlocked = ($pSt === 'paid') || $isJanFreeOl || ($u['role'] === 'admin');
                $recordingsOut[] = [
                    'id' => (int)$r['id'],
                    'title' => $r['title'],
                    'description' => $r['description'],
                    'grade_group' => $r['grade_group'],
                    'subject' => ($r['subject'] ?? 'ai') ?: 'ai',
                    'month_key' => $r['month_key'],
                    'month_label_en' => $r['month_label_en'],
                    'month_label_si' => $r['month_label_si'],
                    'week_label' => $r['week_label'],
                    'recorded_date' => $r['recorded_date'],
                    'is_free' => $isJanFreeOl,
                    'payment_status' => $isJanFreeOl && $pSt !== 'paid' ? 'free_card' : $pSt,
                    'locked' => !$unlocked,
                    'youtube_id' => $unlocked ? $r['youtube_id'] : null,
                    'youtube_url' => null,
                ];
            }

            $booksOut = [];
            foreach (ACTIVITY_BOOKS as $b) {
                if (!student_matches_book($u, $b)) continue;
                $pi = $payMap[$b['month_key']] ?? null;
                $pSt = $pi['status'] ?? 'unpaid';
                $unlocked = ($b['month_key'] === 'month-01') || ($pSt === 'paid') || ($u['role'] === 'admin');
                $fp = BOOKS_DIR . '/' . $b['filename'];
                $available = is_file($fp);
                $sizeMb = $available ? round(filesize($fp) / (1024 * 1024), 1) : 0;
                $subj = $b['subject'] ?? 'ai';
                $booksOut[] = [
                    'id' => $b['id'],
                    'month_key' => $b['month_key'],
                    'grade_group' => $b['grade_group'],
                    'grade_num' => $b['grade_num'],
                    'medium' => $b['medium'],
                    'short_label' => $b['short_label'],
                    'subject' => $subj,
                    'title_en' => $b['title_en'],
                    'title_si' => $b['title_si'],
                    'cover' => $b['cover'],
                    'pages' => $b['pages'],
                    'available' => $available,
                    'size_mb' => $sizeMb,
                    'payment_status' => ($isOlGrade && $b['month_key'] === 'month-01' && $pSt !== 'paid') ? 'free_card' : $pSt,
                    'delivery_status' => $pi['delivery_status'] ?? ($pSt === 'paid' ? 'preparing' : 'not_sent'),
                    'locked' => !$unlocked,
                    'download_url' => ($unlocked && $available) ? "/api/books/download?id={$b['id']}" : null,
                ];
            }

            $subStmt = $pdo->prepare('
                SELECT s.*, m.label_en AS month_label_en, m.label_si AS month_label_si
                FROM submissions s
                LEFT JOIN months m ON m.month_key = s.month_key
                WHERE s.student_id = ?
                ORDER BY s.created_at DESC, s.id DESC
            ');
            $subStmt->execute([$u['id']]);
            $submissionsOut = [];
            foreach ($subStmt->fetchAll() as $sr) {
                $atts = json_decode($sr['attachments_json'] ?: '[]', true) ?: [];
                $attsOut = [];
                foreach ($atts as $idx => $a) {
                    $attsOut[] = [
                        'name' => $a['name'] ?? 'file',
                        'mime' => $a['mime'] ?? '',
                        'size' => (int)($a['size'] ?? 0),
                        'url' => "/api/submissions/file/{$sr['id']}/{$idx}",
                    ];
                }
                $submissionsOut[] = [
                    'id' => (int)$sr['id'],
                    'month_key' => $sr['month_key'],
                    'month_label_en' => $sr['month_label_en'] ?: $sr['month_key'],
                    'month_label_si' => $sr['month_label_si'] ?: $sr['month_key'],
                    'activity_number' => $sr['activity_number'],
                    'title' => $sr['title'],
                    'notes' => $sr['notes'],
                    'status' => $sr['status'],
                    'teacher_feedback' => $sr['teacher_feedback'],
                    'attachments' => $attsOut,
                    'created_at' => $sr['created_at'],
                ];
            }

            $liveClass = null;
            $liveClasses = [];
            if ($grade !== 'unassigned') {
                $hasPaidAny = false;
                foreach ($payMap as $pv) {
                    if (($pv['status'] ?? '') === 'paid') { $hasPaidAny = true; break; }
                }
                $isUnlocked = $hasPaidAny || $isOlGrade || ($u['role'] === 'admin');
                $isFreeCardLive = ($isOlGrade && !$hasPaidAny);
                $targetGrades = array_values(array_unique(array_filter([$grade, $aiGroup], fn($g) => $g !== 'unassigned')));
                foreach ($targetGrades as $tg) {
                    $llStmt = $pdo->prepare('SELECT * FROM live_links WHERE grade_group = ?');
                    $llStmt->execute([$tg]);
                    $lrow = $llStmt->fetch();
                    if ($lrow) {
                        $liveClasses[] = [
                            'grade_group' => $tg,
                            'subject' => in_array($tg, ['grade-6-7', 'grade-8-9', 'grade-10-11'], true) ? 'ai' : 'ict',
                            'session_label' => $lrow['session_label'],
                            'schedule_note' => $lrow['schedule_note'],
                            'has_link' => !empty($lrow['meeting_url']),
                            'unlocked' => $isUnlocked,
                            'locked' => !$isUnlocked,
                            'is_free_card' => $isFreeCardLive,
                            'meeting_url' => $isUnlocked ? ($lrow['meeting_url'] ?: null) : null,
                            'updated_at' => $lrow['updated_at'],
                        ];
                    }
                }
                if (!empty($liveClasses)) {
                    $liveClass = $liveClasses[0];
                }
            }

            send_json(200, [
                'user' => serialize_user($u),
                'payments' => $paymentsList,
                'books' => $booksOut,
                'recordings' => $recordingsOut,
                'submissions' => $submissionsOut,
                'live_class' => $liveClass,
                'live_classes' => $liveClasses,
            ]);
        }

        if ($path === '/api/admin/overview') {
            $admin = require_auth($pdo, 'admin');
            $selectedMonth = trim((string)($_GET['month'] ?? 'month-01'));
            $months = get_months($pdo);
            $validKeys = array_column($months, 'month_key');
            if (!in_array($selectedMonth, $validKeys, true)) $selectedMonth = 'month-01';

            $students = $pdo->query("SELECT * FROM users WHERE role = 'student' ORDER BY created_at DESC, id DESC")->fetchAll();
            $payByStu = [];
            foreach ($pdo->query('SELECT * FROM payments')->fetchAll() as $p) {
                $hasSlip = !empty($p['slip_path']);
                $payByStu[(int)$p['student_id']][$p['month_key']] = [
                    'status' => $p['status'],
                    'amount_note' => $p['amount_note'] ?? '',
                    'paid_at' => $p['paid_at'] ?? '',
                    'delivery_status' => $p['delivery_status'] ?: ($p['status'] === 'paid' ? 'preparing' : 'not_sent'),
                    'has_slip' => $hasSlip,
                    'slip_name' => $p['slip_name'] ?? '',
                    'slip_url' => $hasSlip ? "/api/payments/slip/{$p['student_id']}/{$p['month_key']}" : null,
                    'updated_at' => $p['updated_at'] ?? '',
                ];
            }

            $counts = [
                'total_students' => count($students),
                'grade_6_7' => 0,
                'grade_8_9' => 0,
                'grade_10_11' => 0,
                'unassigned' => 0,
                'paid_month' => 0,
                'pending_month' => 0,
                'unpaid_month' => 0,
            ];
            $studentsOut = [];
            foreach ($students as $s) {
                $sd = serialize_user($s);
                $sp = $payByStu[(int)$s['id']] ?? [];
                $sd['payments'] = (object)$sp;
                $studentsOut[] = $sd;
                if (in_array($s['grade_group'], ['grade-6', 'grade-7', 'grade-6-7'], true)) $counts['grade_6_7']++;
                elseif (in_array($s['grade_group'], ['grade-8', 'grade-9', 'grade-8-9'], true)) $counts['grade_8_9']++;
                elseif (in_array($s['grade_group'], ['grade-10', 'grade-11', 'grade-10-11'], true)) $counts['grade_10_11']++;
                else $counts['unassigned']++;
                $st = $sp[$selectedMonth]['status'] ?? 'unpaid';
                if ($st === 'paid') $counts['paid_month']++;
                elseif ($st === 'pending') $counts['pending_month']++;
                else $counts['unpaid_month']++;
            }

            $recs = $pdo->query('
                SELECT r.*, m.label_en AS month_label_en, m.label_si AS month_label_si
                FROM recordings r
                JOIN months m ON m.month_key = r.month_key
                ORDER BY m.sort_order ASC, r.recorded_date DESC, r.id DESC
            ')->fetchAll();
            foreach ($recs as &$r) {
                $r['id'] = (int)$r['id'];
                $r['is_free'] = (bool)$r['is_free'];
                $r['subject'] = ($r['subject'] ?? 'ai') ?: 'ai';
            }
            unset($r);
            $counts['total_recordings'] = count($recs);

            $subsRaw = $pdo->query('
                SELECT s.*, u.full_name AS student_name, u.student_code, u.grade_group,
                       m.label_en AS month_label_en, m.label_si AS month_label_si
                FROM submissions s
                JOIN users u ON u.id = s.student_id
                LEFT JOIN months m ON m.month_key = s.month_key
                ORDER BY CASE WHEN s.status = \'submitted\' THEN 0 ELSE 1 END, s.created_at DESC, s.id DESC
            ')->fetchAll();
            $subsOut = [];
            $pendingSubs = 0;
            foreach ($subsRaw as $sr) {
                if ($sr['status'] === 'submitted') $pendingSubs++;
                $atts = json_decode($sr['attachments_json'] ?: '[]', true) ?: [];
                $attsOut = [];
                foreach ($atts as $idx => $a) {
                    $attsOut[] = [
                        'name' => $a['name'] ?? 'file',
                        'mime' => $a['mime'] ?? '',
                        'size' => (int)($a['size'] ?? 0),
                        'url' => "/api/submissions/file/{$sr['id']}/{$idx}",
                    ];
                }
                $subsOut[] = [
                    'id' => (int)$sr['id'],
                    'student_id' => (int)$sr['student_id'],
                    'student_name' => $sr['student_name'],
                    'student_code' => $sr['student_code'],
                    'grade_group' => $sr['grade_group'],
                    'month_key' => $sr['month_key'],
                    'month_label_en' => $sr['month_label_en'] ?: $sr['month_key'],
                    'month_label_si' => $sr['month_label_si'] ?: $sr['month_key'],
                    'activity_number' => $sr['activity_number'],
                    'title' => $sr['title'],
                    'notes' => $sr['notes'],
                    'status' => $sr['status'],
                    'teacher_feedback' => $sr['teacher_feedback'],
                    'attachments' => $attsOut,
                    'created_at' => $sr['created_at'],
                ];
            }
            $counts['pending_submissions'] = $pendingSubs;
            $counts['total_submissions'] = count($subsOut);

            $booksAdmin = [];
            foreach (ACTIVITY_BOOKS as $b) {
                $fp = BOOKS_DIR . '/' . $b['filename'];
                $avail = is_file($fp);
                $subj = $b['subject'] ?? 'ai';
                $booksAdmin[] = [
                    'id' => $b['id'],
                    'month_key' => $b['month_key'],
                    'grade_group' => $b['grade_group'],
                    'grade_num' => $b['grade_num'],
                    'medium' => $b['medium'],
                    'short_label' => $b['short_label'],
                    'subject' => $subj,
                    'title_en' => $b['title_en'],
                    'pages' => $b['pages'],
                    'available' => $avail,
                    'size_mb' => $avail ? round(filesize($fp) / (1024 * 1024), 1) : 0,
                    'download_url' => $avail ? "/api/books/download?id={$b['id']}" : null,
                ];
            }

            $liveLinks = $pdo->query('SELECT * FROM live_links ORDER BY grade_group ASC')->fetchAll();
            $syncCfg = get_sync_settings($pdo);

            send_json(200, [
                'admin' => serialize_user($admin),
                'selected_month' => $selectedMonth,
                'counts' => $counts,
                'months' => $months,
                'books' => $booksAdmin,
                'students' => $studentsOut,
                'recordings' => $recs,
                'submissions' => $subsOut,
                'live_links' => $liveLinks,
                'sheet_sync' => $syncCfg,
            ]);
        }

        send_json(404, ['error' => 'API route not found']);
    }

    // ---------------------- POST ROUTES ----------------------
    if ($method === 'POST') {
        $maxBytes = match ($path) {
            '/api/student/submissions' => 20 * 1024 * 1024,
            '/api/student/payment-claim' => 9 * 1024 * 1024,
            default => 262144,
        };
        $body = read_json_body($maxBytes);

        if ($path === '/api/auth/register') {
            $fullName = trim((string)($body['full_name'] ?? ''));
            $parentName = trim((string)($body['parent_name'] ?? ''));
            $email = strtolower(trim((string)($body['email'] ?? '')));
            $phone = trim((string)($body['phone'] ?? ''));
            $address = mb_substr(trim((string)($body['address'] ?? '')), 0, 240);
            $district = mb_substr(trim((string)($body['district'] ?? '')), 0, 60);
            $grade = trim((string)($body['grade_group'] ?? 'unassigned'));
            $password = (string)($body['password'] ?? '');

            if (mb_strlen($fullName) < 2) send_json(400, ['error' => "Please enter the student's full name."]);
            if ($email === '' || !str_contains($email, '@')) send_json(400, ['error' => 'Please enter a valid email address.']);
            if (strlen($phone) < 7) send_json(400, ['error' => 'Please enter a valid WhatsApp / phone number.']);
            if (strlen($password) < 6) send_json(400, ['error' => 'Password must be at least 6 characters.']);
            if (!in_array($grade, VALID_GRADES, true)) $grade = 'unassigned';

            $chk = $pdo->prepare('SELECT id FROM users WHERE email = ?');
            $chk->execute([$email]);
            if ($chk->fetch()) send_json(409, ['error' => 'An account with this email already exists. Please sign in.']);

            $code = generate_student_code($pdo);
            $now = utc_now();
            $pdo->prepare("
                INSERT INTO users (student_code, role, full_name, parent_name, email, phone, address, district, grade_group, batch_label, password_hash, portal_password, is_active, created_at)
                VALUES (?, 'student', ?, ?, ?, ?, ?, ?, ?, '2026 Batch 01', ?, ?, 1, ?)
            ")->execute([$code, $fullName, $parentName, $email, $phone, $address, $district, $grade, hash_pw($password), $password, $now]);
            $uid = (int)$pdo->lastInsertId();
            $pdo->prepare("INSERT OR IGNORE INTO payments (student_id, month_key, status, amount_note, paid_at, updated_at) VALUES (?, 'month-01', 'unpaid', '', '', ?)")
                ->execute([$uid, $now]);

            create_session($pdo, $uid);
            $u = $pdo->query("SELECT * FROM users WHERE id = {$uid}")->fetch();
            push_student_to_sheet($pdo, $u, 'upsert', $password);
            send_json(201, ['user' => serialize_user($u)]);
        }

        if ($path === '/api/auth/login') {
            $identifier = trim((string)($body['email'] ?? $body['username'] ?? $body['phone'] ?? ''));
            $password = (string)($body['password'] ?? '');
            if ($identifier === '' || $password === '') {
                send_json(400, ['error' => 'Email / phone number and password are required.']);
            }

            $u = null;
            $emailTry = strtolower($identifier);
            if (strpos($emailTry, '@') !== false) {
                $stmt = $pdo->prepare('SELECT * FROM users WHERE LOWER(email) = ?');
                $stmt->execute([$emailTry]);
                $cand = $stmt->fetch();
                if ($cand && verify_pw($password, $cand['password_hash'])) {
                    $u = $cand;
                }
            }

            // Phone number login (supports 07X XXX XXXX, +94 7X XXX XXXX, 947XXXXXXXX, 7XXXXXXXX, and shared parent phones)
            if (!$u) {
                $digits = preg_replace('/\D+/', '', $identifier);
                if (strlen($digits) >= 9) {
                    $targetKey = substr($digits, -9);
                    $rows = $pdo->query("SELECT * FROM users WHERE phone IS NOT NULL AND TRIM(phone) != ''")->fetchAll();
                    foreach ($rows as $cand) {
                        $parts = preg_split('/[\/,|]+/', (string)$cand['phone']);
                        $matchedPhone = false;
                        foreach ($parts as $p) {
                            $pd = preg_replace('/\D+/', '', $p);
                            if (strlen($pd) >= 9 && substr($pd, -9) === $targetKey) {
                                $matchedPhone = true;
                                break;
                            }
                        }
                        if ($matchedPhone && verify_pw($password, $cand['password_hash'])) {
                            $u = $cand;
                            break;
                        }
                    }
                }
            }

            // Fallback: exact email match even if non-standard username without @
            if (!$u && strpos($emailTry, '@') === false) {
                $stmt = $pdo->prepare('SELECT * FROM users WHERE LOWER(email) = ?');
                $stmt->execute([$emailTry]);
                $cand = $stmt->fetch();
                if ($cand && verify_pw($password, $cand['password_hash'])) {
                    $u = $cand;
                }
            }

            if (!$u) {
                send_json(401, ['error' => 'Invalid email / phone number or password.']);
            }
            if (!$u['is_active']) {
                send_json(403, ['error' => 'This account is currently paused. Please contact +94 76 141 6114.']);
            }
            create_session($pdo, (int)$u['id']);
            send_json(200, ['user' => serialize_user($u)]);
        }

        if ($path === '/api/auth/logout') {
            $token = $_COOKIE[SESSION_COOKIE] ?? '';
            if ($token !== '') {
                $pdo->prepare('DELETE FROM sessions WHERE token = ?')->execute([$token]);
            }
            set_session_cookie('', 0);
            send_json(200, ['ok' => true]);
        }

        if ($path === '/api/auth/change-password') {
            $u = require_auth($pdo);
            $curPw = (string)($body['current_password'] ?? '');
            $newPw = (string)($body['new_password'] ?? '');
            if (!verify_pw($curPw, $u['password_hash'])) send_json(400, ['error' => 'Current password is incorrect.']);
            if (strlen($newPw) < 6) send_json(400, ['error' => 'New password must be at least 6 characters.']);
            if ($u['role'] === 'student') {
                $pdo->prepare('UPDATE users SET password_hash = ?, portal_password = ? WHERE id = ?')->execute([hash_pw($newPw), $newPw, $u['id']]);
                $upd = $pdo->query("SELECT * FROM users WHERE id = " . (int)$u['id'])->fetch();
                if ($upd) push_student_to_sheet($pdo, $upd, 'upsert', $newPw);
            } else {
                $pdo->prepare('UPDATE users SET password_hash = ? WHERE id = ?')->execute([hash_pw($newPw), $u['id']]);
            }
            send_json(200, ['ok' => true]);
        }

        if ($path === '/api/student/payment-claim') {
            $u = require_auth($pdo);
            $monthKey = trim((string)($body['month_key'] ?? ''));
            $note = mb_substr(trim((string)($body['amount_note'] ?? '')), 0, 120);
            $slipFile = $body['slip_file'] ?? null;

            $mChk = $pdo->prepare('SELECT 1 FROM months WHERE month_key = ?');
            $mChk->execute([$monthKey]);
            if (!$mChk->fetch()) send_json(400, ['error' => 'Invalid month selected.']);

            $pChk = $pdo->prepare('SELECT status, slip_path, slip_name FROM payments WHERE student_id = ? AND month_key = ?');
            $pChk->execute([$u['id'], $monthKey]);
            $existingP = $pChk->fetch();
            if ($existingP && $existingP['status'] === 'paid') {
                send_json(200, ['status' => 'paid']);
            }

            $slipPath = $existingP['slip_path'] ?? '';
            $slipName = $existingP['slip_name'] ?? '';

            if (is_array($slipFile) && !empty($slipFile['data_base64'])) {
                $origName = trim((string)($slipFile['name'] ?? 'bank-slip.jpg'));
                $ext = '.' . strtolower(pathinfo($origName, PATHINFO_EXTENSION));
                if (!in_array($ext, ALLOWED_SLIP_EXTS, true)) {
                    send_json(400, ['error' => 'Bank slip must be a PNG, JPG, WEBP image or PDF file.']);
                }
                $b64 = (string)$slipFile['data_base64'];
                if (str_contains($b64, ',')) $b64 = explode(',', $b64, 2)[1];
                $raw = base64_decode($b64, true);
                if ($raw === false) send_json(400, ['error' => 'Invalid bank slip file encoding.']);
                if (strlen($raw) > 6 * 1024 * 1024) send_json(400, ['error' => 'Bank slip file must be under 6 MB.']);

                $stuDir = SLIPS_DIR . '/' . $u['id'];
                if (!is_dir($stuDir)) @mkdir($stuDir, 0750, true);
                if ($slipPath !== '') {
                    $oldFp = resolve_safe_path(SLIPS_DIR, $slipPath);
                    if ($oldFp && is_file($oldFp)) @unlink($oldFp);
                }
                $stem = preg_replace('/[^A-Za-z0-9._-]/', '_', pathinfo($origName, PATHINFO_FILENAME));
                $stem = substr($stem ?: 'slip', 0, 40);
                $diskName = $monthKey . '_' . bin2hex(random_bytes(5)) . '_' . $stem . $ext;
                file_put_contents($stuDir . '/' . $diskName, $raw);
                $slipPath = $u['id'] . '/' . $diskName;
                $slipName = mb_substr($origName, 0, 120);
            }

            $now = utc_now();
            $defaultNote = $slipPath !== '' ? 'Bank slip uploaded in portal' : 'Payment slip sent via WhatsApp';
            $pdo->prepare("
                INSERT INTO payments (student_id, month_key, status, amount_note, paid_at, slip_path, slip_name, updated_by, updated_at)
                VALUES (?, ?, 'pending', ?, '', ?, ?, ?, ?)
                ON CONFLICT(student_id, month_key) DO UPDATE SET
                    status = 'pending',
                    amount_note = excluded.amount_note,
                    slip_path = CASE WHEN excluded.slip_path != '' THEN excluded.slip_path ELSE payments.slip_path END,
                    slip_name = CASE WHEN excluded.slip_name != '' THEN excluded.slip_name ELSE payments.slip_name END,
                    updated_by = excluded.updated_by,
                    updated_at = excluded.updated_at
            ")->execute([$u['id'], $monthKey, $note ?: $defaultNote, $slipPath, $slipName, $u['id'], $now]);

            send_json(200, [
                'ok' => true,
                'status' => 'pending',
                'has_slip' => $slipPath !== '',
                'slip_url' => $slipPath !== '' ? "/api/payments/slip/{$u['id']}/{$monthKey}" : null,
            ]);
        }

        if ($path === '/api/student/submissions') {
            $u = require_auth($pdo);
            $monthKey = trim((string)($body['month_key'] ?? 'month-01'));
            $actNo = mb_substr(trim((string)($body['activity_number'] ?? '')), 0, 40);
            $title = mb_substr(trim((string)($body['title'] ?? '')), 0, 140);
            $notes = mb_substr(trim((string)($body['notes'] ?? '')), 0, 600);
            $files = $body['files'] ?? [];

            if ($actNo === '') send_json(400, ['error' => 'Please enter the Activity Number (e.g. Activity 01).']);
            if (mb_strlen($title) < 2) send_json(400, ['error' => 'Please enter an Activity Title.']);
            $mChk = $pdo->prepare('SELECT 1 FROM months WHERE month_key = ?');
            $mChk->execute([$monthKey]);
            if (!$mChk->fetch()) send_json(400, ['error' => 'Invalid month selected.']);
            if (!is_array($files) || count($files) === 0) send_json(400, ['error' => 'Please attach at least one file or photo of your activity.']);
            if (count($files) > 5) send_json(400, ['error' => 'You can upload up to 5 attachments per activity.']);

            $stuDir = SUBMISSIONS_DIR . '/' . $u['id'];
            if (!is_dir($stuDir)) @mkdir($stuDir, 0750, true);
            $storedAtts = [];

            foreach ($files as $f) {
                $origName = trim((string)($f['name'] ?? 'attachment'));
                $ext = '.' . strtolower(pathinfo($origName, PATHINFO_EXTENSION));
                if (!in_array($ext, ALLOWED_UPLOAD_EXTS, true)) {
                    send_json(400, ['error' => "File type '{$ext}' is not allowed."]);
                }
                $b64 = (string)($f['data_base64'] ?? '');
                if (str_contains($b64, ',')) $b64 = explode(',', $b64, 2)[1];
                $raw = base64_decode($b64, true);
                if ($raw === false) send_json(400, ['error' => "Invalid file encoding for {$origName}."]);
                if (strlen($raw) > 8 * 1024 * 1024) send_json(400, ['error' => "{$origName} exceeds the 8 MB per-file limit."]);

                $stem = preg_replace('/[^A-Za-z0-9._-]/', '_', pathinfo($origName, PATHINFO_FILENAME));
                $stem = substr($stem ?: 'file', 0, 48);
                $diskName = bin2hex(random_bytes(6)) . '_' . $stem . $ext;
                file_put_contents($stuDir . '/' . $diskName, $raw);
                $storedAtts[] = [
                    'name' => mb_substr($origName, 0, 120),
                    'stored_path' => $u['id'] . '/' . $diskName,
                    'mime' => mb_substr((string)($f['type'] ?? guess_mime($origName)), 0, 80),
                    'size' => strlen($raw),
                ];
            }

            $now = utc_now();
            $pdo->prepare("
                INSERT INTO submissions (student_id, month_key, activity_number, title, notes, attachments_json, status, teacher_feedback, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, 'submitted', '', ?, ?)
            ")->execute([$u['id'], $monthKey, $actNo, $title, $notes, json_encode($storedAtts, JSON_UNESCAPED_UNICODE), $now, $now]);
            send_json(201, ['ok' => true, 'id' => (int)$pdo->lastInsertId()]);
        }

        if ($path === '/api/admin/students') {
            $admin = require_auth($pdo, 'admin');
            $fullName = trim((string)($body['full_name'] ?? ''));
            $parentName = trim((string)($body['parent_name'] ?? ''));
            $email = strtolower(trim((string)($body['email'] ?? '')));
            $phone = trim((string)($body['phone'] ?? ''));
            $address = mb_substr(trim((string)($body['address'] ?? '')), 0, 240);
            $district = mb_substr(trim((string)($body['district'] ?? '')), 0, 60);
            $grade = trim((string)($body['grade_group'] ?? 'unassigned'));
            $batch = mb_substr(trim((string)($body['batch_label'] ?? '2026 Batch 01')), 0, 60) ?: '2026 Batch 01';
            $password = (string)($body['password'] ?? '');
            $initMonth = trim((string)($body['initial_month'] ?? 'month-01'));
            $initPay = trim((string)($body['initial_payment'] ?? 'unpaid'));

            if (mb_strlen($fullName) < 2) send_json(400, ['error' => 'Student name is required.']);
            if ($email === '' || !str_contains($email, '@')) send_json(400, ['error' => 'Valid email is required.']);
            if (strlen($password) < 6) send_json(400, ['error' => 'Password must be at least 6 characters.']);
            if (!in_array($grade, VALID_GRADES, true)) $grade = 'unassigned';
            if (!in_array($initPay, VALID_PAYMENT_STATUSES, true)) $initPay = 'unpaid';

            $chk = $pdo->prepare('SELECT 1 FROM users WHERE email = ?');
            $chk->execute([$email]);
            if ($chk->fetch()) send_json(409, ['error' => 'A user with this email already exists.']);

            $code = generate_student_code($pdo);
            $now = utc_now();
            $pdo->prepare("
                INSERT INTO users (student_code, role, full_name, parent_name, email, phone, address, district, grade_group, batch_label, password_hash, portal_password, is_active, created_at)
                VALUES (?, 'student', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
            ")->execute([$code, $fullName, $parentName, $email, $phone, $address, $district, $grade, $batch, hash_pw($password), $password, $now]);
            $sid = (int)$pdo->lastInsertId();

            $mChk = $pdo->prepare('SELECT 1 FROM months WHERE month_key = ?');
            $mChk->execute([$initMonth]);
            if ($mChk->fetch()) {
                $paidAt = $initPay === 'paid' ? $now : '';
                $deliv = $initPay === 'paid' ? 'preparing' : 'not_sent';
                $pdo->prepare("INSERT OR IGNORE INTO payments (student_id, month_key, status, amount_note, paid_at, delivery_status, updated_by, updated_at) VALUES (?, ?, ?, '', ?, ?, ?, ?)")
                    ->execute([$sid, $initMonth, $initPay, $paidAt, $deliv, $admin['id'], $now]);
            }

            $row = $pdo->query("SELECT * FROM users WHERE id = {$sid}")->fetch();
            push_student_to_sheet($pdo, $row, 'upsert', $password);
            send_json(201, ['student' => serialize_user($row)]);
        }

        if ($path === '/api/admin/payments') {
            $admin = require_auth($pdo, 'admin');
            $sid = (int)($body['student_id'] ?? 0);
            $monthKey = trim((string)($body['month_key'] ?? ''));
            $status = trim((string)($body['status'] ?? ''));
            $note = mb_substr(trim((string)($body['amount_note'] ?? '')), 0, 120);
            $reqDeliv = trim((string)($body['delivery_status'] ?? ''));

            if (!in_array($status, VALID_PAYMENT_STATUSES, true)) send_json(400, ['error' => 'Invalid payment status.']);
            $sChk = $pdo->prepare("SELECT 1 FROM users WHERE id = ? AND role = 'student'");
            $sChk->execute([$sid]);
            if (!$sChk->fetch()) send_json(404, ['error' => 'Student not found.']);
            $mChk = $pdo->prepare('SELECT 1 FROM months WHERE month_key = ?');
            $mChk->execute([$monthKey]);
            if (!$mChk->fetch()) send_json(400, ['error' => 'Invalid month.']);

            $now = utc_now();
            $paidAt = $status === 'paid' ? $now : '';
            $pChk = $pdo->prepare('SELECT delivery_status FROM payments WHERE student_id = ? AND month_key = ?');
            $pChk->execute([$sid, $monthKey]);
            $curDeliv = $pChk->fetchColumn() ?: 'not_sent';
            if (in_array($reqDeliv, VALID_DELIVERY_STATUSES, true)) {
                $deliv = $reqDeliv;
            } elseif ($status === 'paid') {
                $deliv = $curDeliv === 'not_sent' ? 'preparing' : $curDeliv;
            } else {
                $deliv = 'not_sent';
            }

            $pdo->prepare("
                INSERT INTO payments (student_id, month_key, status, amount_note, paid_at, delivery_status, updated_by, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(student_id, month_key) DO UPDATE SET
                    status = excluded.status,
                    amount_note = excluded.amount_note,
                    paid_at = CASE WHEN excluded.status = 'paid' THEN excluded.paid_at ELSE '' END,
                    delivery_status = excluded.delivery_status,
                    updated_by = excluded.updated_by,
                    updated_at = excluded.updated_at
            ")->execute([$sid, $monthKey, $status, $note, $paidAt, $deliv, $admin['id'], $now]);

            if ($monthKey === 'month-01') {
                $sRow = $pdo->query("SELECT * FROM users WHERE id = {$sid}")->fetch();
                if ($sRow) push_student_to_sheet($pdo, $sRow, 'upsert');
            }

            send_json(200, [
                'ok' => true,
                'student_id' => $sid,
                'month_key' => $monthKey,
                'status' => $status,
                'amount_note' => $note,
                'paid_at' => $paidAt,
                'delivery_status' => $deliv,
            ]);
        }

        if ($path === '/api/admin/recordings') {
            $admin = require_auth($pdo, 'admin');
            $title = trim((string)($body['title'] ?? ''));
            $desc = mb_substr(trim((string)($body['description'] ?? '')), 0, 500);
            $ytUrl = trim((string)($body['youtube_url'] ?? ''));
            $grade = trim((string)($body['grade_group'] ?? ''));
            $subject = strtolower(trim((string)($body['subject'] ?? 'ai')));
            if (!in_array($subject, VALID_SUBJECTS, true)) $subject = 'ai';
            $monthKey = trim((string)($body['month_key'] ?? 'month-01'));
            $week = mb_substr(trim((string)($body['week_label'] ?? 'Week 01')), 0, 40);
            $recDate = mb_substr(trim((string)($body['recorded_date'] ?? '')), 0, 20);
            $isFree = !empty($body['is_free']) ? 1 : 0;

            $ytId = extract_youtube_id($ytUrl);
            if (mb_strlen($title) < 2) send_json(400, ['error' => 'Recording title is required.']);
            if (!$ytId) send_json(400, ['error' => 'Please enter a valid YouTube link or 11-character video ID.']);
            if (!in_array($grade, VALID_RECORDING_GRADES, true)) send_json(400, ['error' => 'Select Grade 6–7, Grade 8–9, or All Grades.']);
            $mChk = $pdo->prepare('SELECT 1 FROM months WHERE month_key = ?');
            $mChk->execute([$monthKey]);
            if (!$mChk->fetch()) send_json(400, ['error' => 'Invalid month selected.']);

            $canon = "https://www.youtube.com/watch?v={$ytId}";
            $pdo->prepare('
                INSERT INTO recordings (title, description, youtube_url, youtube_id, grade_group, subject, month_key, week_label, recorded_date, is_free, created_by, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ')->execute([$title, $desc, $canon, $ytId, $grade, $subject, $monthKey, $week, $recDate, $isFree, $admin['id'], utc_now()]);
            $rid = (int)$pdo->lastInsertId();
            $rec = $pdo->query("SELECT * FROM recordings WHERE id = {$rid}")->fetch();
            $rec['id'] = (int)$rec['id'];
            $rec['is_free'] = (bool)$rec['is_free'];
            send_json(201, ['recording' => $rec]);
        }

        if ($path === '/api/admin/live-links') {
            require_auth($pdo, 'admin');
            $grade = trim((string)($body['grade_group'] ?? ''));
            $url = mb_substr(trim((string)($body['meeting_url'] ?? '')), 0, 300);
            $label = mb_substr(trim((string)($body['session_label'] ?? '')), 0, 120) ?: 'Weekly Live Online Class';
            $note = mb_substr(trim((string)($body['schedule_note'] ?? '')), 0, 120) ?: '6:30 – 8:00 PM / 8:00 – 9:30 PM (SLST)';

            if (!in_array($grade, VALID_LIVE_LINK_GRADES, true)) send_json(400, ['error' => 'Invalid live class grade group.']);
            if ($url !== '' && !preg_match('#^https?://#i', $url)) send_json(400, ['error' => 'Meeting URL must start with https:// or http://']);

            $now = utc_now();
            $pdo->prepare('
                INSERT INTO live_links (grade_group, meeting_url, session_label, schedule_note, updated_at)
                VALUES (?, ?, ?, ?, ?)
                ON CONFLICT(grade_group) DO UPDATE SET
                    meeting_url = excluded.meeting_url,
                    session_label = excluded.session_label,
                    schedule_note = excluded.schedule_note,
                    updated_at = excluded.updated_at
            ')->execute([$grade, $url, $label, $note, $now]);
            $stmt = $pdo->prepare('SELECT * FROM live_links WHERE grade_group = ?');
            $stmt->execute([$grade]);
            send_json(200, ['ok' => true, 'live_link' => $stmt->fetch()]);
        }

        if ($path === '/api/admin/certificate') {
            require_auth($pdo, 'admin');
            $sid = (int)($body['student_id'] ?? 0);
            $action = strtolower(trim((string)($body['action'] ?? 'issue')));
            $term = mb_substr(trim((string)($body['certificate_term'] ?? 'Term 01 — Prompt Pro Foundations')), 0, 120);

            $stmt = $pdo->prepare("SELECT * FROM users WHERE id = ? AND role = 'student'");
            $stmt->execute([$sid]);
            $row = $stmt->fetch();
            if (!$row) send_json(404, ['error' => 'Student not found.']);

            if ($action === 'revoke') {
                $pdo->prepare("UPDATE users SET certificate_term = '', certificate_code = '', certificate_issued_at = '' WHERE id = ?")
                    ->execute([$sid]);
            } else {
                $code = $row['certificate_code'] ?: sprintf('AFK-CERT-%s-%03d', gmdate('Y'), $sid);
                $pdo->prepare('UPDATE users SET certificate_term = ?, certificate_code = ?, certificate_issued_at = ? WHERE id = ?')
                    ->execute([$term, $code, utc_now(), $sid]);
            }
            $upd = $pdo->query("SELECT * FROM users WHERE id = {$sid}")->fetch();
            send_json(200, ['ok' => true, 'student' => serialize_user($upd)]);
        }

        if ($path === '/api/admin/sheet-sync') {
            require_auth($pdo, 'admin');
            $action = strtolower(trim((string)($body['action'] ?? 'save')));
            if ($action === 'push_all') {
                $rows = $pdo->query("SELECT * FROM users WHERE role = 'student' ORDER BY id ASC")->fetchAll();
                $list = [];
                foreach ($rows as $r) {
                    $list[] = build_student_sync_payload($pdo, $r);
                }
                $res = post_to_sheet_webhook($pdo, [
                    'action' => 'sync_all',
                    'students' => $list,
                ]);
                send_json(200, [
                    'ok' => !empty($res['ok']),
                    'pushed' => count($list),
                    'result' => $res,
                    'sync' => get_sync_settings($pdo),
                ]);
            }

            $cur = get_sync_settings($pdo);
            $sheetUrl = array_key_exists('sheet_url', $body) ? mb_substr(trim((string)$body['sheet_url']), 0, 400) : (string)$cur['sheet_url'];
            $webhookUrl = array_key_exists('webhook_url', $body) ? mb_substr(trim((string)$body['webhook_url']), 0, 400) : (string)$cur['webhook_url'];
            $secret = array_key_exists('sync_secret', $body) && trim((string)$body['sync_secret']) !== ''
                ? mb_substr(trim((string)$body['sync_secret']), 0, 120)
                : (string)$cur['sync_secret'];
            if ($webhookUrl !== '' && !preg_match('#^https://#i', $webhookUrl)) {
                send_json(400, ['error' => 'Google Apps Script Webhook URL must start with https://']);
            }
            $pdo->prepare('UPDATE sync_settings SET sheet_url = ?, webhook_url = ?, sync_secret = ? WHERE id = 1')
                ->execute([$sheetUrl, $webhookUrl, $secret]);
            send_json(200, ['ok' => true, 'sync' => get_sync_settings($pdo)]);
        }

        if ($path === '/api/sync/sheet-upsert') {
            require_sync_auth($pdo, $body);
            $items = [];
            if (isset($body['students']) && is_array($body['students'])) {
                $items = $body['students'];
            } elseif (isset($body['student']) && is_array($body['student'])) {
                $items = [$body['student']];
            } elseif (!empty($body['email']) || !empty($body['full_name'])) {
                $items = [$body];
            }
            if (count($items) > 500) {
                send_json(400, ['error' => 'Maximum 500 rows per sync batch.']);
            }

            $seenEmails = [];
            $results = [];
            $created = 0;
            $updated = 0;
            $dups = 0;
            $errors = 0;

            foreach ($items as $item) {
                if (!is_array($item)) continue;
                $r = upsert_student_from_sheet_row($pdo, $item, $seenEmails);
                $results[] = $r;
                if ($r['status'] === 'created') $created++;
                elseif ($r['status'] === 'updated') $updated++;
                elseif ($r['status'] === 'duplicate_skipped') $dups++;
                else $errors++;
            }

            $note = "Sheet → LMS: {$created} created, {$updated} updated, {$dups} duplicates skipped";
            $pdo->prepare('UPDATE sync_settings SET last_sync_at = ?, last_sync_note = ? WHERE id = 1')
                ->execute([utc_now(), $note]);

            send_json(200, [
                'ok' => true,
                'summary' => ['created' => $created, 'updated' => $updated, 'duplicates_skipped' => $dups, 'errors' => $errors],
                'results' => $results,
            ]);
        }

        send_json(404, ['error' => 'API route not found']);
    }

    // ---------------------- PUT ROUTES ----------------------
    if ($method === 'PUT') {
        $body = read_json_body(262144);

        if (preg_match('#^/api/admin/students/(\d+)$#', $path, $m)) {
            require_auth($pdo, 'admin');
            $sid = (int)$m[1];
            $stmt = $pdo->prepare("SELECT * FROM users WHERE id = ? AND role = 'student'");
            $stmt->execute([$sid]);
            $row = $stmt->fetch();
            if (!$row) send_json(404, ['error' => 'Student not found.']);

            $fullName = array_key_exists('full_name', $body) ? trim((string)$body['full_name']) : $row['full_name'];
            $parentName = array_key_exists('parent_name', $body) ? trim((string)$body['parent_name']) : $row['parent_name'];
            $phone = array_key_exists('phone', $body) ? trim((string)$body['phone']) : $row['phone'];
            $address = array_key_exists('address', $body) ? mb_substr(trim((string)$body['address']), 0, 240) : ($row['address'] ?? '');
            $district = array_key_exists('district', $body) ? mb_substr(trim((string)$body['district']), 0, 60) : ($row['district'] ?? '');
            $grade = array_key_exists('grade_group', $body) ? trim((string)$body['grade_group']) : $row['grade_group'];
            $batch = array_key_exists('batch_label', $body) ? mb_substr(trim((string)$body['batch_label']), 0, 60) : $row['batch_label'];
            $isActive = array_key_exists('is_active', $body) ? ((int)(bool)$body['is_active']) : (int)$row['is_active'];

            if (!in_array($grade, VALID_GRADES, true)) send_json(400, ['error' => 'Invalid grade group.']);

            $newPw = (string)($body['new_password'] ?? '');
            if ($newPw !== '') {
                if (strlen($newPw) < 6) send_json(400, ['error' => 'New password must be at least 6 characters.']);
                $pdo->prepare('UPDATE users SET full_name=?, parent_name=?, phone=?, address=?, district=?, grade_group=?, batch_label=?, is_active=?, password_hash=?, portal_password=? WHERE id=?')
                    ->execute([$fullName ?: $row['full_name'], $parentName, $phone, $address, $district, $grade, $batch ?: '2026 Batch 01', $isActive, hash_pw($newPw), $newPw, $sid]);
            } else {
                $pdo->prepare('UPDATE users SET full_name=?, parent_name=?, phone=?, address=?, district=?, grade_group=?, batch_label=?, is_active=? WHERE id=?')
                    ->execute([$fullName ?: $row['full_name'], $parentName, $phone, $address, $district, $grade, $batch ?: '2026 Batch 01', $isActive, $sid]);
            }
            $upd = $pdo->query("SELECT * FROM users WHERE id = {$sid}")->fetch();
            push_student_to_sheet($pdo, $upd, 'upsert', $newPw !== '' ? $newPw : null);
            send_json(200, ['student' => serialize_user($upd)]);
        }

        if (preg_match('#^/api/admin/recordings/(\d+)$#', $path, $m)) {
            require_auth($pdo, 'admin');
            $rid = (int)$m[1];
            $stmt = $pdo->prepare('SELECT * FROM recordings WHERE id = ?');
            $stmt->execute([$rid]);
            $row = $stmt->fetch();
            if (!$row) send_json(404, ['error' => 'Recording not found.']);

            $title = array_key_exists('title', $body) ? trim((string)$body['title']) : $row['title'];
            $desc = array_key_exists('description', $body) ? mb_substr(trim((string)$body['description']), 0, 500) : $row['description'];
            $ytUrl = array_key_exists('youtube_url', $body) ? trim((string)$body['youtube_url']) : $row['youtube_url'];
            $grade = array_key_exists('grade_group', $body) ? trim((string)$body['grade_group']) : $row['grade_group'];
            $subject = array_key_exists('subject', $body) ? strtolower(trim((string)$body['subject'])) : (($row['subject'] ?? 'ai') ?: 'ai');
            if (!in_array($subject, VALID_SUBJECTS, true)) $subject = 'ai';
            $monthKey = array_key_exists('month_key', $body) ? trim((string)$body['month_key']) : $row['month_key'];
            $week = array_key_exists('week_label', $body) ? mb_substr(trim((string)$body['week_label']), 0, 40) : $row['week_label'];
            $recDate = array_key_exists('recorded_date', $body) ? mb_substr(trim((string)$body['recorded_date']), 0, 20) : $row['recorded_date'];
            $isFree = array_key_exists('is_free', $body) ? (!empty($body['is_free']) ? 1 : 0) : (int)$row['is_free'];

            $ytId = extract_youtube_id($ytUrl);
            if (!$ytId) send_json(400, ['error' => 'Invalid YouTube link or video ID.']);
            if (!in_array($grade, VALID_RECORDING_GRADES, true)) send_json(400, ['error' => 'Invalid grade group.']);
            $mChk = $pdo->prepare('SELECT 1 FROM months WHERE month_key = ?');
            $mChk->execute([$monthKey]);
            if (!$mChk->fetch()) send_json(400, ['error' => 'Invalid month.']);

            $canon = "https://www.youtube.com/watch?v={$ytId}";
            $pdo->prepare('UPDATE recordings SET title=?, description=?, youtube_url=?, youtube_id=?, grade_group=?, subject=?, month_key=?, week_label=?, recorded_date=?, is_free=? WHERE id=?')
                ->execute([$title, $desc, $canon, $ytId, $grade, $subject, $monthKey, $week, $recDate, $isFree, $rid]);
            $upd = $pdo->query("SELECT * FROM recordings WHERE id = {$rid}")->fetch();
            $upd['id'] = (int)$upd['id'];
            $upd['is_free'] = (bool)$upd['is_free'];
            send_json(200, ['recording' => $upd]);
        }

        if (preg_match('#^/api/admin/submissions/(\d+)$#', $path, $m)) {
            require_auth($pdo, 'admin');
            $subId = (int)$m[1];
            $stmt = $pdo->prepare('SELECT * FROM submissions WHERE id = ?');
            $stmt->execute([$subId]);
            $row = $stmt->fetch();
            if (!$row) send_json(404, ['error' => 'Submission not found.']);

            $status = trim((string)($body['status'] ?? $row['status']));
            if (!in_array($status, ['submitted', 'reviewed'], true)) send_json(400, ['error' => 'Invalid status.']);
            $fb = array_key_exists('teacher_feedback', $body) ? mb_substr(trim((string)$body['teacher_feedback']), 0, 500) : $row['teacher_feedback'];

            $pdo->prepare('UPDATE submissions SET status = ?, teacher_feedback = ?, updated_at = ? WHERE id = ?')
                ->execute([$status, $fb, utc_now(), $subId]);
            send_json(200, ['ok' => true, 'status' => $status, 'teacher_feedback' => $fb]);
        }

        send_json(404, ['error' => 'API route not found']);
    }

    // ---------------------- DELETE ROUTES ----------------------
    if ($method === 'DELETE') {
        if (preg_match('#^/api/admin/students/(\d+)$#', $path, $m)) {
            require_auth($pdo, 'admin');
            $sid = (int)$m[1];
            $existingStu = $pdo->query("SELECT * FROM users WHERE id = {$sid} AND role = 'student'")->fetch();
            if (!$existingStu) send_json(404, ['error' => 'Student not found.']);
            $stmt = $pdo->prepare("DELETE FROM users WHERE id = ? AND role = 'student'");
            $stmt->execute([$sid]);
            push_student_to_sheet($pdo, $existingStu, 'delete');
            send_json(200, ['ok' => true]);
        }

        if (preg_match('#^/api/admin/recordings/(\d+)$#', $path, $m)) {
            require_auth($pdo, 'admin');
            $stmt = $pdo->prepare('DELETE FROM recordings WHERE id = ?');
            $stmt->execute([(int)$m[1]]);
            if ($stmt->rowCount() === 0) send_json(404, ['error' => 'Recording not found.']);
            send_json(200, ['ok' => true]);
        }

        if (preg_match('#^/api/submissions/(\d+)$#', $path, $m)) {
            $u = require_auth($pdo);
            $subId = (int)$m[1];
            $stmt = $pdo->prepare('SELECT * FROM submissions WHERE id = ?');
            $stmt->execute([$subId]);
            $row = $stmt->fetch();
            if (!$row) send_json(404, ['error' => 'Submission not found.']);
            if ($u['role'] !== 'admin' && (int)$row['student_id'] !== (int)$u['id']) {
                send_json(403, ['error' => 'Access denied.']);
            }
            $atts = json_decode($row['attachments_json'] ?: '[]', true) ?: [];
            foreach ($atts as $a) {
                $fp = resolve_safe_path(SUBMISSIONS_DIR, $a['stored_path'] ?? '');
                if ($fp && is_file($fp)) @unlink($fp);
            }
            $pdo->prepare('DELETE FROM submissions WHERE id = ?')->execute([$subId]);
            send_json(200, ['ok' => true]);
        }

        send_json(404, ['error' => 'API route not found']);
    }

    send_json(405, ['error' => 'Method not allowed']);
} catch (Throwable $e) {
    send_json(500, ['error' => $e->getMessage()]);
}
