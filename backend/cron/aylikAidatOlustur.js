const cron = require('node-cron');

function otomatikDonemOlustur(db) {
  const simdi = new Date();
  const yil = simdi.getFullYear();
  const ay = simdi.getMonth() + 1;

  // Son ödeme tarihi: bu ayın 10'u
  const sonOdemeTarihi = `${yil}-${String(ay).padStart(2, '0')}-10`;

  const query = 'INSERT INTO aidat_donemleri (yil, ay, belirlenen_tutar, son_odeme_tarihi) VALUES (?, ?, ?, ?)';
  db.query(query, [yil, ay, 0, sonOdemeTarihi], (err) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        console.log(`${yil}/${ay} dönemi zaten mevcut, tekrar oluşturulmadı.`);
        return;
      }
      console.error('Otomatik dönem oluşturulurken hata:', err);
      return;
    }
    console.log(`${yil}/${ay} dönemi otomatik oluşturuldu (son ödeme: ${sonOdemeTarihi}).`);
  });
}

function baslatOtomatikGorev(db) {
  // Her ayın 1'inde, saat 00:05'te çalışır
  cron.schedule('5 0 1 * *', () => {
    console.log('Otomatik aylık aidat dönemi oluşturma görevi çalışıyor...');
    otomatikDonemOlustur(db);
  });
  console.log('Otomatik aidat dönemi oluşturma görevi zamanlandı (her ayın 1. günü 00:05).');
}

module.exports = { baslatOtomatikGorev, otomatikDonemOlustur };
