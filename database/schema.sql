-- SiteLedger (Site Yönetimi) - veritabanı şeması
-- Kullanım: mysql -u root -p < database/schema.sql
-- Veritabanını (apartman_aidat) ve 11 tabloyu oluşturur. Var olan veritabanı SİLİNİR.

DROP DATABASE IF EXISTS apartman_aidat;
CREATE DATABASE apartman_aidat DEFAULT CHARACTER SET utf8mb4;
SET NAMES utf8mb4;
USE apartman_aidat;

-- Bloklar (A, B, ...)
CREATE TABLE bloklar (
  id INT NOT NULL AUTO_INCREMENT,
  blok_adi VARCHAR(50) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY blok_adi_unique (blok_adi)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Daireler: her daire bir bloğa aittir ve kendi aylık aidat tutarı vardır
CREATE TABLE daireler (
  id INT NOT NULL AUTO_INCREMENT,
  blok_id INT NOT NULL,
  daire_no VARCHAR(10) NOT NULL,
  kat INT DEFAULT NULL,
  aylik_aidat_tutari DECIMAL(10,2) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY daire_unique (blok_id, daire_no),
  FOREIGN KEY (blok_id) REFERENCES bloklar (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Kullanıcılar: rol 'gorevli' (site görevlisi) veya 'sakin'; sakinin bir dairesi olur
CREATE TABLE kullanicilar (
  id INT NOT NULL AUTO_INCREMENT,
  kullanici_adi VARCHAR(50) NOT NULL,
  sifre_hash VARCHAR(255) NOT NULL,
  rol ENUM('gorevli', 'sakin') NOT NULL,
  daire_id INT DEFAULT NULL,
  ad_soyad VARCHAR(100) NOT NULL,
  telefon VARCHAR(20) DEFAULT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY kullanici_adi (kullanici_adi),
  FOREIGN KEY (daire_id) REFERENCES daireler (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Aidat dönemleri: her ay için bir kayıt (her ayın 1'inde otomatik oluşturulur)
CREATE TABLE aidat_donemleri (
  id INT NOT NULL AUTO_INCREMENT,
  yil INT NOT NULL,
  ay INT NOT NULL,
  belirlenen_tutar DECIMAL(10,2) NOT NULL,
  son_odeme_tarihi DATE DEFAULT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY donem_unique (yil, ay)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Aidat ödemeleri: sakinin "Ödedim" talebi veya görevlinin girdiği ödeme
CREATE TABLE aidat_odemeleri (
  id INT NOT NULL AUTO_INCREMENT,
  daire_id INT NOT NULL,
  donem_id INT NOT NULL,
  odenen_tutar DECIMAL(10,2) NOT NULL,
  odeme_tarihi DATE DEFAULT NULL,
  durum ENUM('beklemede', 'onaylandi', 'reddedildi') NOT NULL DEFAULT 'beklemede',
  talep_eden ENUM('sakin', 'gorevli') NOT NULL,
  onaylayan_kullanici_id INT DEFAULT NULL,
  onay_tarihi DATETIME DEFAULT NULL,
  aciklama VARCHAR(255) DEFAULT NULL,
  dekont_url VARCHAR(255) DEFAULT NULL,
  PRIMARY KEY (id),
  FOREIGN KEY (daire_id) REFERENCES daireler (id),
  FOREIGN KEY (donem_id) REFERENCES aidat_donemleri (id),
  FOREIGN KEY (onaylayan_kullanici_id) REFERENCES kullanicilar (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Harcamalar: sitenin giderleri ve fiş fotoğrafları
CREATE TABLE harcamalar (
  id INT NOT NULL AUTO_INCREMENT,
  tarih DATE NOT NULL,
  kategori VARCHAR(50) NOT NULL,
  tutar DECIMAL(10,2) NOT NULL,
  aciklama VARCHAR(255) DEFAULT NULL,
  fis_fotograf_url VARCHAR(255) DEFAULT NULL,
  giren_kullanici_id INT NOT NULL,
  PRIMARY KEY (id),
  FOREIGN KEY (giren_kullanici_id) REFERENCES kullanicilar (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Ortak (ek) giderler: aidattan ayrı, daireler arasında bölünen faturalar
CREATE TABLE ek_giderler (
  id INT NOT NULL AUTO_INCREMENT,
  tarih DATE NOT NULL,
  aciklama VARCHAR(255) NOT NULL,
  toplam_tutar DECIMAL(10,2) NOT NULL,
  daire_basi_tutar DECIMAL(10,2) NOT NULL,
  fatura_url VARCHAR(255) DEFAULT NULL,
  harcama_id INT DEFAULT NULL,
  olusturan_kullanici_id INT NOT NULL,
  sakin_sayisi INT NOT NULL DEFAULT 0,
  son_odeme_tarihi DATE DEFAULT NULL,
  PRIMARY KEY (id),
  FOREIGN KEY (harcama_id) REFERENCES harcamalar (id),
  FOREIGN KEY (olusturan_kullanici_id) REFERENCES kullanicilar (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Bir ortak gider oluşturulduğu anda hangi dairelerin dahil olduğu (anlık görüntü)
CREATE TABLE ek_gider_daireler (
  id INT NOT NULL AUTO_INCREMENT,
  ek_gider_id INT NOT NULL,
  daire_id INT NOT NULL,
  PRIMARY KEY (id),
  FOREIGN KEY (ek_gider_id) REFERENCES ek_giderler (id) ON DELETE CASCADE,
  FOREIGN KEY (daire_id) REFERENCES daireler (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Ortak gider ödemeleri: aidat ödemeleriyle aynı onay akışı
CREATE TABLE ek_gider_odemeleri (
  id INT NOT NULL AUTO_INCREMENT,
  ek_gider_id INT NOT NULL,
  daire_id INT NOT NULL,
  odenen_tutar DECIMAL(10,2) NOT NULL,
  odeme_tarihi DATE DEFAULT NULL,
  durum ENUM('beklemede', 'onaylandi', 'reddedildi') NOT NULL DEFAULT 'beklemede',
  talep_eden ENUM('sakin', 'gorevli') NOT NULL,
  onaylayan_kullanici_id INT DEFAULT NULL,
  onay_tarihi DATETIME DEFAULT NULL,
  aciklama VARCHAR(255) DEFAULT NULL,
  dekont_url VARCHAR(255) DEFAULT NULL,
  PRIMARY KEY (id),
  FOREIGN KEY (ek_gider_id) REFERENCES ek_giderler (id) ON DELETE CASCADE,
  FOREIGN KEY (daire_id) REFERENCES daireler (id),
  FOREIGN KEY (onaylayan_kullanici_id) REFERENCES kullanicilar (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Ek gelirler (dükkân, otopark kirası vb.)
CREATE TABLE ek_gelirler (
  id INT NOT NULL AUTO_INCREMENT,
  tarih DATE NOT NULL,
  kaynak VARCHAR(100) NOT NULL,
  tutar DECIMAL(10,2) NOT NULL,
  aciklama VARCHAR(255) DEFAULT NULL,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- İşlem geçmişi (audit log): kritik işlemleri kim, ne zaman yaptı
CREATE TABLE islem_gecmisi (
  id INT NOT NULL AUTO_INCREMENT,
  kullanici_id INT NOT NULL,
  islem_tarihi DATETIME DEFAULT CURRENT_TIMESTAMP,
  islem_tipi VARCHAR(30) NOT NULL,
  tablo_adi VARCHAR(50) NOT NULL,
  kayit_id INT NOT NULL,
  detay TEXT,
  PRIMARY KEY (id),
  FOREIGN KEY (kullanici_id) REFERENCES kullanicilar (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
