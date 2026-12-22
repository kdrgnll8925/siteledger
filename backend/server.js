const { tokenDogrula, sadeceGorevli } = require('./middleware/auth');
require('dotenv').config();
const { baslatOtomatikGorev } = require('./cron/aylikAidatOlustur');
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const path = require('path');
const bloklarRouter = require('./routes/bloklar');
const dairelerRouter = require('./routes/daireler');
const kullanicilarRouter = require('./routes/kullanicilar');
const donemlerRouter = require('./routes/donemler');
const odemelerRouter = require('./routes/odemeler');
const harcamalarRouter = require('./routes/harcamalar');
const ekGelirlerRouter = require('./routes/ekGelirler');
const uploadRouter = require('./routes/upload');
const ekGiderlerRouter = require('./routes/ekGiderler');
const ekGiderOdemeleriRouter = require('./routes/ekGiderOdemeleri');
const islemGecmisiRouter = require('./routes/islemGecmisi');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT
});

app.use('/api/bloklar', bloklarRouter(db, tokenDogrula, sadeceGorevli));
app.use('/api/daireler', dairelerRouter(db, tokenDogrula, sadeceGorevli));
app.use('/api/kullanicilar', kullanicilarRouter(db, tokenDogrula, sadeceGorevli));
app.use('/api/donemler', donemlerRouter(db, tokenDogrula, sadeceGorevli));
app.use('/api/odemeler', odemelerRouter(db, tokenDogrula, sadeceGorevli));
app.use('/api/harcamalar', harcamalarRouter(db, tokenDogrula, sadeceGorevli));
app.use('/api/ek-gelirler', ekGelirlerRouter(db, tokenDogrula, sadeceGorevli));
app.use('/api/upload', uploadRouter(tokenDogrula));
app.use('/api/ek-giderler', ekGiderlerRouter(db, tokenDogrula, sadeceGorevli));
app.use('/api/ek-gider-odemeleri', ekGiderOdemeleriRouter(db, tokenDogrula, sadeceGorevli));
app.use('/api/islem-gecmisi', islemGecmisiRouter(db, tokenDogrula, sadeceGorevli));

app.post('/api/login', (req, res) => {
  const { kullanici_adi, sifre } = req.body;

  if (!kullanici_adi || !sifre) {
    return res.status(400).json({ basarili: false, hata: 'Kullanıcı adı ve şifre gerekli' });
  }

  db.query(
    'SELECT * FROM kullanicilar WHERE kullanici_adi = ?',
    [kullanici_adi],
    (err, results) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ basarili: false, hata: 'Sunucu hatası' });
      }

      if (results.length === 0) {
        return res.status(401).json({ basarili: false, hata: 'Kullanıcı adı veya şifre hatalı' });
      }

      const kullanici = results[0];

      bcrypt.compare(sifre, kullanici.sifre_hash, (err, eslesiyor) => {
        if (err) {
          console.error(err);
          return res.status(500).json({ basarili: false, hata: 'Sunucu hatası' });
        }

        if (!eslesiyor) {
          return res.status(401).json({ basarili: false, hata: 'Kullanıcı adı veya şifre hatalı' });
        }

        const token = jwt.sign(
          {
            id: kullanici.id,
            kullanici_adi: kullanici.kullanici_adi,
            rol: kullanici.rol,
            daire_id: kullanici.daire_id
          },
          process.env.JWT_SECRET,
          { expiresIn: '8h' }
        );

        res.json({
          basarili: true,
          token: token,
          kullanici: {
            id: kullanici.id,
            kullanici_adi: kullanici.kullanici_adi,
            rol: kullanici.rol,
            ad_soyad: kullanici.ad_soyad
          }
        });
      });
    }
  );
});

app.get('/', (req, res) => {
  res.send('Aidat sistemi backend çalışıyor.');
});

baslatOtomatikGorev(db);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Sunucu http://localhost:${PORT} adresinde çalışıyor`);
});