# Italian Tekeri – Online sipariş sitesi

Müşteriler menüden seçip siparişini WhatsApp'tan gönderir; işletme fiyatları, ürünleri, fotoğrafları ve siparişleri yönetim panelinden yönetir.

- Site: `/`
- Yönetim paneli: `/admin/`

## Yapı
| Dosya | Görevi |
| --- | --- |
| `index.html`, `app.js` | Sipariş sitesi |
| `data.js` | Varsayılan menü (veritabanı boşken kullanılır) |
| `admin/index.html` | Yönetim paneli |
| `worker/_worker.js` | Cloudflare sunucusu: menü verisi, siparişler, görseller, giriş |
| `img/`, `fonts/` | Görseller ve yazı tipleri |

## Barındırma (Cloudflare Pages)
Pages projesi yalnızca `_worker.js` ile çalışır; site dosyalarını bu depodan sabit bir commit üzerinden (jsDelivr) okur.
Ortam değişkenleri: `DB` (D1), `SRC`, `SRC2`, `VER` (commit), `SETUP_CODE` (gizli, ilk şifre kurulumu).
Siteyi güncellemek için: değişiklikleri bu depoya gönderin, ardından Pages projesinde `SRC`/`SRC2`/`VER` değerlerini yeni commit ile güncelleyip yeniden dağıtın.

Admin şifresi unutulursa: D1 veritabanında `kv` tablosundan `auth` satırı silinir, `/admin/` açılıp kurulum koduyla yeni şifre belirlenir.
