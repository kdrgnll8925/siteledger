const express = require('express');
const { auditKaydet } = require('../middleware/audit');

module.exports = function (db, tokenDogrula, sadeceGorevli) {
  const router = express.Router();

  // 1. GET / (Tüm ek gelirleri listele - Herkes görebilir)
  router.get('/', tokenDogrula, (req, res) => {
    const query = 'SELECT * FROM ek_gelirler ORDER BY tarih DESC, id DESC';

    db.query(query, (err, results) => {
      if (err) {
        console.error("Ek gelirler getirilirken hata:", err);
        return res.status(500).json({ basarili: false, hata: 'Ek gelirler getirilirken bir hata oluştu.' });
      }
      res.json({ basarili: true, veriler: results });
    });
  });

  // 2. GET /ozet (Ek gelir özeti - Herkes görebilir)
  router.get('/ozet', tokenDogrula, (req, res) => {
    const query = 'SELECT SUM(tutar) AS toplam_ek_gelir FROM ek_gelirler';

    db.query(query, (err, results) => {
      if (err) {
        console.error("Toplam ek gelir hesaplanırken hata:", err);
        return res.status(500).json({ basarili: false, hata: 'Ek gelir özeti oluşturulurken bir hata oluştu.' });
      }

      const toplam = results[0].toplam_ek_gelir || 0;
      res.json({ basarili: true, toplam_ek_gelir: parseFloat(toplam) });
    });
  });

  // 3. POST / (Yeni ek gelir ekle - Sadece Görevli)
  router.post('/', tokenDogrula, sadeceGorevli, (req, res) => {
    const { tarih, kaynak, tutar, aciklama } = req.body;

    if (!tarih || !kaynak || !tutar) {
      return res.status(400).json({ basarili: false, hata: 'tarih, kaynak ve tutar alanları zorunludur.' });
    }

    const not = aciklama || null;

    const query = 'INSERT INTO ek_gelirler (tarih, kaynak, tutar, aciklama) VALUES (?, ?, ?, ?)';
    db.query(query, [tarih, kaynak, tutar, not], (err, results) => {
      if (err) {
        console.error("Ek gelir eklenirken hata:", err);
        return res.status(500).json({ basarili: false, hata: 'Ek gelir eklenirken bir hata oluştu.' });
      }

      const yeniKayitId = results.insertId;
      auditKaydet(db, req.kullanici.id, 'ekleme', 'ek_gelirler', yeniKayitId, `Ek gelir eklendi: ${kaynak} - ${tutar} TL`);

      res.status(201).json({
        basarili: true,
        mesaj: 'Ek gelir eklendi.',
        id: yeniKayitId
      });
    });
  });

  // 4. DELETE /:id (Ek gelir sil - Sadece Görevli)
  router.delete('/:id', tokenDogrula, sadeceGorevli, (req, res) => {
    const id = req.params.id;

    // Önce silinecek kaydın bilgilerini alıyoruz ki audit log'a düzgünce yazalım
    db.query('SELECT kaynak, tutar FROM ek_gelirler WHERE id = ?', [id], (errSelect, resultsSelect) => {
      if (errSelect) {
        console.error("Silinecek ek gelir kontrol edilirken hata:", errSelect);
        return res.status(500).json({ basarili: false, hata: 'Silme işlemi öncesi kayıt kontrol edilemedi.' });
      }

      if (resultsSelect.length === 0) {
        return res.status(404).json({ basarili: false, hata: 'Silinecek kayıt bulunamadı.' });
      }

      const silinenKayit = resultsSelect[0];

      // Kaydı siliyoruz
      db.query('DELETE FROM ek_gelirler WHERE id = ?', [id], (errDelete) => {
        if (errDelete) {
          console.error("Ek gelir silinirken hata:", errDelete);
          return res.status(500).json({ basarili: false, hata: 'Ek gelir silinirken bir hata oluştu.' });
        }

        auditKaydet(db, req.kullanici.id, 'silme', 'ek_gelirler', id, `Ek gelir silindi: ${silinenKayit.kaynak} - ${silinenKayit.tutar} TL`);

        res.json({ basarili: true, mesaj: 'Ek gelir silindi.' });
      });
    });
  });

  return router;
};
