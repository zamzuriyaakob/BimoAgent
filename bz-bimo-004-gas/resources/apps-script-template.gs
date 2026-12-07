/**
 * =========================================================================
 * BZAcademy - Code.gs (Enjin Backend Universal REST API)
 * Pangkalan Data: Google Sheets
 * =========================================================================
 */

const SPREADSHEET_ID = SpreadsheetApp.getActiveSpreadsheet().getId();

/**
 * Endpoint GET: Membaca data daripada helaian
 * Parameter contoh:
 * ?sheet=products
 * ?sheet=products&action=search&query=latte
 */
function doGet(e) {
  try {
    const params = e.parameter || {};
    const sheetName = params.sheet || 'products';
    const action = params.action || 'read';

    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheetByName(sheetName);

    if (!sheet) {
      return responseJson({ status: 'error', message: 'Helaian "' + sheetName + '" tidak wujud.' }, 404);
    }

    const rows = sheet.getDataRange().getValues();
    if (rows.length <= 1) {
      return responseJson({ status: 'success', total: 0, data: [] });
    }

    const headers = rows[0].map(h => String(h).trim().toLowerCase());
    const data = [];

    for (let i = 1; i < rows.length; i++) {
      const rowItem = { _rowNumber: i + 1 };
      headers.forEach((h, colIdx) => {
        rowItem[h] = rows[i][colIdx];
      });
      data.push(rowItem);
    }

    // Jika carian teks
    if (action === 'search' && params.query) {
      const q = String(params.query).toLowerCase();
      const filtered = data.filter(item => JSON.stringify(item).toLowerCase().includes(q));
      return responseJson({ status: 'success', total: filtered.length, data: filtered });
    }

    return responseJson({ status: 'success', total: data.length, data: data });

  } catch (err) {
    return responseJson({ status: 'error', message: err.toString() }, 500);
  }
}

/**
 * Endpoint POST: Autentikasi Login, Cipta, Kemaskini, & Padam
 * Format Body Payload JSON:
 * {
 *   "action": "login" | "create" | "update" | "delete",
 *   "sheet": "users" | "sales" | "products" | ...,
 *   "data": { ... },
 *   "id": "REC-01"
 * }
 */
function doPost(e) {
  try {
    const payload = JSON.parse(e.postData.contents);
    const action = payload.action || 'create';
    const sheetName = payload.sheet;

    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);

    // 1. PENGENDALIAN LOG MASUK (LOGIN CHECK)
    if (action === 'login') {
      const userSheet = ss.getSheetByName('users');
      if (!userSheet) {
        return responseJson({ status: 'error', message: 'Tab helaian "users" tidak ditemui.' }, 404);
      }
      const usersData = getSheetRows(userSheet);
      const inputUsername = String(payload.username || '').trim().toLowerCase();
      const inputPassword = String(payload.password || '').trim();

      const matchedUser = usersData.find(u => 
        String(u.username || '').toLowerCase() === inputUsername && 
        String(u.password || '') === inputPassword &&
        String(u.status || '').toLowerCase() === 'aktif'
      );

      if (matchedUser) {
        // Jangan pulangkan password
        const { password, ...safeUserData } = matchedUser;
        return responseJson({ 
          status: 'success', 
          message: 'Log masuk berjaya.', 
          user: safeUserData 
        });
      } else {
        return responseJson({ status: 'error', message: 'ID pengguna atau kata laluan tidak sah.' }, 401);
      }
    }

    // 2. OPERASI CRUD PADA HELAIAN
    if (!sheetName) {
      return responseJson({ status: 'error', message: 'Parameter "sheet" diperlukan.' }, 400);
    }

    const sheet = ss.getSheetByName(sheetName);
    if (!sheet) {
      return responseJson({ status: 'error', message: 'Helaian "' + sheetName + '" tidak wujud.' }, 404);
    }

    if (action === 'create') {
      const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(h => String(h).trim().toLowerCase());
      const record = payload.data || {};

      if (!record.id) {
        record.id = 'ID-' + Utilities.formatDate(new Date(), 'Asia/Kuala_Lumpur', 'yyyyMMddHHmmss');
      }
      if (!record.created_at) {
        record.created_at = Utilities.formatDate(new Date(), 'Asia/Kuala_Lumpur', 'yyyy-MM-dd HH:mm:ss');
      }

      const rowValues = headers.map(h => record[h] !== undefined ? record[h] : '');
      sheet.appendRow(rowValues);

      return responseJson({ status: 'success', message: 'Rekod berjaya ditambah.', id: record.id });
    }

    if (action === 'update') {
      const recordId = payload.id;
      const updatedData = payload.data || {};
      const data = sheet.getDataRange().getValues();
      const headers = data[0].map(h => String(h).trim().toLowerCase());
      const idIdx = headers.indexOf('id');

      if (idIdx === -1) return responseJson({ status: 'error', message: 'Kolum "id" tiada.' }, 400);

      for (let i = 1; i < data.length; i++) {
        if (String(data[i][idIdx]) === String(recordId)) {
          headers.forEach((h, col) => {
            if (updatedData[h] !== undefined) {
              sheet.getRange(i + 1, col + 1).setValue(updatedData[h]);
            }
          });
          return responseJson({ status: 'success', message: 'Rekod berjaya dikemaskini.' });
        }
      }
      return responseJson({ status: 'error', message: 'Rekod tidak dijumpai.' }, 404);
    }

    if (action === 'delete') {
      const recordId = payload.id;
      const data = sheet.getDataRange().getValues();
      const headers = data[0].map(h => String(h).trim().toLowerCase());
      const idIdx = headers.indexOf('id');

      for (let i = 1; i < data.length; i++) {
        if (String(data[i][idIdx]) === String(recordId)) {
          sheet.deleteRow(i + 1);
          return responseJson({ status: 'success', message: 'Rekod berjaya dipadam.' });
        }
      }
      return responseJson({ status: 'error', message: 'Rekod tidak dijumpai.' }, 404);
    }

    return responseJson({ status: 'error', message: 'Aksi "' + action + '" tidak sah.' }, 400);

  } catch (err) {
    return responseJson({ status: 'error', message: err.toString() }, 500);
  }
}

// Bantuan baca baris
function getSheetRows(sheet) {
  const rows = sheet.getDataRange().getValues();
  if (rows.length <= 1) return [];
  const headers = rows[0].map(h => String(h).trim().toLowerCase());
  const list = [];
  for (let i = 1; i < rows.length; i++) {
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = rows[i][idx];
    });
    list.push(obj);
  }
  return list;
}

function responseJson(obj, code) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
