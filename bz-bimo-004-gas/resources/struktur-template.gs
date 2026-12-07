/**
 * =========================================================================
 * BZAcademy - struktur.gs (Skrip Persediaan Pangkalan Data & Demo Data)
 * Jalankan fungsi "setupDatabaseAndDemoData()" SEKALI SAHAJA di Apps Script
 * =========================================================================
 */

function setupDatabaseAndDemoData() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  // 1. SETUP TAB USERS (Akaun Log Masuk)
  setupSheet(ss, 'users', 
    ['id', 'username', 'password', 'nama_penuh', 'peranan', 'status', 'created_at'],
    [
      ['USR-01', 'admin', 'admin123', 'Pengurus Utama', 'admin', 'Aktif', new Date()],
      ['USR-02', 'staf1', 'staf123', 'Juruwang Pagi', 'cashier', 'Aktif', new Date()],
      ['USR-03', 'staf2', 'staf123', 'Juruwang Petang', 'cashier', 'Aktif', new Date()]
    ],
    '#2E7D32' // Warna Hijau Gelap
  );

  // 2. SETUP TAB PRODUK / INVENTORI
  setupSheet(ss, 'products',
    ['id', 'sku', 'nama_produk', 'kategori', 'harga_jual', 'hpp', 'baki_stok', 'amaran_stok', 'status'],
    [
      ['P-01', 'CF-01', 'Espresso Single', 'Kopi Panas', 6.00, 1.80, 100, 15, 'Aktif'],
      ['P-02', 'CF-02', 'Iced Latte', 'Kopi Sejuk', 11.00, 3.50, 80, 20, 'Aktif'],
      ['P-03', 'BK-01', 'Croissant Mentega', 'Pastri', 7.50, 3.20, 25, 5, 'Aktif']
    ],
    '#E65100' // Warna Jingga Gelap
  );

  // 3. SETUP TAB TRANSAKSI JUALAN
  setupSheet(ss, 'sales',
    ['id', 'no_invois', 'tarikh', 'nama_pelanggan', 'kaedah_bayar', 'jumlah_jualan', 'jumlah_hpp', 'untung_kasar', 'juruwang'],
    [
      ['TRX-01', 'INV-001', new Date(), 'Pelanggan Walk-in', 'Tunai', 18.50, 5.30, 13.20, 'staf1'],
      ['TRX-02', 'INV-002', new Date(), 'Ahmad Albab', 'QR DuitNow', 22.00, 7.00, 15.00, 'staf1']
    ],
    '#1565C0' // Warna Biru Gelap
  );

  // Paparkan notifikasi selesai di Google Sheets
  SpreadsheetApp.getActiveSpreadsheet().toast('Tahniah! Semua tab helaian, lajur, akaun pengguna, dan data demo berjaya dicipta!', 'Selesai', 10);
}

/**
 * Fungsi Bantuan untuk Cipta Sheet, Set Header, dan Masukkan Data Demo
 */
function setupSheet(ss, sheetName, headers, demoData, headerColor) {
  let sheet = ss.getSheetByName(sheetName);
  
  // Jika tab belum wujud, cipta tab baru
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
  } else {
    sheet.clear(); // Bersihkan jika sudah ada data lama
  }

  // 1. Tulis Header
  const headerRange = sheet.getRange(1, 1, 1, headers.length);
  headerRange.setValues([headers]);
  headerRange.setFontWeight('bold');
  headerRange.setFontColor('#FFFFFF');
  headerRange.setBackground(headerColor || '#37474F');
  headerRange.setHorizontalAlignment('center');

  // Freeze Baris 1
  sheet.setFrozenRows(1);

  // 2. Tulis Data Demo
  if (demoData && demoData.length > 0) {
    sheet.getRange(2, 1, demoData.length, headers.length).setValues(demoData);
  }

  // 3. Auto-fit lebar kolum
  for (let c = 1; c <= headers.length; c++) {
    sheet.autoResizeColumn(c);
  }
}

