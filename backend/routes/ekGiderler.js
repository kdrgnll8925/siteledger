const express = require('express');
const { auditKaydet } = require('../middleware/audit');

module.exports = function (db, tokenDogrula, sadeceGorevli) {
  const router = express.Router();

  // 1. POST / (Yeni ortak gider oluştur - Sadece Görevli)
  router.post('/', tokenDogrula, sadeceGorevli, (req, res) => {
    const { tarih, aciklama, toplam_tutar, fatura_url } = req.body;

    if (!tarih || !aciklama || !toplam_tutar) {
      return res.status(400).json({ basarili: false, hata: 'tarih, aciklama ve toplam_tutar alanları zorunludur.' });
    }

    // Önce güncel sakin sayısını say (daire_id'si atanmış sakinler)
    db.query("SELECT COUNT(*) AS sayi FROM kullanicilar WHERE rol = 'sakin' AND daire_id IS NOT NULL", (sayimErr, sayimSonuc) => {
      if (sayimErr) {
        console.error(sayimErr);
        return res.status(500).json({ basarili: false, hata: 'Sakin sayısı hesaplanırken hata oluştu.' });
      }

      const sakinSayisi = sayimSonuc[0].sayi;
      if (sakinSayisi === 0) {
        return res.status(400).json({ basarili: false, hata: 'Sistemde kayıtlı sakin yok, gider paylaştırılamaz.' });
      }

      db.query("SELECT daire_id FROM kullanicilar WHERE rol = 'sakin' AND daire_id IS NOT NULL", (daireErr, daireSonuc) => {
        if (daireErr) {
          console.error(daireErr);
          return res.status(500).json({ basarili: false, hata: 'Daire listesi alınırken hata oluştu.' });
        }
        const daireIdleri = daireSonuc.map(r => r.daire_id);

        const daireBasiTutar = Number((Number(toplam_tutar) / sakinSayisi).toFixed(2));

        const tarihObj = new Date(tarih);
        tarihObj.setDate(tarihObj.getDate() + 30);
        const sonOdemeTarihi = tarihObj.toISOString().split('T')[0];

        // Önce şeffaflık için harcamalar tablosuna kayıt aç
        const harcamaQuery = 'INSERT INTO harcamalar (tarih, kategori, tutar, aciklama, fis_fotograf_url, giren_kullanici_id) VALUES (?, ?, ?, ?, ?, ?)';
        db.query(harcamaQuery, [tarih, 'Ortak Gider', toplam_tutar, aciklama, fatura_url || null, req.kullanici.id], (harcamaErr, harcamaSonuc) => {
          if (harcamaErr) {
            console.error(harcamaErr);
            return res.status(500).json({ basarili: false, hata: 'Harcama kaydı oluşturulurken hata oluştu.' });
          }

          const harcamaId = harcamaSonuc.insertId;

          const ekGiderQuery = 'INSERT INTO ek_giderler (tarih, aciklama, toplam_tutar, daire_basi_tutar, fatura_url, harcama_id, sakin_sayisi, son_odeme_tarihi, olusturan_kullanici_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)';
          db.query(ekGiderQuery, [tarih, aciklama, toplam_tutar, daireBasiTutar, fatura_url || null, harcamaId, sakinSayisi, sonOdemeTarihi, req.kullanici.id], (ekErr, ekSonuc) => {
            if (ekErr) {
              console.error(ekErr);
              return res.status(500).json({ basarili: false, hata: 'Ortak gider kaydı oluşturulurken hata oluştu.' });
            }

            const ekGiderId = ekSonuc.insertId;
            const uyelikDegerleri = daireIdleri.map(daireId => [ekGiderId, daireId]);

            db.query('INSERT INTO ek_gider_daireler (ek_gider_id, daire_id) VALUES ?', [uyelikDegerleri], (uyelikErr) => {
              if (uyelikErr) {
                console.error('Üyelik kaydı oluşturulurken hata:', uyelikErr);
                // Kritik değil, sadece logla, response'u yine de başarılı gönder
              }

              auditKaydet(db, req.kullanici.id, 'ekleme', 'ek_giderler', ekGiderId, `Ortak gider eklendi: ${aciklama} - ${toplam_tutar} TL (${sakinSayisi} sakine, kişi başı ${daireBasiTutar} TL)`);

              res.status(201).json({
                basarili: true,
                mesaj: `Ortak gider oluşturuldu. ${sakinSayisi} sakine kişi başı ${daireBasiTutar} TL olarak paylaştırıldı.`,
                id: ekGiderId
              });
            });
          });
        });
      });
    });
  });

  // 2. GET / (Tüm ortak giderleri listele - herkes görebilir, şeffaflık)
  router.get('/', tokenDogrula, (req, res) => {
    const query = `
      SELECT eg.id, eg.tarih, eg.aciklama, eg.toplam_tutar, eg.daire_basi_tutar, eg.fatura_url, eg.sakin_sayisi, eg.son_odeme_tarihi,
        (SELECT COUNT(*) FROM ek_gider_odemeleri eo WHERE eo.ek_gider_id = eg.id AND eo.durum = 'onaylandi') AS odeyen_sayisi
      FROM ek_giderler eg
      ORDER BY eg.tarih DESC, eg.id DESC
    `;
    db.query(query, (err, results) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ basarili: false, hata: 'Ortak giderler getirilirken bir hata oluştu.' });
      }
      res.json({ basarili: true, veriler: results });
    });
  });

  router.get('/:id/detay', tokenDogrula, sadeceGorevli, (req, res) => {
    const ek_gider_id = req.params.id;
    const query = `
      SELECT b.blok_adi, d.daire_no,
        EXISTS(SELECT 1 FROM ek_gider_odemeleri eo WHERE eo.ek_gider_id = egd.ek_gider_id AND eo.daire_id = d.id AND eo.durum = 'onaylandi') AS odendi_mi
      FROM ek_gider_daireler egd
      INNER JOIN daireler d ON egd.daire_id = d.id
      INNER JOIN bloklar b ON d.blok_id = b.id
      WHERE egd.ek_gider_id = ?
      ORDER BY b.blok_adi ASC, d.daire_no ASC
    `;
    db.query(query, [ek_gider_id], (err, results) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ basarili: false, hata: 'Detay getirilirken hata oluştu.' });
      }
      const formatli = results.map(r => ({ blok_adi: r.blok_adi, daire_no: r.daire_no, odendi_mi: !!r.odendi_mi }));
      res.json({ basarili: true, veriler: formatli });
    });
  });

  router.delete('/:id', tokenDogrula, sadeceGorevli, (req, res) => {
    const id = req.params.id;

    db.query('SELECT harcama_id, aciklama, toplam_tutar FROM ek_giderler WHERE id = ?', [id], (selectErr, selectSonuc) => {
      if (selectErr) {
        console.error(selectErr);
        return res.status(500).json({ basarili: false, hata: 'Kayıt kontrol edilirken hata oluştu.' });
      }
      if (selectSonuc.length === 0) {
        return res.status(404).json({ basarili: false, hata: 'Ortak gider bulunamadı.' });
      }

      const { harcama_id, aciklama, toplam_tutar } = selectSonuc[0];

      // Önce ek_giderler kaydını sil (ON DELETE CASCADE sayesinde bağlı ödeme/üyelik kayıtları da silinir)
      db.query('DELETE FROM ek_giderler WHERE id = ?', [id], (delErr) => {
        if (delErr) {
          console.error(delErr);
          return res.status(500).json({ basarili: false, hata: 'Ortak gider silinirken hata oluştu.' });
        }

        // Bağlı harcama kaydını da sil
        db.query('DELETE FROM harcamalar WHERE id = ?', [harcama_id], (harcamaDelErr) => {
          if (harcamaDelErr) {
            console.error(harcamaDelErr);
            // Kritik değil, ek_giderler zaten silindi, logla ve devam et
          }

          auditKaydet(db, req.kullanici.id, 'silme', 'ek_giderler', id, `Ortak gider silindi: ${aciklama} - ${toplam_tutar} TL`);

          res.json({ basarili: true, mesaj: 'Ortak gider ve bağlı kayıtlar silindi.' });
        });
      });
    });
  });

  return router;
};
