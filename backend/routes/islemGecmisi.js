const express = require('express');

// server.js'den gelen db, tokenDogrula ve sadeceGorevli parametrelerini alıyoruz
module.exports = function (db, tokenDogrula, sadeceGorevli) {
  const router = express.Router();

  // GET: Son 200 işlem kaydı, en yeni en üstte (Sadece Görevli görebilir)
  router.get('/', tokenDogrula, sadeceGorevli, (req, res) => {
    const query = `
      SELECT ig.id, ig.islem_tarihi, ig.islem_tipi, ig.tablo_adi, ig.kayit_id, ig.detay,
             k.ad_soyad AS kullanici_ad_soyad
      FROM islem_gecmisi ig
      JOIN kullanicilar k ON k.id = ig.kullanici_id
      ORDER BY ig.islem_tarihi DESC, ig.id DESC
      LIMIT 200
    `;

    db.query(query, (err, results) => {
      if (err) {
        console.error("İşlem geçmişi listelenirken hata:", err);
        return res.status(500).json({ basarili: false, hata: 'İşlem geçmişi getirilirken bir hata oluştu.' });
      }
      res.json({ basarili: true, veriler: results });
    });
  });

  return router;
};
