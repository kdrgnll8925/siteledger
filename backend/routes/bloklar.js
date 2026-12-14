const express = require('express');

// server.js'den gelen db, tokenDogrula ve sadeceGorevli parametrelerini alıyoruz
module.exports = function (db, tokenDogrula, sadeceGorevli) {
  const router = express.Router();

  // 1. GET: Tüm blokları listeleme (Sakin ve Görevli görebilir)
  router.get('/', tokenDogrula, (req, res) => {
    db.query('SELECT * FROM bloklar', (err, results) => {
      if (err) {
        console.error("Bloklar listelenirken hata:", err);
        return res.status(500).json({ basarili: false, hata: 'Bloklar getirilirken bir hata oluştu.' });
      }
      res.json({ basarili: true, veriler: results });
    });
  });

  // 2. POST: Yeni blok ekleme (Sadece Görevli ekleyebilir)
  router.post('/', tokenDogrula, sadeceGorevli, (req, res) => {
    const { blok_adi } = req.body;

    if (!blok_adi || !blok_adi.trim()) {
      return res.status(400).json({ basarili: false, hata: 'Lütfen blok adını giriniz.' });
    }

    const temizBlokAdi = blok_adi.trim();

    db.query('INSERT INTO bloklar (blok_adi) VALUES (?)', [temizBlokAdi], (err) => {
      if (err) {
        if (err.code === 'ER_DUP_ENTRY') {
          return res.status(400).json({ basarili: false, hata: 'Bu isimde bir blok zaten mevcut (büyük/küçük harf fark etmez).' });
        }
        console.error("Blok eklenirken hata:", err);
        return res.status(500).json({ basarili: false, hata: 'Blok eklenirken bir hata oluştu.' });
      }
      res.status(201).json({ basarili: true, mesaj: 'Blok başarıyla eklendi.' });
    });
  });

  return router;
};