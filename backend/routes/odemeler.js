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

  // 1. POST / (Yeni ödeme talebi veya kaydı ekleme)
  router.post('/', tokenDogrula, (req, res) => {
    let { donem_id, odenen_tutar, odeme_tarihi, aciklama, daire_id, dekont_url } = req.body;

    if (!donem_id || !odenen_tutar) {
      return res.status(400).json({ basarili: false, hata: 'donem_id ve odenen_tutar alanları zorunludur.' });
    }

    let islemDaireId;
    let talepEden;
    let durum;
    let onaylayanKullaniciId;
    let onayTarihi;

    if (req.kullanici.rol === 'sakin') {
      // Sakin sadece kendi dairesi için giriş yapabilir
      islemDaireId = req.kullanici.daire_id;
      talepEden = 'sakin';
      durum = 'beklemede';
      onaylayanKullaniciId = null;
      onayTarihi = null;
    } else if (req.kullanici.rol === 'gorevli') {
      // Görevli hangi daire için giriş yaptığını belirtmeli
      if (!daire_id) {
        return res.status(400).json({ basarili: false, hata: 'Görevli olarak eklerken daire_id belirtmek zorunludur.' });
      }
      islemDaireId = daire_id;
      talepEden = 'gorevli';
      durum = 'onaylandi';
      onaylayanKullaniciId = req.kullanici.id;
      // onay_tarihi SQL sorgusu içerisinde NOW() olarak atanacak
    } else {
      return res.status(403).json({ basarili: false, hata: 'Geçersiz kullanıcı rolü.' });
    }

    const tarih = odeme_tarihi || new Date().toISOString().split('T')[0]; // Tarih verilmezse bugünün tarihi (YYYY-MM-DD)
    const not = aciklama || null;

    let query;
    let queryParams;

    if (req.kullanici.rol === 'gorevli') {
      query = 'INSERT INTO aidat_odemeleri (daire_id, donem_id, odenen_tutar, odeme_tarihi, aciklama, dekont_url, talep_eden, durum, onaylayan_kullanici_id, onay_tarihi) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())';
      queryParams = [islemDaireId, donem_id, odenen_tutar, tarih, not, dekont_url || null, talepEden, durum, onaylayanKullaniciId];
    } else {
      query = 'INSERT INTO aidat_odemeleri (daire_id, donem_id, odenen_tutar, odeme_tarihi, aciklama, dekont_url, talep_eden, durum, onaylayan_kullanici_id, onay_tarihi) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)';
      queryParams = [islemDaireId, donem_id, odenen_tutar, tarih, not, dekont_url || null, talepEden, durum, onaylayanKullaniciId, onayTarihi];
    }

    const insertOdeme = () => {
      db.query(query, queryParams, (err, results) => {
        if (err) {
          console.error("Ödeme eklenirken hata:", err);
          return res.status(500).json({ basarili: false, hata: 'Ödeme eklenirken bir hata oluştu.' });
        }

        const yeniKayitId = results.insertId;
        auditKaydet(db, req.kullanici.id, 'ekleme', 'aidat_odemeleri', yeniKayitId, `${req.kullanici.rol} tarafından ödeme kaydı oluşturuldu`);

        res.status(201).json({
          basarili: true,
          mesaj: req.kullanici.rol === 'sakin' ? 'Ödeme talebi oluşturuldu.' : 'Ödeme başarıyla eklendi.',
          id: yeniKayitId
        });
      });
    };

    if (req.kullanici.rol === 'sakin') {
      const kontrolQuery = "SELECT id FROM aidat_odemeleri WHERE daire_id = ? AND donem_id = ? AND durum = 'beklemede'";
      db.query(kontrolQuery, [islemDaireId, donem_id], (kontrolErr, kontrolSonuc) => {
        if (kontrolErr) {
          console.error(kontrolErr);
          return res.status(500).json({ basarili: false, hata: 'Kontrol sırasında bir hata oluştu.' });
        }
        if (kontrolSonuc.length > 0) {
          return res.status(400).json({ basarili: false, hata: 'Bu dönem için zaten bekleyen bir ödeme talebiniz var. Görevlinin onaylamasını bekleyin.' });
        }
        insertOdeme();
      });
    } else {
      const kontrolQueryGorevli = "SELECT id FROM aidat_odemeleri WHERE daire_id = ? AND donem_id = ? AND durum = 'onaylandi'";
      db.query(kontrolQueryGorevli, [islemDaireId, donem_id], (kontrolErr, kontrolSonuc) => {
        if (kontrolErr) {
          console.error(kontrolErr);
          return res.status(500).json({ basarili: false, hata: 'Kontrol sırasında bir hata oluştu.' });
        }
        if (kontrolSonuc.length > 0) {
          return res.status(400).json({ basarili: false, hata: 'Bu dönem için bu daireye zaten onaylanmış bir ödeme kaydı girilmiş.' });
        }
        insertOdeme();
      });
    }
  });

  // 2. GET /gorevli (Tüm detaylı ödeme kayıtları - Sadece Görevli)
  router.get('/gorevli', tokenDogrula, sadeceGorevli, (req, res) => {
    const query = `
      SELECT o.id, b.blok_adi, d.daire_no, ad.yil, ad.ay, o.odenen_tutar, o.odeme_tarihi, o.durum, o.talep_eden, o.aciklama, o.dekont_url 
      FROM aidat_odemeleri o
      INNER JOIN daireler d ON o.daire_id = d.id
      INNER JOIN bloklar b ON d.blok_id = b.id
      INNER JOIN aidat_donemleri ad ON o.donem_id = ad.id
      ORDER BY o.id DESC
    `;

    db.query(query, (err, results) => {
      if (err) {
        console.error("Ödemeler (görevli) getirilirken hata:", err);
        return res.status(500).json({ basarili: false, hata: 'Ödeme kayıtları getirilirken bir hata oluştu.' });
      }
      res.json({ basarili: true, veriler: results });
    });
  });

  // 3. GET /benim (Sadece kendi dairesine ait ödeme kayıtları)
  router.get('/benim', tokenDogrula, (req, res) => {
    // Eğer görevli giriyorsa daire_id'si null olacağı için boş liste dönecektir
    if (!req.kullanici.daire_id) {
      return res.json({ basarili: true, veriler: [] });
    }

    const query = `
      SELECT o.odenen_tutar, o.durum, ad.yil, ad.ay, o.odeme_tarihi, o.aciklama, o.dekont_url
      FROM aidat_odemeleri o
      INNER JOIN aidat_donemleri ad ON o.donem_id = ad.id
      WHERE o.daire_id = ?
      ORDER BY o.id DESC
    `;

    db.query(query, [req.kullanici.daire_id], (err, results) => {
      if (err) {
        console.error("Ödemeler (benim) getirilirken hata:", err);
        return res.status(500).json({ basarili: false, hata: 'Geçmiş ödemeler getirilirken bir hata oluştu.' });
      }
      res.json({ basarili: true, veriler: results });
    });
  });

  // 4. GET /durum/:donem_id (Belirtilen dönem için ödenen tutarın borcu karşılayıp karşılamadığını kontrol eder)
  router.get('/durum/:donem_id', tokenDogrula, (req, res) => {
    const donem_id = req.params.donem_id;

    const query = `
      SELECT 
        b.blok_adi, 
        d.daire_no,
        d.aylik_aidat_tutari AS borc_tutari,
        COALESCE((
          SELECT SUM(o.odenen_tutar) FROM aidat_odemeleri o 
          WHERE o.daire_id = d.id AND o.donem_id = ? AND o.durum = 'onaylandi'
        ), 0) AS odenen_toplam
      FROM daireler d
      INNER JOIN bloklar b ON d.blok_id = b.id
      INNER JOIN kullanicilar k ON k.daire_id = d.id AND k.rol = 'sakin'
      ORDER BY b.blok_adi ASC, d.daire_no ASC
    `;

    db.query(query, [donem_id], (err, results) => {
      if (err) {
        console.error("Dönem durumları getirilirken hata:", err);
        return res.status(500).json({ basarili: false, hata: 'Durumlar getirilirken bir hata oluştu.' });
      }

      const formatliVeriler = results.map(row => {
        const odendi_mi = (Number(row.odenen_toplam.toFixed ? row.odenen_toplam : row.odenen_toplam) >= Number(row.borc_tutari) - 0.01);
        return {
          blok_adi: row.blok_adi,
          daire_no: row.daire_no,
          odendi_mi: odendi_mi
        };
      });

      res.json({ basarili: true, veriler: formatliVeriler });
    });
  });

  // 5. PUT /:id/onayla (Ödeme talebini onaylama - Sadece Görevli)
  router.put('/:id/onayla', tokenDogrula, sadeceGorevli, (req, res) => {
    const id = req.params.id;

    const query = `
      UPDATE aidat_odemeleri 
      SET durum = 'onaylandi', onaylayan_kullanici_id = ?, onay_tarihi = NOW() 
      WHERE id = ? AND durum = 'beklemede'
    `;

    db.query(query, [req.kullanici.id, id], (err, results) => {
      if (err) {
        console.error("Ödeme onaylanırken hata:", err);
        return res.status(500).json({ basarili: false, hata: 'Ödeme onaylanırken bir hata oluştu.' });
      }

      if (results.affectedRows === 0) {
        return islenmemisTalepYaniti(db, 'aidat_odemeleri', id, res);
      }

      auditKaydet(db, req.kullanici.id, 'onaylama', 'aidat_odemeleri', id, 'Ödeme talebi onaylandı');

      res.json({ basarili: true, mesaj: 'Ödeme onaylandı.' });
    });
  });

  // 6. PUT /:id/reddet (Ödeme talebini reddetme - Sadece Görevli)
  router.put('/:id/reddet', tokenDogrula, sadeceGorevli, (req, res) => {
    const id = req.params.id;

    const query = `
      UPDATE aidat_odemeleri 
      SET durum = 'reddedildi' 
      WHERE id = ? AND durum = 'beklemede'
    `;

    db.query(query, [id], (err, results) => {
      if (err) {
        console.error("Ödeme reddedilirken hata:", err);
        return res.status(500).json({ basarili: false, hata: 'Ödeme reddedilirken bir hata oluştu.' });
      }

      if (results.affectedRows === 0) {
        return islenmemisTalepYaniti(db, 'aidat_odemeleri', id, res);
      }

      auditKaydet(db, req.kullanici.id, 'reddetme', 'aidat_odemeleri', id, 'Ödeme talebi reddedildi');

      res.json({ basarili: true, mesaj: 'Ödeme reddedildi.' });
    });
  });

  // 7. GET /borclarim (Sakin için eksik ödenmiş borçları getir)
  router.get('/borclarim', tokenDogrula, (req, res) => {
    if (!req.kullanici.daire_id) {
      return res.json({ basarili: true, veriler: [] });
    }

    const query = `
      SELECT ad.id AS donem_id, ad.yil, ad.ay, ad.son_odeme_tarihi, d.aylik_aidat_tutari AS borc_tutari,
        COALESCE((SELECT SUM(o.odenen_tutar) FROM aidat_odemeleri o WHERE o.daire_id = ? AND o.donem_id = ad.id AND o.durum = 'onaylandi'), 0) AS odenen_toplam,
        EXISTS(SELECT 1 FROM aidat_odemeleri o WHERE o.daire_id = ? AND o.donem_id = ad.id AND o.durum = 'beklemede') AS bekleyen_var_mi
      FROM aidat_donemleri ad
      CROSS JOIN daireler d
      WHERE d.id = ?
      ORDER BY ad.yil DESC, ad.ay DESC
    `;

    db.query(query, [req.kullanici.daire_id, req.kullanici.daire_id, req.kullanici.daire_id], (err, results) => {
      if (err) {
        console.error("Borçlar getirilirken hata:", err);
        return res.status(500).json({ basarili: false, hata: 'Borç bilgileri getirilirken bir hata oluştu.' });
      }

      const eksikOdemeler = results
        .map(row => {
          const kalan_borc = Number((Number(row.borc_tutari) - Number(row.odenen_toplam)).toFixed(2));
          return {
            donem_id: row.donem_id,
            yil: row.yil,
            ay: row.ay,
            kalan_borc: kalan_borc,
            son_odeme_tarihi: row.son_odeme_tarihi,
            bekleyen_var_mi: !!row.bekleyen_var_mi
          };
        })
        .filter(item => item.kalan_borc > 0);

      res.json({ basarili: true, veriler: eksikOdemeler });
    });
  });

  return router;
};
