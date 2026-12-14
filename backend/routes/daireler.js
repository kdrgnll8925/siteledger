const express = require('express');
const { auditKaydet } = require('../middleware/audit');

// server.js'den gelen db, tokenDogrula ve sadeceGorevli parametrelerini alıyoruz
module.exports = function (db, tokenDogrula, sadeceGorevli) {
  const router = express.Router();

  // 1. GET: Tüm daireleri listeleme (Sakin ve Görevli görebilir)
  router.get('/', tokenDogrula, (req, res) => {
    const query = `
      SELECT d.*, b.blok_adi 
      FROM daireler d
      LEFT JOIN bloklar b ON d.blok_id = b.id
      ORDER BY b.blok_adi, CAST(d.daire_no AS UNSIGNED)
    `;

    db.query(query, (err, results) => {
      if (err) {
        console.error("Daireler listelenirken hata:", err);
        return res.status(500).json({ basarili: false, hata: 'Daireler getirilirken bir hata oluştu.' });
      }
      res.json({ basarili: true, veriler: results });
    });
  });

  // 2. POST: Yeni daire ekleme (Sadece Görevli ekleyebilir)
  router.post('/', tokenDogrula, sadeceGorevli, (req, res) => {
    const { blok_id, daire_no, kat, aylik_aidat_tutari } = req.body;

    const temizDaireNo = daire_no ? String(daire_no).trim() : '';

    if (!blok_id || !temizDaireNo) {
      return res.status(400).json({ basarili: false, hata: 'blok_id ve daire_no alanları zorunludur.' });
    }

    if (!/^[0-9]+$/.test(temizDaireNo)) {
      return res.status(400).json({ basarili: false, hata: 'Daire no sadece rakamlardan oluşmalıdır.' });
    }

    const daireKat = (kat !== undefined && kat !== '') ? kat : null;
    const aidatTutari = aylik_aidat_tutari ? Number(aylik_aidat_tutari) : 0;

    const query = 'INSERT INTO daireler (blok_id, daire_no, kat, aylik_aidat_tutari) VALUES (?, ?, ?, ?)';
    db.query(query, [blok_id, temizDaireNo, daireKat, aidatTutari], (err, results) => {
      if (err) {
        if (err.code === 'ER_DUP_ENTRY') {
          return res.status(400).json({ basarili: false, hata: 'Bu blokta bu numarada bir daire zaten kayıtlı.' });
        }
        console.error("Daire eklenirken hata:", err);
        return res.status(500).json({ basarili: false, hata: 'Daire eklenirken bir hata oluştu.' });
      }
      res.status(201).json({
        basarili: true,
        mesaj: 'Daire başarıyla eklendi.',
        id: results.insertId
      });
    });
  });

  // 3. PUT: Aidat tutarını güncelleme (Sadece Görevli)
  router.put('/:id/aidat-guncelle', tokenDogrula, sadeceGorevli, (req, res) => {
    const { id } = req.params;
    const { aylik_aidat_tutari } = req.body;

    const aidatTutari = Number(aylik_aidat_tutari);

    if (isNaN(aidatTutari) || aidatTutari <= 0) {
      return res.status(400).json({ basarili: false, hata: 'Geçerli bir tutar giriniz.' });
    }

    const query = 'UPDATE daireler SET aylik_aidat_tutari = ? WHERE id = ?';
    db.query(query, [aidatTutari, id], (err, results) => {
      if (err) {
        console.error("Aidat güncellenirken hata:", err);
        return res.status(500).json({ basarili: false, hata: 'Aidat güncellenirken bir hata oluştu.' });
      }

      if (results.affectedRows === 0) {
        return res.status(404).json({ basarili: false, hata: 'İlgili daire bulunamadı.' });
      }

      auditKaydet(db, req.kullanici.id, 'guncelleme', 'daireler', id, `Daire aidatı ${aidatTutari} TL olarak güncellendi`);

      res.json({ basarili: true, mesaj: 'Aidat tutarı güncellendi.' });
    });
  });

  return router;
};