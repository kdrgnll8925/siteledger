const express = require('express');
const { otomatikDonemOlustur } = require('../cron/aylikAidatOlustur');

module.exports = function (db, tokenDogrula, sadeceGorevli) {
  const router = express.Router();

  // 1. GET: Tüm aidat dönemlerini listele (Sakin ve Görevli)
  router.get('/', tokenDogrula, (req, res) => {
    const query = 'SELECT * FROM aidat_donemleri ORDER BY yil DESC, ay DESC';

    db.query(query, (err, results) => {
      if (err) {
        console.error("Dönemler listelenirken hata:", err);
        return res.status(500).json({ basarili: false, hata: 'Dönemler getirilirken bir hata oluştu.' });
      }
      res.json({ basarili: true, veriler: results });
    });
  });

  // 2. POST: Yeni dönem ekle (Sadece Görevli)
  router.post('/', tokenDogrula, sadeceGorevli, (req, res) => {
    const { yil, ay, belirlenen_tutar } = req.body;

    if (!yil || !ay || !belirlenen_tutar) {
      return res.status(400).json({ basarili: false, hata: 'yil, ay ve belirlenen_tutar alanları zorunludur.' });
    }

    if (ay < 1 || ay > 12) {
      return res.status(400).json({ basarili: false, hata: 'ay değeri 1 ile 12 arasında olmalıdır.' });
    }

    const query = 'INSERT INTO aidat_donemleri (yil, ay, belirlenen_tutar) VALUES (?, ?, ?)';
    db.query(query, [yil, ay, belirlenen_tutar], (err, results) => {
      if (err) {
        console.error("Dönem eklenirken hata:", err);
        // Unique constraint kontrolü (Aynı yıl ve aya ait kayıt varsa)
        if (err.code === 'ER_DUP_ENTRY') {
          return res.status(400).json({ basarili: false, hata: 'Bu dönem zaten eklenmiş.' });
        }
        return res.status(500).json({ basarili: false, hata: 'Dönem eklenirken bir hata oluştu.' });
      }

      res.status(201).json({
        basarili: true,
        mesaj: 'Dönem eklendi.',
        id: results.insertId
      });
    });
  });

  router.post('/otomatik-tetikle', tokenDogrula, sadeceGorevli, (req, res) => {
    otomatikDonemOlustur(db);
    res.json({ basarili: true, mesaj: 'Otomatik dönem oluşturma tetiklendi, birkaç saniye içinde dönem listesinde görünecek.' });
  });

  return router;
};
