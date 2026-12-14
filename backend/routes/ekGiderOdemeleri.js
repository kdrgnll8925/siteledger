const express = require('express');
const { auditKaydet } = require('../middleware/audit');

// Onay/ret sadece "beklemede" olan talepler için yapılır.
// Kayıt yoksa 404, zaten onaylanmış/reddedilmişse 400 döner.
function islenmemisTalepYaniti(db, tablo, id, res) {
  db.query(`SELECT durum FROM ${tablo} WHERE id = ?`, [id], (err, rows) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ basarili: false, hata: 'Kayıt kontrol edilirken hata oluştu.' });
    }
    if (rows.length === 0) {
      return res.status(404).json({ basarili: false, hata: 'İlgili ödeme kaydı bulunamadı.' });
    }
    const durumMetni = rows[0].durum === 'onaylandi' ? 'onaylanmış' : 'reddedilmiş';
    return res.status(400).json({ basarili: false, hata: `Bu ödeme talebi zaten ${durumMetni}, tekrar işlem yapılamaz.` });
  });
}

module.exports = function (db, tokenDogrula, sadeceGorevli) {
  const router = express.Router();

  // 1. POST / (Talep oluştur - hem sakin hem görevli)
  router.post('/', tokenDogrula, (req, res) => {
    let { ek_gider_id, odeme_tarihi, aciklama, dekont_url, daire_id } = req.body;

    if (!ek_gider_id) {
      return res.status(400).json({ basarili: false, hata: 'ek_gider_id alanı zorunludur.' });
    }

    let islemDaireId;
    let talepEden;
    let durum;
    let onaylayanKullaniciId = null;
    let onayTarihi = null;

    if (req.kullanici.rol === 'sakin') {
      islemDaireId = req.kullanici.daire_id;
      talepEden = 'sakin';
      durum = 'beklemede';
    } else if (req.kullanici.rol === 'gorevli') {
      if (!daire_id) {
        return res.status(400).json({ basarili: false, hata: 'Görevli olarak eklerken daire_id belirtmek zorunludur.' });
      }
      islemDaireId = daire_id;
      talepEden = 'gorevli';
      durum = 'onaylandi';
      onaylayanKullaniciId = req.kullanici.id;
    } else {
      return res.status(403).json({ basarili: false, hata: 'Geçersiz kullanıcı rolü.' });
    }

    const tarih = odeme_tarihi || new Date().toISOString().split('T')[0];
    const not = aciklama || null;

    // Tutar için ek_giderler tablosundan daire_basi_tutar çekilir
    db.query("SELECT daire_basi_tutar, aciklama FROM ek_giderler WHERE id = ?", [ek_gider_id], (errGider, resGider) => {
      if (errGider) {
        console.error(errGider);
        return res.status(500).json({ basarili: false, hata: 'Ek gider bilgisi alınırken hata oluştu.' });
      }
      if (resGider.length === 0) {
        return res.status(404).json({ basarili: false, hata: 'İlgili ek gider bulunamadı.' });
      }

      const odenen_tutar = resGider[0].daire_basi_tutar;
      const giderAciklamasi = resGider[0].aciklama;

      let query;
      let queryParams;

      if (req.kullanici.rol === 'gorevli') {
        query = 'INSERT INTO ek_gider_odemeleri (daire_id, ek_gider_id, odenen_tutar, odeme_tarihi, aciklama, dekont_url, talep_eden, durum, onaylayan_kullanici_id, onay_tarihi) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())';
        queryParams = [islemDaireId, ek_gider_id, odenen_tutar, tarih, not, dekont_url || null, talepEden, durum, onaylayanKullaniciId];
      } else {
        query = 'INSERT INTO ek_gider_odemeleri (daire_id, ek_gider_id, odenen_tutar, odeme_tarihi, aciklama, dekont_url, talep_eden, durum, onaylayan_kullanici_id, onay_tarihi) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)';
        queryParams = [islemDaireId, ek_gider_id, odenen_tutar, tarih, not, dekont_url || null, talepEden, durum, onaylayanKullaniciId, onayTarihi];
      }

      const insertOdeme = () => {
        db.query(query, queryParams, (err, results) => {
          if (err) {
            console.error("Ek gider ödemesi eklenirken hata:", err);
            return res.status(500).json({ basarili: false, hata: 'Ödeme eklenirken bir hata oluştu.' });
          }

          const yeniKayitId = results.insertId;
          auditKaydet(db, req.kullanici.id, 'ekleme', 'ek_gider_odemeleri', yeniKayitId, `${req.kullanici.rol} tarafından '${giderAciklamasi}' ek gideri için ödeme kaydı oluşturuldu`);

          res.status(201).json({
            basarili: true,
            mesaj: req.kullanici.rol === 'sakin' ? 'Ödeme talebi oluşturuldu.' : 'Ödeme başarıyla eklendi.',
            id: yeniKayitId
          });
        });
      };

      if (req.kullanici.rol === 'sakin') {
        db.query("SELECT id FROM ek_gider_daireler WHERE ek_gider_id = ? AND daire_id = ?", [ek_gider_id, islemDaireId], (uyelikErr, uyelikSonuc) => {
          if (uyelikErr) {
            console.error(uyelikErr);
            return res.status(500).json({ basarili: false, hata: 'Üyelik kontrolü sırasında hata oluştu.' });
          }
          if (uyelikSonuc.length === 0) {
            return res.status(403).json({ basarili: false, hata: 'Bu ek gidere dahil değilsiniz.' });
          }
          const kontrolQuery = "SELECT id FROM ek_gider_odemeleri WHERE daire_id = ? AND ek_gider_id = ? AND durum = 'beklemede'";
          db.query(kontrolQuery, [islemDaireId, ek_gider_id], (kontrolErr, kontrolSonuc) => {
            if (kontrolErr) {
              console.error(kontrolErr);
              return res.status(500).json({ basarili: false, hata: 'Kontrol sırasında bir hata oluştu.' });
            }
            if (kontrolSonuc.length > 0) {
              return res.status(400).json({ basarili: false, hata: 'Bu gider için zaten bekleyen bir ödeme talebiniz var.' });
            }
            insertOdeme();
          });
        });
      } else {
        const kontrolQueryGorevli = "SELECT id FROM ek_gider_odemeleri WHERE daire_id = ? AND ek_gider_id = ? AND durum = 'onaylandi'";
        db.query(kontrolQueryGorevli, [islemDaireId, ek_gider_id], (kontrolErr, kontrolSonuc) => {
          if (kontrolErr) {
            console.error(kontrolErr);
            return res.status(500).json({ basarili: false, hata: 'Kontrol sırasında bir hata oluştu.' });
          }
          if (kontrolSonuc.length > 0) {
            return res.status(400).json({ basarili: false, hata: 'Bu gider için bu daireye zaten onaylanmış bir ödeme kaydı girilmiş.' });
          }
          insertOdeme();
        });
      }
    });
  });

  // 2. GET /gorevli (Tüm kayıtlar, sadece görevli)
  router.get('/gorevli', tokenDogrula, sadeceGorevli, (req, res) => {
    const query = `
      SELECT eo.id, b.blok_adi, d.daire_no, eg.aciklama AS gider_aciklamasi, eo.odenen_tutar, eo.odeme_tarihi, eo.durum, eo.talep_eden, eo.aciklama, eo.dekont_url
      FROM ek_gider_odemeleri eo
      JOIN daireler d ON eo.daire_id = d.id
      JOIN bloklar b ON d.blok_id = b.id
      JOIN ek_giderler eg ON eo.ek_gider_id = eg.id
      ORDER BY eo.id DESC
    `;
    db.query(query, (err, results) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ basarili: false, hata: 'Ek gider ödemeleri getirilirken hata oluştu.' });
      }
      res.json({ basarili: true, veriler: results });
    });
  });

  // 3. GET /borclarim (Sakin için kendi eksik ek gider borçları)
  router.get('/borclarim', tokenDogrula, (req, res) => {
    if (!req.kullanici.daire_id) {
      return res.json({ basarili: true, veriler: [] });
    }
    const query = `
      SELECT eg.id AS ek_gider_id, eg.aciklama, eg.tarih, eg.daire_basi_tutar, eg.son_odeme_tarihi,
        EXISTS(SELECT 1 FROM ek_gider_odemeleri eo WHERE eo.ek_gider_id = eg.id AND eo.daire_id = ? AND eo.durum = 'onaylandi') AS odendi_mi,
        EXISTS(SELECT 1 FROM ek_gider_odemeleri eo WHERE eo.ek_gider_id = eg.id AND eo.daire_id = ? AND eo.durum = 'beklemede') AS bekleyen_var_mi
      FROM ek_giderler eg
      WHERE EXISTS(SELECT 1 FROM ek_gider_daireler egd WHERE egd.ek_gider_id = eg.id AND egd.daire_id = ?)
      ORDER BY eg.tarih DESC, eg.id DESC
    `;
    db.query(query, [req.kullanici.daire_id, req.kullanici.daire_id, req.kullanici.daire_id], (err, results) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ basarili: false, hata: 'Ek gider borçları getirilirken hata oluştu.' });
      }
      const borclar = results
        .filter(r => !r.odendi_mi)
        .map(r => ({
          ek_gider_id: r.ek_gider_id,
          aciklama: r.aciklama,
          tarih: r.tarih,
          daire_basi_tutar: r.daire_basi_tutar,
          son_odeme_tarihi: r.son_odeme_tarihi,
          bekleyen_var_mi: !!r.bekleyen_var_mi
        }));
      res.json({ basarili: true, veriler: borclar });
    });
  });

  // 4. PUT /:id/onayla (Sadece görevli)
  router.put('/:id/onayla', tokenDogrula, sadeceGorevli, (req, res) => {
    const id = req.params.id;
    const query = `
      UPDATE ek_gider_odemeleri 
      SET durum = 'onaylandi', onaylayan_kullanici_id = ?, onay_tarihi = NOW() 
      WHERE id = ? AND durum = 'beklemede'
    `;
    db.query(query, [req.kullanici.id, id], (err, results) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ basarili: false, hata: 'Ödeme onaylanırken hata oluştu.' });
      }
      if (results.affectedRows === 0) {
        return islenmemisTalepYaniti(db, 'ek_gider_odemeleri', id, res);
      }
      auditKaydet(db, req.kullanici.id, 'onaylama', 'ek_gider_odemeleri', id, 'Ek gider ödemesi onaylandı');
      res.json({ basarili: true, mesaj: 'Ödeme onaylandı.' });
    });
  });

  // 5. PUT /:id/reddet (Sadece görevli)
  router.put('/:id/reddet', tokenDogrula, sadeceGorevli, (req, res) => {
    const id = req.params.id;
    const query = `
      UPDATE ek_gider_odemeleri 
      SET durum = 'reddedildi' 
      WHERE id = ? AND durum = 'beklemede'
    `;
    db.query(query, [id], (err, results) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ basarili: false, hata: 'Ödeme reddedilirken hata oluştu.' });
      }
      if (results.affectedRows === 0) {
        return islenmemisTalepYaniti(db, 'ek_gider_odemeleri', id, res);
      }
      auditKaydet(db, req.kullanici.id, 'reddetme', 'ek_gider_odemeleri', id, 'Ek gider ödemesi reddedildi');
      res.json({ basarili: true, mesaj: 'Ödeme reddedildi.' });
    });
  });

  return router;
};
