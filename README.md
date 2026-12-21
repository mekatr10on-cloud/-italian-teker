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
Ortam değişkenleri: `DB` (D1), `SRC` ve `SRC2` (`{v}` yerine commit gelir), `VER` (varsayılan commit), `SETUP_CODE` (gizli, ilk şifre kurulumu).
Siteyi güncellemek için: değişiklikleri bu depoya gönderin, ardından D1 veritabanında şu sorguyu çalıştırın (yeniden dağıtım gerekmez, 30 saniye içinde yayına girer):
`INSERT INTO kv (k,v,t) VALUES ('ver','<yeni-commit>',0) ON CONFLICT(k) DO UPDATE SET v=excluded.v;`
`worker/_worker.js` değişirse Pages projesine yeniden dağıtılması gerekir.

Admin şifresi unutulursa: D1 veritabanında `kv` tablosundan `auth` satırı silinir, `/admin/` açılıp kurulum koduyla yeni şifre belirlenir.
