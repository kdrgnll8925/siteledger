const express = require('express');
const { auditKaydet } = require('../middleware/audit');

module.exports = function (db, tokenDogrula, sadeceGorevli) {
  const router = express.Router();

  // 1. GET / (Tüm harcamaları listele - Herkes görebilir)
  router.get('/', tokenDogrula, (req, res) => {
    const query = `
      SELECT h.id, h.tarih, h.kategori, h.tutar, h.aciklama, h.fis_fotograf_url, k.ad_soyad AS giren_ad_soyad,
        EXISTS(SELECT 1 FROM ek_giderler eg WHERE eg.harcama_id = h.id) AS ek_gidere_bagli
      FROM harcamalar h
      LEFT JOIN kullanicilar k ON h.giren_kullanici_id = k.id
      ORDER BY h.tarih DESC, h.id DESC
    `;

    db.query(query, (err, results) => {
      if (err) {
        console.error("Harcamalar getirilirken hata:", err);
        return res.status(500).json({ basarili: false, hata: 'Harcamalar getirilirken bir hata oluştu.' });
      }
      const formatli = results.map(r => ({ ...r, ek_gidere_bagli: !!r.ek_gidere_bagli }));
      res.json({ basarili: true, veriler: formatli });
    });
  });

  // 2. GET /ozet (Harcama özeti - Herkes görebilir)
  router.get('/ozet', tokenDogrula, (req, res) => {
    const toplamQuery = 'SELECT SUM(tutar) AS toplam_harcama FROM harcamalar';
    const kategoriQuery = 'SELECT kategori, SUM(tutar) AS toplam FROM harcamalar GROUP BY kategori';

    db.query(toplamQuery, (err1, results1) => {
      if (err1) {
        console.error("Toplam harcama hesaplanırken hata:", err1);
        return res.status(500).json({ basarili: false, hata: 'Harcama özeti oluşturulurken bir hata oluştu.' });
      }

      const toplamHarcama = results1[0].toplam_harcama || 0;

      db.query(kategoriQuery, (err2, results2) => {
        if (err2) {
          console.error("Kategori dağılımı hesaplanırken hata:", err2);
          return res.status(500).json({ basarili: false, hata: 'Harcama özeti oluşturulurken bir hata oluştu.' });
        }

        res.json({
          basarili: true,
          toplam_harcama: parseFloat(toplamHarcama),
          kategori_dagilimi: results2.map(row => ({
            kategori: row.kategori,
            toplam: parseFloat(row.toplam)
          }))
        });
      });
    });
  });

  // 3. POST / (Yeni harcama ekle - Sadece Görevli)
  router.post('/', tokenDogrula, sadeceGorevli, (req, res) => {
    const { tarih, kategori, tutar, aciklama, fis_fotograf_url } = req.body;

    if (!tarih || !kategori || !tutar) {
      return res.status(400).json({ basarili: false, hata: 'tarih, kategori ve tutar alanları zorunludur.' });
    }

    const girenKullaniciId = req.kullanici.id;
    const not = aciklama || null;
    const fis = fis_fotograf_url || null;

    const query = 'INSERT INTO harcamalar (tarih, kategori, tutar, aciklama, fis_fotograf_url, giren_kullanici_id) VALUES (?, ?, ?, ?, ?, ?)';
    db.query(query, [tarih, kategori, tutar, not, fis, girenKullaniciId], (err, results) => {
      if (err) {
        console.error("Harcama eklenirken hata:", err);
        return res.status(500).json({ basarili: false, hata: 'Harcama eklenirken bir hata oluştu.' });
      }

      const yeniKayitId = results.insertId;
      auditKaydet(db, req.kullanici.id, 'ekleme', 'harcamalar', yeniKayitId, `Harcama eklendi: ${kategori} - ${tutar} TL`);

      res.status(201).json({
        basarili: true,
        mesaj: 'Harcama eklendi.',
        id: yeniKayitId
      });
    });
  });

  // 4. DELETE /:id (Harcama sil - Sadece Görevli)
  router.delete('/:id', tokenDogrula, sadeceGorevli, (req, res) => {
    const id = req.params.id;

    // Önce silinecek kaydın bilgilerini alıyoruz ki audit log'a düzgünce yazalım
    db.query('SELECT kategori, tutar FROM harcamalar WHERE id = ?', [id], (errSelect, resultsSelect) => {
      if (errSelect) {
        console.error("Silinecek harcama kontrol edilirken hata:", errSelect);
        return res.status(500).json({ basarili: false, hata: 'Silme işlemi öncesi kayıt kontrol edilemedi.' });
      }

      if (resultsSelect.length === 0) {
        return res.status(404).json({ basarili: false, hata: 'Silinecek kayıt bulunamadı.' });
      }

      const silinenKayit = resultsSelect[0];

      // Kaydı siliyoruz
      db.query('DELETE FROM harcamalar WHERE id = ?', [id], (errDelete) => {
        if (errDelete) {
          console.error("Harcama silinirken hata:", errDelete);
          return res.status(500).json({ basarili: false, hata: 'Harcama silinirken bir hata oluştu.' });
        }

        auditKaydet(db, req.kullanici.id, 'silme', 'harcamalar', id, `Harcama silindi: ${silinenKayit.kategori} - ${silinenKayit.tutar} TL`);

        res.json({ basarili: true, mesaj: 'Harcama silindi.' });
      });
    });
  });

  return router;
};
