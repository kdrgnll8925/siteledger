const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// uploads klasörü Git'e yüklenmediği için yeni kurulumda yoksa oluşturulur
const UPLOAD_KLASORU = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(UPLOAD_KLASORU, { recursive: true });

module.exports = function (tokenDogrula) {
  const router = express.Router();

  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, UPLOAD_KLASORU);
    },
    filename: (req, file, cb) => {
      const benzersizAd = Date.now() + '-' + Math.round(Math.random() * 1e9) + path.extname(file.originalname);
      cb(null, benzersizAd);
    }
  });

  const dosyaFiltre = (req, file, cb) => {
    const izinliTipler = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    if (izinliTipler.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Sadece resim (jpg, png, webp) veya PDF dosyası yükleyebilirsiniz.'));
    }
  };

  const upload = multer({
    storage,
    fileFilter: dosyaFiltre,
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB
  });

  router.post('/', tokenDogrula, (req, res) => {
    upload.single('dosya')(req, res, (err) => {
      if (err) {
        return res.status(400).json({ basarili: false, hata: err.message });
      }
      if (!req.file) {
        return res.status(400).json({ basarili: false, hata: 'Dosya bulunamadı.' });
      }
      const dosyaUrl = `/uploads/${req.file.filename}`;
      res.json({ basarili: true, url: dosyaUrl });
    });
  });

  return router;
};
