const express = require('express');
const bcrypt = require('bcrypt');
const { auditKaydet } = require('../middleware/audit');

module.exports = function (db, tokenDogrula, sadeceGorevli) {
  const router = express.Router();

  // 1. GET: Tüm kullanıcıları listeleme (Sadece Görevli)
  router.get('/', tokenDogrula, sadeceGorevli, (req, res) => {
    // sifre_hash haricindeki bilgileri getiriyoruz
    const query = 'SELECT id, kullanici_adi, rol, ad_soyad, telefon, daire_id FROM kullanicilar';

    db.query(query, (err, results) => {
      if (err) {
        console.error("Kullanıcılar listelenirken hata:", err);
        return res.status(500).json({ basarili: false, hata: 'Kullanıcılar getirilirken bir hata oluştu.' });
      }
      res.json({ basarili: true, veriler: results });
    });
  });

  // 2. POST: Yeni kullanıcı ekleme (Sadece Görevli)
  router.post('/', tokenDogrula, sadeceGorevli, (req, res) => {
    let { kullanici_adi, sifre, rol, ad_soyad, telefon, daire_id } = req.body;

    // Zorunlu alan kontrolü
    if (!kullanici_adi || !sifre || !rol || !ad_soyad) {
      return res.status(400).json({ basarili: false, hata: 'kullanici_adi, sifre, rol ve ad_soyad alanları zorunludur.' });
    }

    // Rol değerinin geçerliliğini kontrol etme
    if (rol !== 'gorevli' && rol !== 'sakin') {
      return res.status(400).json({ basarili: false, hata: "rol sadece 'gorevli' veya 'sakin' olabilir." });
    }

    // Rol'e göre daire_id kontrolü
    if (rol === 'gorevli') {
      daire_id = null; // Görevlinin dairesi olmaz
    } else if (rol === 'sakin') {
      if (!daire_id) {
        return res.status(400).json({ basarili: false, hata: "Rol 'sakin' ise daire_id zorunludur." });
      }
    }

    // Telefon boş gönderildiyse null olarak ayarla
    const telefonNo = telefon || null;

    const devamEt = () => {
      // Şifreyi hashle
      bcrypt.hash(sifre, 10, (err, hash) => {
        if (err) {
          console.error("Şifre hashlenirken hata:", err);
          return res.status(500).json({ basarili: false, hata: 'Şifre işlenirken bir hata oluştu.' });
        }

        const query = 'INSERT INTO kullanicilar (kullanici_adi, sifre_hash, rol, ad_soyad, telefon, daire_id) VALUES (?, ?, ?, ?, ?, ?)';
        db.query(query, [kullanici_adi, hash, rol, ad_soyad, telefonNo, daire_id], (dbErr, results) => {
          if (dbErr) {
            console.error("Kullanıcı eklenirken hata:", dbErr);
            // Aynı kullanıcı adı (unique constraint) kontrolü
            if (dbErr.code === 'ER_DUP_ENTRY') {
              return res.status(400).json({ basarili: false, hata: 'Bu kullanıcı adı zaten kullanılıyor.' });
            }
            return res.status(500).json({ basarili: false, hata: 'Kullanıcı eklenirken bir hata oluştu.' });
          }

          // Başarılı durumda şifreyi geri döndürmüyoruz
          res.status(201).json({
            basarili: true,
            mesaj: 'Kullanıcı eklendi.',
            id: results.insertId
          });
        });
      });
    };

    if (rol === 'sakin' && daire_id) {
      const checkDaireQuery = "SELECT id FROM kullanicilar WHERE daire_id = ? AND rol = 'sakin'";
      db.query(checkDaireQuery, [daire_id], (checkErr, checkRes) => {
        if (checkErr) {
          console.error("Daire doluluk kontrolü sırasında hata:", checkErr);
          return res.status(500).json({ basarili: false, hata: 'Daire kontrolü sırasında bir hata oluştu.' });
        }
        if (checkRes.length > 0) {
          return res.status(400).json({ basarili: false, hata: 'Bu daireye zaten başka bir sakin atanmış.' });
        }
        devamEt();
      });
    } else {
      devamEt();
    }
  });

  // 3. PUT: Kullanıcının dairesini güncelle (Sadece Görevli)
  router.put('/:id/daire-guncelle', tokenDogrula, sadeceGorevli, (req, res) => {
    const { id } = req.params;
    const { daire_id } = req.body;

    const checkQuery = 'SELECT rol FROM kullanicilar WHERE id = ?';
    db.query(checkQuery, [id], (checkErr, checkResults) => {
      if (checkErr) {
        console.error("Kullanıcı rolü kontrol edilirken hata:", checkErr);
        return res.status(500).json({ basarili: false, hata: 'Rol kontrolü sırasında bir hata oluştu.' });
      }

      if (checkResults.length === 0) {
        return res.status(404).json({ basarili: false, hata: 'Kullanıcı bulunamadı.' });
      }

      if (checkResults[0].rol === 'gorevli') {
        return res.status(400).json({ basarili: false, hata: 'Sadece sakin kullanıcıların daire ataması değiştirilebilir.' });
      }

      const updateEt = () => {
        const updateQuery = 'UPDATE kullanicilar SET daire_id = ? WHERE id = ?';
        db.query(updateQuery, [daire_id !== undefined ? daire_id : null, id], (err) => {
          if (err) {
            console.error("Kullanıcı dairesi güncellenirken hata:", err);
            return res.status(500).json({ basarili: false, hata: 'Daire güncellenirken bir hata oluştu.' });
          }

          auditKaydet(db, req.kullanici.id, 'guncelleme', 'kullanicilar', id, `Kullanıcının daire ataması güncellendi (yeni daire_id: ${daire_id})`);

          res.json({ basarili: true, mesaj: 'Daire ataması güncellendi.' });
        });
      };

      if (daire_id) {
        const checkDaireQuery = "SELECT id FROM kullanicilar WHERE daire_id = ? AND rol = 'sakin' AND id != ?";
        db.query(checkDaireQuery, [daire_id, id], (checkErr, checkRes) => {
          if (checkErr) {
            console.error("Daire doluluk kontrolü sırasında hata:", checkErr);
            return res.status(500).json({ basarili: false, hata: 'Daire kontrolü sırasında bir hata oluştu.' });
          }
          if (checkRes.length > 0) {
            return res.status(400).json({ basarili: false, hata: 'Bu daireye zaten başka bir sakin atanmış.' });
          }
          updateEt();
        });
      } else {
        updateEt();
      }
    });
  });

  return router;
};
