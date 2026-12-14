const auditKaydet = (db, kullanici_id, islem_tipi, tablo_adi, kayit_id, detay) => {
  db.query(
    'INSERT INTO islem_gecmisi (kullanici_id, islem_tipi, tablo_adi, kayit_id, detay) VALUES (?, ?, ?, ?, ?)',
    [kullanici_id, islem_tipi, tablo_adi, kayit_id, detay],
    (err) => {
      if (err) console.error('Audit log kaydedilirken hata:', err);
    }
  );
};

module.exports = { auditKaydet };
