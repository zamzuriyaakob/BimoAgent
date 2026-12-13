# Contoh Penuh: WebApp Kafe & Inventori (Apps Script + Google Sheets)

Berikut adalah contoh lengkap pelaksanaan webapp jualan dan inventori menggunakan Google Sheets sebagai pangkalan data dan Google Apps Script sebagai backend API.

---

## 📊 1. Struktur Tab Helaian & Data Demo (Ready to Paste)

Buka Google Spreadsheet baru, namakan fail sebagai **"DB_Josjis_Coffee"**, dan cipta tab berikut:

### Tab 1: `products`
```tsv
id	sku	nama_produk	kategori	harga_jual	hpp	baki_stok	status
P-101	CF-HOT-01	Espresso Single	Kopi Panas	6.00	1.80	150	Aktif
P-102	CF-ICE-02	Iced Spanish Latte	Kopi Sejuk	11.00	3.50	85	Aktif
P-103	CF-ICE-03	Caramel Macchiato	Kopi Sejuk	12.50	4.20	60	Aktif
P-104	BK-CRO-01	Almond Croissant	Pastri	8.50	3.80	30	Aktif
P-105	BK-DON-02	Cinnamon Roll	Pastri	7.00	2.50	45	Aktif
```

### Tab 2: `transactions`
```tsv
id	no_invois	nama_pelanggan	kaedah_bayar	jumlah_jual	jumlah_hpp	untung_bersih	tarikh
TRX-202601	INV-001	Ali Imran	QR DuitNow	23.50	7.70	15.80	2026-11-13 10:15:00
TRX-202602	INV-002	Siti Sarah	Tunai	18.00	5.30	12.70	2026-11-13 11:30:00
TRX-202603	INV-003	Walk-in Customer	Kad Debit	34.00	11.50	22.50	2026-11-13 13:45:00
TRX-202604	INV-004	Cikgu Farhan	Hutang	22.00	7.00	15.00	2026-11-13 15:20:00
```

### Tab 3: `debts`
```tsv
id	jenis	nama_pihak	jumlah	baki	tarikh_matang	status	catatan
DBT-301	piutang	Cikgu Farhan	22.00	22.00	2026-11-20	unpaid	Pesanan mesyuarat guru
DBT-302	hutang	Pembekal Biji Kopi BeansCo	450.00	450.00	2026-11-25	unpaid	Restock Arabica 10kg
DBT-303	hutang	Pembekal Susu FarmFresh	180.00	0.00	2026-11-10	paid	Kotak susu segar 2 carton
```

---

## ⚙️ 2. Kod Backend: `Code.gs` (Apps Script)

Tampal kod ini di menu **Extensions > Apps Script**:

```javascript
const SPREADSHEET_ID = SpreadsheetApp.getActiveSpreadsheet().getId();

function doGet(e) {
  const sheetName = e.parameter.sheet || 'products';
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = ss.getSheetByName(sheetName);
  
  if (!sheet) {
    return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: 'Sheet not found' }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  const rows = sheet.getDataRange().getValues();
  const headers = rows[0];
  const data = [];

  for (let i = 1; i < rows.length; i++) {
    const item = {};
    headers.forEach((header, colIdx) => {
      item[header] = rows[i][colIdx];
    });
    data.push(item);
  }

  return ContentService.createTextOutput(JSON.stringify({ status: 'success', data: data }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const req = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheetByName(req.sheet);

    if (req.action === 'create') {
      const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
      const newRow = headers.map(h => req.data[h] !== undefined ? req.data[h] : '');
      sheet.appendRow(newRow);
      return ContentService.createTextOutput(JSON.stringify({ status: 'success', message: 'Added' }))
        .setMimeType(ContentService.MimeType.JSON);
    }
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
```

---

## 🌐 3. Kod Antaramuka Web (`index.html` dengan Tailwind CSS)

Pelajar boleh menyimpan kod ini sebagai `index.html` dan buka terus di pelayar web:

```html
<!DOCTYPE html>
<html lang="ms">
<head>
  <meta charset="UTF-8">
  <title>Katalog & Stok Josjis Coffee</title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-gray-50 text-gray-800 p-6">
  <div class="max-w-4xl mx-auto">
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-2xl font-bold text-amber-900">☕ Josjis Coffee - Stok & Menu</h1>
      <button onclick="loadProducts()" class="bg-amber-800 hover:bg-amber-900 text-white px-4 py-2 rounded-lg text-sm font-medium">
        Muat Semula Data
      </button>
    </div>

    <!-- Kotak Carian -->
    <div class="mb-4">
      <input type="text" id="searchInput" onkeyup="filterItems()" placeholder="Cari nama kopi atau kategori..." 
        class="w-full p-3 border rounded-lg shadow-sm focus:ring-2 focus:ring-amber-600 outline-none">
    </div>

    <!-- Senarai Item -->
    <div id="productList" class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div class="text-gray-500">Sedang memuatkan data dari Google Sheets...</div>
    </div>
  </div>

  <script>
    // Gantikan dengan URL Web App Apps Script anda
    const API_URL = "YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL?sheet=products";
    let allProducts = [];

    async function loadProducts() {
      const container = document.getElementById('productList');
      container.innerHTML = '<div class="text-gray-500">Memuatkan...</div>';
      try {
        const res = await fetch(API_URL);
        const json = await res.json();
        allProducts = json.data;
        renderProducts(allProducts);
      } catch (err) {
        container.innerHTML = '<div class="text-red-500">Ralat memuatkan data. Pastikan URL Web App sah!</div>';
      }
    }

    function renderProducts(items) {
      const container = document.getElementById('productList');
      if (items.length === 0) {
        container.innerHTML = '<div class="text-gray-400">Tiada produk ditemui.</div>';
        return;
      }
      container.innerHTML = items.map(p => `
        <div class="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center">
          <div>
            <span class="text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-semibold">${p.kategori}</span>
            <h3 class="font-bold text-lg mt-1">${p.nama_produk}</h3>
            <p class="text-sm text-gray-500">Stok: <span class="font-bold text-gray-700">${p.baki_stok}</span> unit</p>
          </div>
          <div class="text-right">
            <span class="text-xl font-bold text-amber-900">RM ${parseFloat(p.harga_jual).toFixed(2)}</span>
            <p class="text-xs text-gray-400">HPP: RM ${parseFloat(p.hpp).toFixed(2)}</p>
          </div>
        </div>
      `).join('');
    }

    function filterItems() {
      const q = document.getElementById('searchInput').value.toLowerCase();
      const filtered = allProducts.filter(p => 
        (p.nama_produk || '').toLowerCase().includes(q) || 
        (p.kategori || '').toLowerCase().includes(q)
      );
      renderProducts(filtered);
    }

    // Auto load data bila buka halaman
    loadProducts();
  </script>
</body>
</html>
```

