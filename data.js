/* Italian Tekeri – varsayılan menü verisi.
   Canlı sitede bu veri admin panelinden düzenlenir ve veritabanından gelir;
   bu dosya yalnızca veritabanı boşken ve ilk kurulumda kullanılır. */
window.DEFAULT_DATA = {
  "v": 1,
  "settings": {
    "name": "Italian Tekeri",
    "whatsapp": "905055831292",
    "phone": "0232 503 01 30",
    "phone2": "0505 583 12 92",
    "instagram": "italiantekeri",
    "address": "Adatepe Mah. 65 Sok. No:1/A Buca / İzmir",
    "open": "12:00",
    "close": "00:00",
    "promo": "Fırsat Teker kampanyamız salon ve gel-al siparişlerinde geçerlidir",
    "ordering": true,
    "hoursLock": true,
    "closedMsg": "Şu an online sipariş almıyoruz. Lütfen daha sonra tekrar deneyin ya da bizi arayın.",
    "delivery": true,
    "pickup": true,
    "card": true,
    "minOrder": 0,
    "firsatOnline": false,
    "firsatLabel": "Salon ve gel-al",
    "firsatTitle": "Fırsat tekerler",
    "firsatNote": "Kampanyamız salon ve gel-al siparişlerinde geçerlidir. Online sepete eklenmez; gel-al için bizi arayın: {tel}",
    "menusTitle": "Teker menüler",
    "menusNote": "Kampanyalarımız cazip ve klasik tekerler için geçerlidir.",
    "aparatifNote": "Pizzanın yanına çıtır eşlikçiler.",
    "tatliNote": "Yemeğin üstüne tatlı bir kapanış.",
    "icecekNote": "Pizzanın yanına soğuk içecekler.",
    "drinkTag": true,
    "about": "Cazip, klasik ve gurme tekerler; kampanyalı menüler, aparatifler ve soğuk içecekler. Siparişini sitemizden WhatsApp'a gönder.",
    "info": "Fırsat Teker kampanyamız salon ve gel-al siparişlerinde geçerlidir. Teker menülerimiz cazip ve klasik tekerler için geçerlidir. Boylar: Medium 26 cm, Large 32 cm, Jumbo 38 cm. Görseller temsilidir.",
    "banners": {"firsat": "hero", "menus": "sucuklu-tepsi", "aparatif": "citir-mix", "tatli": "sufle", "icecek": "kola", "sos": "soslar"}
  },
  "sizes": {"M": {"l": "Medium", "s": "26 cm"}, "L": {"l": "Large", "s": "32 cm"}, "J": {"l": "Jumbo", "s": "38 cm"}},
  "slides": [
    {"id": "s1", "on": true, "style": "s1", "tag": "Fırsat Teker 1", "title": "Orta boy karışık pizza", "price": 150, "suffix": "", "sub": "26 cm · 1-2 kişilik. Sucuk, salam, sosis, mantar, biber, mısır. Salon ve gel-al siparişlerinde geçerlidir, online sepete eklenmez.", "img": "hero", "btn": "call", "label": "", "menu": "", "href": "", "btn2": true},
    {"id": "s2", "on": true, "style": "s1", "tag": "Fırsat Teker 2", "title": "Large boy karışık pizza", "price": 250, "suffix": "", "sub": "32 cm · 2-3 kişilik. Sucuk, salam, sosis, mantar, biber, mısır. Salon ve gel-al siparişlerinde geçerlidir, online sepete eklenmez.", "img": "karisik", "btn": "call", "label": "", "menu": "", "href": "", "btn2": true},
    {"id": "s3", "on": true, "style": "s1", "tag": "Fırsat Teker 3", "title": "Jumbo boy karışık pizza", "price": 350, "suffix": "", "sub": "38 cm · 3-4 kişilik. Sucuk, salam, sosis, mantar, biber, mısır. Salon ve gel-al siparişlerinde geçerlidir, online sepete eklenmez.", "img": "sucuklu", "btn": "call", "label": "", "menu": "", "href": "", "btn2": true},
    {"id": "s4", "on": true, "style": "s2", "big": true, "tag": "2'li Jumbo Menü", "title": "38 cm + 38 cm", "price": 700, "suffix": "", "sub": "İki jumbo boy karışık pizza. Sucuk, salam, sosis, mantar, biber, mısır.", "img": "sucuklu-tepsi", "btn": "menu", "label": "Sepete ekle", "menu": "m13", "href": "", "btn2": false},
    {"id": "s5", "on": true, "style": "s1", "tag": "Kampanya", "title": "Dilediğin 2 medium boy pizza", "price": 400, "suffix": "", "sub": "İki medium boy (26 cm) pizzanı cazip ve klasik tekerlerden sen seç.", "img": "kesim", "btn": "menu", "label": "Pizzaları seç", "menu": "m12", "href": "", "btn2": false},
    {"id": "s6", "on": true, "style": "s3", "tag": "Teker Menü", "title": "Pizza, patates, içecek", "price": 400, "suffix": "'DEN BAŞLAYAN", "sub": "Pizzanı cazip ve klasik tekerlerden sen seç. Tek, çift ya da üç pizzalı menüler.", "img": "dilim", "btn": "link", "label": "Menüleri gör", "menu": "", "href": "#kampanyalar", "btn2": false}
  ],
  "firsat": [
    {"id": "f1", "on": true, "out": false, "n": "Fırsat Teker 1", "d": "Orta boy karışık pizza (26 cm) (1-2 kişilik) (Sucuk, salam, sosis, mantar, biber, mısır)", "p": 150, "img": "hero", "tag": "26 cm"},
    {"id": "f2", "on": true, "out": false, "n": "Fırsat Teker 2", "d": "Large boy karışık pizza (32 cm) (2-3 kişilik) (Sucuk, salam, sosis, mantar, biber, mısır)", "p": 250, "img": "karisik", "tag": "32 cm"},
    {"id": "f3", "on": true, "out": false, "n": "Fırsat Teker 3", "d": "Jumbo boy karışık pizza (38 cm) (3-4 kişilik) (Sucuk, salam, sosis, mantar, biber, mısır)", "p": 350, "img": "sucuklu", "tag": "38 cm"}
  ],
  "menus": [
    {"id": "m1", "on": true, "out": false, "n": "Teker Menü 1", "p": 400, "pz": ["M"], "dr": "k", "x": "", "inc": "Medium boy pizza + patates + kutu içecek", "img": "kesim", "tag": ""},
    {"id": "m2", "on": true, "out": false, "n": "Teker Menü 2", "p": 500, "pz": ["L"], "dr": "s", "x": "", "inc": "Large boy pizza + patates + 1 L içecek", "img": "sucuklu", "tag": ""},
    {"id": "m3", "on": true, "out": false, "n": "Teker Menü 3", "p": 650, "pz": ["J"], "dr": "s", "x": "", "inc": "Jumbo boy pizza + patates + 1 L içecek", "img": "hero", "tag": ""},
    {"id": "m4", "on": true, "out": false, "n": "Teker Menü 4", "p": 450, "pz": ["M"], "dr": "k", "x": "3 soğan halkası", "inc": "Medium boy pizza + patates + 3 soğan halkası + kutu içecek", "img": "soslar", "tag": ""},
    {"id": "m5", "on": true, "out": false, "n": "Teker Menü 5", "p": 550, "pz": ["L"], "dr": "s", "x": "4 soğan halkası", "inc": "Large boy pizza + patates + 4 soğan halkası + 1 L içecek", "img": "karisik", "tag": ""},
    {"id": "m6", "on": true, "out": false, "n": "Teker Menü 6", "p": 700, "pz": ["J"], "dr": "s", "x": "6 soğan halkası", "inc": "Jumbo boy pizza + patates + 6 soğan halkası + 1 L içecek", "img": "sogan-halkasi", "tag": ""},
    {"id": "m7", "on": true, "out": false, "n": "Teker Menü 7", "p": 500, "pz": ["M", "M"], "dr": "s", "x": "", "inc": "2 medium boy pizza + patates + 1 L içecek", "img": "dilim", "tag": "2 pizza"},
    {"id": "m8", "on": true, "out": false, "n": "Teker Menü 8", "p": 650, "pz": ["M", "L"], "dr": "s", "x": "", "inc": "1 medium + 1 large boy pizza + patates + 1 L içecek", "img": "sucuklu-tepsi", "tag": "2 pizza"},
    {"id": "m9", "on": true, "out": false, "n": "Teker Menü 9", "p": 750, "pz": ["L", "L"], "dr": "s", "x": "", "inc": "2 large boy pizza + patates + 1 L içecek", "img": "tire-roka", "tag": "2 pizza"},
    {"id": "m10", "on": true, "out": false, "n": "Teker Menü 10", "p": 650, "pz": ["M", "M", "M"], "dr": "s", "x": "", "inc": "3 medium boy dilediğin pizza + patates + 1 L içecek", "img": "karisik", "tag": "3 pizza"},
    {"id": "m11", "on": true, "out": false, "n": "Çıtır Mix Menü", "p": 400, "pz": [], "dr": "", "x": "", "inc": "Patates + 4 soğan halkası + 4 çıtır tavuk + 4 nugget", "img": "citir-mix", "tag": "Paylaşmalık"},
    {"id": "m12", "on": true, "out": false, "n": "Dilediğin 2 Medium Pizza", "p": 400, "pz": ["M", "M"], "dr": "", "x": "", "inc": "Dilediğin 2 medium boy pizza", "img": "kesim", "tag": "2 pizza"},
    {"id": "m13", "on": true, "out": false, "n": "2'li Jumbo Menü", "p": 700, "pz": [], "dr": "", "x": "", "inc": "İki jumbo boy karışık pizza (38 cm + 38 cm). Sucuk, salam, sosis, mantar, biber, mısır", "img": "sucuklu-tepsi", "tag": "38 cm + 38 cm", "big": true}
  ],
  "groups": [
    {"id": "cazip", "on": true, "title": "Cazip tekerler", "sub": "Hesaplı lezzetler, üç boy seçeneği.", "banner": "karisik", "inMenus": true, "prices": {"M": 250, "L": 350, "J": 450}, "items": [
      {"id": "cz1", "on": true, "out": false, "n": "Margarita Teker", "d": "Pizza sosu, mozzarella, domates", "img": "peynirli", "badge": ""},
      {"id": "cz2", "on": true, "out": false, "n": "Sucuklu Teker", "d": "Pizza sosu, mozzarella, sucuk", "img": "sucuklu", "badge": ""},
      {"id": "cz3", "on": true, "out": false, "n": "Happy Teker", "d": "Pizza sosu, sucuk, mantar, yeşil biber", "img": "sucuklu-tepsi", "badge": ""},
      {"id": "cz4", "on": true, "out": false, "n": "Mushroom Teker", "d": "Pizza sosu, mozzarella, mantar", "img": "mantarli", "badge": ""},
      {"id": "cz5", "on": true, "out": false, "n": "Yumi Teker", "d": "Pizza sosu, mozzarella, sosis, mısır", "img": "sosisli", "badge": ""},
      {"id": "cz6", "on": true, "out": false, "n": "Fresh Teker", "d": "Pizza sosu, mozzarella, salam, mantar, zeytin", "img": "vejetaryen", "badge": ""}
    ]},
    {"id": "klasik", "on": true, "title": "Klasik tekerler", "sub": "Bol malzemeli, zamansız tarifler.", "banner": "kesim", "inMenus": true, "prices": {"M": 250, "L": 350, "J": 450}, "items": [
      {"id": "kl1", "on": true, "out": false, "n": "Special Teker", "d": "Pizza sosu, mozzarella, sucuk, sosis, salam, mantar, mısır, zeytin, domates", "img": "hero", "badge": ""},
      {"id": "kl2", "on": true, "out": false, "n": "Mix Teker", "d": "Pizza sosu, mozzarella, sucuk, sosis, salam, mantar, yeşil biber", "img": "kesim", "badge": ""},
      {"id": "kl3", "on": true, "out": false, "n": "Kumru Teker", "d": "Pizza sosu, mozzarella, sucuk, sosis, salam", "img": "yakin", "badge": ""},
      {"id": "kl4", "on": true, "out": false, "n": "Acılı Teker", "d": "Pizza sosu, mozzarella, sucuk, mantar, küp domates, jalapeno biber, susam", "img": "karisik", "badge": "Acılı"},
      {"id": "kl5", "on": true, "out": false, "n": "Vejetaryen Teker", "d": "Pizza sosu, mozzarella, cherry domates, yeşil ve kırmızı biber, zeytin, mısır, mantar", "img": "vejetaryen", "badge": "Etsiz"}
    ]},
    {"id": "gurme", "on": true, "title": "Gurme tekerler", "sub": "Füme kaburga, kavurma, ton balığı ve daha fazlası.", "banner": "tire-roka", "inMenus": false, "prices": {"M": 400, "L": 550, "J": 750}, "items": [
      {"id": "gr1", "on": true, "out": false, "n": "Tavuklu Teker", "d": "Pizza sosu, mozzarella, tavuk, mantar, barbekü sos", "img": "tavuklu", "badge": ""},
      {"id": "gr2", "on": true, "out": false, "n": "Füme Kaburgalı Teker", "d": "Pizza sosu, mozzarella, füme kaburga, kırmızı biber, cheddar peyniri, roka", "img": "roka", "badge": ""},
      {"id": "gr3", "on": true, "out": false, "n": "Ton Balıklı Teker", "d": "Pizza sosu, mozzarella, ton balığı, kırmızı soğan, mısır", "img": "sosisli", "badge": ""},
      {"id": "gr4", "on": true, "out": false, "n": "Kavurmalı Teker", "d": "Pizza sosu, mozzarella, kavurma, yeşil biber, soğan, roka", "img": "tire-roka", "badge": ""},
      {"id": "gr5", "on": true, "out": false, "n": "4 Peynirli Teker", "d": "Pizza sosu, mozzarella, beyaz peynir, cheddar, hellim peyniri", "img": "peynirli", "badge": ""}
    ]}
  ],
  "aparatif": [
    {"id": "a1", "on": true, "out": false, "n": "Parmak Patates", "d": "Çıtır parmak patates kızartması", "p": 100, "o": [], "img": "patates"},
    {"id": "a2", "on": true, "out": false, "n": "Soğan Halkası", "d": "Çıtır kaplamalı soğan halkası", "p": 0, "o": [{"l": "3'lü", "p": 75}, {"l": "6'lı", "p": 110}, {"l": "9'lu", "p": 130}], "img": "sogan-halkasi"},
    {"id": "a3", "on": true, "out": false, "n": "Çıtır Tavuk", "d": "Çıtır kaplamalı tavuk parçaları", "p": 0, "o": [{"l": "3'lü", "p": 120}, {"l": "6'lı", "p": 210}, {"l": "9'lu", "p": 290}], "img": "citir-tavuk"},
    {"id": "a4", "on": true, "out": false, "n": "Nugget", "d": "Altın sarısı tavuk nugget", "p": 0, "o": [{"l": "3'lü", "p": 90}, {"l": "6'lı", "p": 140}, {"l": "9'lu", "p": 170}], "img": "nugget"}
  ],
  "tatli": [],
  "drinkSizes": [{"l": "Kutu 33 cl", "s": "Kutu", "p": 75}, {"l": "Şişe 1 L", "s": "1 L", "p": 100}],
  "drinks": [
    {"id": "d1", "on": true, "out": false, "n": "Pepsi", "img": "kola"},
    {"id": "d2", "on": true, "out": false, "n": "Pepsi Max", "img": "kola"},
    {"id": "d3", "on": true, "out": false, "n": "Yedigün", "img": "ice-tea"},
    {"id": "d4", "on": true, "out": false, "n": "7Up", "img": "kola"},
    {"id": "d5", "on": true, "out": false, "n": "Lipton Ice Tea Şeftali", "img": "ice-tea"}
  ],
  "others": [
    {"id": "o1", "on": true, "out": false, "n": "Ayran", "p": 30, "img": "ice-tea"},
    {"id": "o2", "on": true, "out": false, "n": "Soda", "p": 30, "img": "kola"},
    {"id": "o3", "on": true, "out": false, "n": "Su", "p": 20, "img": "kola"}
  ],
  "sauces": [
    {"id": "x1", "on": true, "out": false, "n": "Ranch Sos", "p": 15},
    {"id": "x2", "on": true, "out": false, "n": "Barbekü Sos", "p": 15},
    {"id": "x3", "on": true, "out": false, "n": "Acı Sos", "p": 15},
    {"id": "x4", "on": true, "out": false, "n": "Sarımsaklı Mayonez", "p": 15},
    {"id": "x5", "on": true, "out": false, "n": "Ketçap", "p": 5},
    {"id": "x6", "on": true, "out": false, "n": "Mayonez", "p": 5},
    {"id": "x7", "on": true, "out": false, "n": "Pizza Baharatı", "p": 5}
  ]
};
