const SPREADSHEET_ID = '185gc8EzLY1LYeNw5gq27N50zQJjCAIYxq8B6aoL_4Tc';
const SHEET_NAME = '견적요청';
const ADMIN_EMAIL = 'jjaiko2026@gmail.com';

function doGet(e) {
  return ContentService
    .createTextOutput(JSON.stringify({ success: true, message: 'Apps Script web app is running.' }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const data = {
    company: e.parameter.company || '',
    contact: e.parameter.contact || '',
    phone: e.parameter.phone || '',
    email: e.parameter.email || '',
    service: e.parameter.service || '',
    message: e.parameter.message || '',
    submittedAt: new Date(),
  };

  try {
    appendToSpreadsheet(data);
    sendEmails(data);
    return ContentService
      .createTextOutput(JSON.stringify({ success: true, message: '접수가 완료되었습니다.' }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ success: false, message: error.message || String(error) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function appendToSpreadsheet(data) {
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAME) || SpreadsheetApp.openById(SPREADSHEET_ID).insertSheet(SHEET_NAME);
  const headers = ['접수일시', '회사명', '담당자', '연락처', '이메일', '서비스 유형', '요청 내용'];

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
  }

  sheet.appendRow([
    Utilities.formatDate(data.submittedAt, Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss'),
    data.company,
    data.contact,
    data.phone,
    data.email,
    data.service,
    data.message,
  ]);
}

function sendEmails(data) {
  const applicantSubject = '견적 요청 접수가 완료되었습니다';
  const applicantBody = [
    `안녕하세요 ${data.contact}님,`,
    '',
    '성능점검 견적 요청이 정상 접수되었습니다.',
    `회사명: ${data.company}`,
    `서비스 유형: ${data.service}`,
    `연락처: ${data.phone}`,
    `이메일: ${data.email}`,
    '',
    '곧 담당자가 연락드리겠습니다.',
    '',
    '감사합니다.',
  ].join('\n');

  const adminSubject = '새로운 성능점검 견적 요청이 도착했습니다';
  const adminBody = [
    '새로운 견적 요청이 접수되었습니다.',
    '',
    `회사명: ${data.company}`,
    `담당자: ${data.contact}`,
    `연락처: ${data.phone}`,
    `이메일: ${data.email}`,
    `서비스 유형: ${data.service}`,
    '요청 내용:',
    data.message || '(없음)',
    '',
    `접수일시: ${Utilities.formatDate(data.submittedAt, Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss')}`,
  ].join('\n');

  if (data.email) {
    MailApp.sendEmail({
      to: data.email,
      subject: applicantSubject,
      body: applicantBody,
    });
  }

  MailApp.sendEmail({
    to: ADMIN_EMAIL,
    subject: adminSubject,
    body: adminBody,
  });
}
