-- SiteLedger (Site Yönetimi) - deneme verisi
-- Kullanım: mysql -u root -p < database/seed.sql   (schema.sql'den sonra)
-- Tüm kullanıcıların şifresi: test123

SET NAMES utf8mb4;
USE apartman_aidat;

INSERT INTO bloklar (id, blok_adi) VALUES (1, 'A'), (2, 'B');

INSERT INTO daireler (id, blok_id, daire_no, kat, aylik_aidat_tutari) VALUES
  (1, 1, '1', 1, 1000.00),
  (2, 1, '2', 1, 1000.00),
  (3, 1, '3', 2, 1000.00),
  (4, 2, '1', 1, 1200.00),
  (5, 2, '2', 1, 1200.00);

INSERT INTO kullanicilar (id, kullanici_adi, sifre_hash, rol, daire_id, ad_soyad, telefon) VALUES
  (1, 'gorevli1', '$2b$10$dlJetqzj4gKdw/3vPd/7b..JQYjeIoc7m51yjmhroAMPw/xCegVTy', 'gorevli', NULL, 'Site Görevlisi', NULL),
  (2, 'ali',      '$2b$10$dlJetqzj4gKdw/3vPd/7b..JQYjeIoc7m51yjmhroAMPw/xCegVTy', 'sakin',   1,    'Ali Yılmaz',     NULL),
  (3, 'ayse',     '$2b$10$dlJetqzj4gKdw/3vPd/7b..JQYjeIoc7m51yjmhroAMPw/xCegVTy', 'sakin',   2,    'Ayşe Demir',     NULL),
  (4, 'mehmet',   '$2b$10$dlJetqzj4gKdw/3vPd/7b..JQYjeIoc7m51yjmhroAMPw/xCegVTy', 'sakin',   4,    'Mehmet Kaya',    NULL);

-- Kasım ve Aralık 2026 aidat dönemleri (son ödeme: ayın 10'u)
INSERT INTO aidat_donemleri (id, yil, ay, belirlenen_tutar, son_odeme_tarihi) VALUES
  (1, 2026, 11, 0, '2026-11-10'),
  (2, 2026, 12, 0, '2026-12-10');

-- Kasım: Ali ödedi (onaylı), Ayşe "Ödedim" dedi (onay bekliyor), Mehmet ödemedi
INSERT INTO aidat_odemeleri (daire_id, donem_id, odenen_tutar, odeme_tarihi, durum, talep_eden, onaylayan_kullanici_id, onay_tarihi, aciklama) VALUES
  (1, 1, 1000.00, '2026-11-05', 'onaylandi', 'sakin', 1, '2026-11-06 10:00:00', 'Kasım aidatı'),
  (2, 1, 1000.00, '2026-11-08', 'beklemede', 'sakin', NULL, NULL, 'Kasım aidatı, havale ile');

INSERT INTO harcamalar (tarih, kategori, tutar, aciklama, giren_kullanici_id) VALUES
  ('2026-11-15', 'Temizlik', 2500.00, 'Merdiven temizliği', 1),
  ('2026-11-20', 'Elektrik', 1800.00, 'Ortak alan elektrik faturası', 1);
