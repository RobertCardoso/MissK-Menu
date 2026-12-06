/**
 * Miss K Sweets — saves each online order as a row in this Google Sheet.
 * Setup steps are in README.md ("Guardar os pedidos no Google Sheets").
 */
const SHEET_NAME = 'Orders';
const HEADERS = ['Received', 'Order #', 'Event date', 'Time', 'Name', 'Phone', 'Delivery', 'Address',
  'Quantity', 'Flavors', 'Boxes', 'Petal wrapper', 'Cups', 'Theme / colors',
  'Brigadeiros $', 'Delivery $', 'Total $', 'Payment', 'Status'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const o = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sh = ss.getSheetByName(SHEET_NAME);
    if (!sh) sh = ss.insertSheet(SHEET_NAME);
    if (sh.getLastRow() === 0) {
      sh.appendRow(HEADERS);
      sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#F6C1D6');
      sh.setFrozenRows(1);
    }
    // Text from customers can't start a formula
    const t = (v) => { v = String(v == null ? '' : v); return /^[=+\-@]/.test(v) ? "'" + v : v; };
    const eventDate = o.eventDate ? new Date(o.eventDate + 'T12:00:00') : '';
    sh.appendRow([new Date(), t(o.orderId), eventDate, t(o.time), t(o.name), t(o.phone), t(o.delivery), t(o.address),
      Number(o.quantity) || 0, t(o.flavors), t(o.boxes), t(o.wrapper), t(o.cups), t(o.theme),
      Number(o.subtotal) || 0, Number(o.deliveryFee) || 0, Number(o.total) || 0, t(o.payment), 'New']);
    const r = sh.getLastRow();
    sh.getRange(r, 1).setNumberFormat('mm/dd/yyyy h:mm am/pm');
    sh.getRange(r, 3).setNumberFormat('ddd, mm/dd/yyyy');
    sh.getRange(r, 15, 1, 3).setNumberFormat('$#,##0.00');
    return ContentService.createTextOutput('ok');
  } finally {
    lock.releaseLock();
  }
}
