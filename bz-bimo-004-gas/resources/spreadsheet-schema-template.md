# Panduan Reka Bentuk Pangkalan Data Google Sheets / Excel

Apabila menggunakan Google Sheets atau Excel sebagai pangkalan data:

## 📐 Peraturan Utama Penstrukturan Jadual

1. **Satu Entiti = Satu Tab Helaian (Sheet):**
   * Contoh: Tab `products`, Tab `orders`, Tab `customers`, Tab `expenses`.
2. **Baris 1 Adalah Header (Lajur / Columns):**
   * Gunakan format huruf kecil bersambung (*snake_case*), cth: `id`, `full_name`, `selling_price`, `stock_qty`, `created_at`.
   * Elakkan ruang kosong (*space*) atau simbol khas dalam nama header.
3. **Kolum `id` Sebagai Kunci Utama (Primary Key):**
   * Setiap baris data wajib mempunyai pengecam unik seperti `PRD-001`, `CUST-101`, atau timestamp.
4. **Format Tarikh Piawai:**
   * Gunakan format `YYYY-MM-DD` atau `YYYY-MM-DD HH:mm:ss` untuk mengelakkan ralat susunan tarikh.

---

## 📋 Contoh Templat Tab Helaian & Data Demo

### Tab 1: `products`
| id | category | product_name | cost_price | selling_price | stock_qty | image_url |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| P-001 | Coffee | Espresso Single | 1.50 | 6.00 | 100 | https://placehold.co/100x100 |
| P-002 | Coffee | Americano Iced | 2.00 | 8.50 | 85 | https://placehold.co/100x100 |
| P-003 | Pastry | Butter Croissant | 3.20 | 7.00 | 25 | https://placehold.co/100x100 |

### Data Sedia Salin (TSV - Tab Separated Values):
```tsv
id	category	product_name	cost_price	selling_price	stock_qty	image_url
P-001	Coffee	Espresso Single	1.50	6.00	100	https://placehold.co/100x100
P-002	Coffee	Americano Iced	2.00	8.50	85	https://placehold.co/100x100
P-003	Pastry	Butter Croissant	3.20	7.00	25	https://placehold.co/100x100
```

