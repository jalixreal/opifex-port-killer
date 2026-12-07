<div align="center">

# OPİFEX PORT KILLER

**Açık TCP Portlarını Görüntüleyen ve Tek Tuşla Kapatan Mor Temalı CLI**

![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Zero Deps](https://img.shields.io/badge/Dependencies-Zero-8B5CF6?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)
[![Opifex](https://img.shields.io/badge/Web-opifex.com.tr-7C3AED?style=for-the-badge)](https://opifex.com.tr/)

</div>

---

## Önizleme

<div align="center">
  <img src="preview.svg?v=2" alt="OPİFEX PORT KILLER Terminal Önizleme" width="100%" />
</div>

## Özellikler

- **Canlı Port Tablosu:** Dinlemede (*LISTENING*) olan tüm TCP portlarını, PID numarasını ve uygulama adını renkli tabloda listeler.
- **Tek Komutla Port Kapatma:** `EADDRINUSE` hatası aldığınızda `node opifex_port_killer.js 3000` yazarak portu saniyeler içinde temizler.
- **Etkileşimli Yenileme:** Terminalde `r` ile listeyi yenileyebilir, port numarası yazıp anında kapatabilirsiniz.
- **Çapraz Platform & Sıfır Bağımlılık:** Windows (`netstat`/`tasklist`/`taskkill`) ve macOS/Linux (`lsof`) üzerinde `npm install` olmadan çalışır.

## Kurulum & Çalıştırma

- **Gereksinim:** Node.js v18 veya üzeri
- Windows'ta `OPIFEX_PORT_KILLER.bat` dosyasına çift tıklayabilir veya terminalden çalıştırabilirsiniz:

```bash
# Etkileşimli mod
node opifex_port_killer.js

# Sadece açık portları listele
node opifex_port_killer.js --list

# Belirli bir portu doğrudan kapat
node opifex_port_killer.js 3000
```

## Lisans

Bu proje [MIT Lisansı](LICENSE) ile lisanslanmıştır.

---

<div align="center">

⚡ **[Opifex](https://opifex.com.tr/)** tarafından geliştirildi · Daha fazla proje ve araç için **[opifex.com.tr](https://opifex.com.tr/)** adresini ziyaret edin.

</div>
