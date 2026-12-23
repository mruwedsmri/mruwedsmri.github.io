/**
 * Google Apps Script Web App (`doPost`) for mruwedsmri.github.io RSVPs.
 *
 * Deployment steps:
 * 1. Create a Google Sheet and open Extensions -> Apps Script.
 * 2. Paste this file into Code.gs and save.
 * 3. Click Deploy -> New deployment -> Web app:
 *      - Execute as: Me
 *      - Who has access: Anyone
 * 4. Copy the Web App URL into `SITE_CONFIG.appsScriptUrl` in `src/config/site.js`.
 */

const SHEET_NAME = 'RSVPs';
const HEADERS = [
  'Timestamp',
  'FullName',
  'Contact',
  'GuestCount',
  'Sangeet_Feb27_Nagpur',
  'Wedding_Feb28_Nagpur',
  'Reception_Mar7_Mumbai',
  'Notes',
];

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);

    const raw = (e && e.postData && e.postData.contents) || '{}';
    const data = JSON.parse(raw);

    // Honeypot check: silently ignore automated spam
    if (data.website && String(data.website).trim() !== '') {
      return jsonResponse({ ok: true });
    }

    const fullName = String(data.fullName || '').trim().slice(0, 100);
    const contact = String(data.contact || '').trim().slice(0, 120);
    if (!fullName || !contact) {
      return jsonResponse({ ok: false, error: 'Name and contact are required.' });
    }

    const guestCount = Math.max(1, Math.min(20, Number(data.guestCount) || 1));
    const notes = String(data.notes || '').trim().slice(0, 500);

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
      sheet.appendRow(HEADERS);
      sheet.setFrozenRows(1);
    } else if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
      sheet.setFrozenRows(1);
    }

    sheet.appendRow([
      new Date(),
      sanitizeSheetText(fullName),
      sanitizeSheetText(contact),
      guestCount,
      data.sangeet ? 'Yes' : 'No',
      data.wedding ? 'Yes' : 'No',
      data.reception ? 'Yes' : 'No',
      sanitizeSheetText(notes),
    ]);

    return jsonResponse({ ok: true });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function sanitizeSheetText(value) {
  const text = String(value || '');
  return /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
}

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON,
  );
}
