import { useState, useEffect } from 'react';
import api from '../api/axios';
import Layout from '../components/Layout';
import OdemeModal from '../components/OdemeModal';
import EkGiderModal from '../components/EkGiderModal';
import DosyaOnizleme from '../components/DosyaOnizleme';
import { Wallet, History, Users, Receipt, Split, CircleCheck, Clock } from 'lucide-react';

function SakinPaneli() {
  const [aktifSekme, setAktifSekme] = useState('borclarim');

  const menuOgeleri = [
    { key: 'borclarim', label: 'Borçlarım', icon: Wallet },
    { key: 'gecmis', label: 'Ödeme Geçmişim', icon: History },
    { key: 'diger-daireler', label: 'Diğer Daireler', icon: Users },
    { key: 'harcamalar', label: 'Harcamalar', icon: Receipt },
  ];

  const [odemelerim, setOdemelerim] = useState([]);
  const [donemler, setDonemler] = useState([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [hata, setHata] = useState('');

  const [borclarim, setBorclarim] = useState([]);
  const [aciklModal, setAciklModal] = useState(null);
  const [onizlemeUrl, setOnizlemeUrl] = useState(null);
  const [mesaj, setMesaj] = useState({ tip: '', metin: '' });

  const [seciliDonemDurum, setSeciliDonemDurum] = useState('');
  const [durumListesi, setDurumListesi] = useState([]);

  const [harcamalar, setHarcamalar] = useState([]);
  const [harcamaOzeti, setHarcamaOzeti] = useState({ toplam_harcama: 0, kategori_dagilimi: [] });

  const [ekGiderBorclari, setEkGiderBorclari] = useState([]);
  const [ekGiderModal, setEkGiderModal] = useState(null);
  const [ekGiderMesaj, setEkGiderMesaj] = useState({ tip: '', metin: '' });

  const odemeleriVeDonemleriGetir = async () => {
    setYukleniyor(true);
    setHata('');
    try {
      const odemeRes = await api.get('/odemeler/benim');
      if (odemeRes.data.basarili) {
        setOdemelerim(odemeRes.data.veriler);
      }

      const donemRes = await api.get('/donemler');
      if (donemRes.data.basarili) {
        setDonemler(donemRes.data.veriler);
      }
    } catch (err) {
      console.error("Veriler getirilirken hata:", err);
      setHata('Veriler yüklenirken hata oluştu.');
    } finally {
      setYukleniyor(false);
    }
  };

  const harcamalariGetir = async () => {
    try {
      const hRes = await api.get('/harcamalar');
      if (hRes.data.basarili) {
        setHarcamalar(hRes.data.veriler);
      }
      const ozetRes = await api.get('/harcamalar/ozet');
      if (ozetRes.data.basarili) {
        setHarcamaOzeti({
          toplam_harcama: ozetRes.data.toplam_harcama,
          kategori_dagilimi: ozetRes.data.kategori_dagilimi
        });
      }
    } catch (err) {
      console.error("Harcamalar getirilirken hata:", err);
    }
  };

  const borclariGetir = async () => {
    try {
      const borcRes = await api.get('/odemeler/borclarim');
      if (borcRes.data.basarili) {
        setBorclarim(borcRes.data.veriler);
      }
    } catch (err) {
      console.error("Borçlar getirilirken hata:", err);
    }
  };

  const ekGiderBorclariniGetir = async () => {
    try {
      const response = await api.get('/ek-gider-odemeleri/borclarim');
      if (response.data.basarili) {
        setEkGiderBorclari(response.data.veriler);
      }
    } catch (err) {
      console.error("Ek gider borçları getirilirken hata:", err);
    }
  };

  // Sayfa ilk açıldığında verileri sunucudan bir kez çekiyoruz.
  // React'in yeni lint kuralı effect içinde state güncelleyen her çağrıyı uyarıyor;
  // sayfa açılışında veri çekmek için bu yaygın kullanım olduğundan uyarı burada kapatıldı.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    odemeleriVeDonemleriGetir();
    harcamalariGetir();
    borclariGetir();
    ekGiderBorclariniGetir();
  }, []);

  useEffect(() => {
    const durumlariGetir = async () => {
      if (!seciliDonemDurum) {
        setDurumListesi([]);
        return;
      }
      try {
        const response = await api.get(`/odemeler/durum/${seciliDonemDurum}`);
        if (response.data.basarili) {
          setDurumListesi(response.data.veriler);
        }
      } catch (err) {
        console.error("Durumlar getirilirken hata:", err);
      }
    };
    durumlariGetir();
  }, [seciliDonemDurum]);

  // borcOde fonksiyonu OdemeModal bileşenine taşındı

  const gecikmisMi = (tarih) => {
    if (!tarih) return false;
    const bugun = new Date();
    bugun.setHours(0, 0, 0, 0);
    return new Date(tarih) < bugun;
  };

  const durumMetniAl = (durum) => {
    switch (durum) {
      case 'beklemede': return 'Beklemede';
      case 'onaylandi': return 'Onaylandı';
      case 'reddedildi': return 'Reddedildi';
      default: return durum;
    }
  };

  return (
    <Layout menuOgeleri={menuOgeleri} aktifSekme={aktifSekme} setAktifSekme={setAktifSekme}>

      {aktifSekme === 'borclarim' && (
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '1.5rem' }}>Borçlarım</h1>
          <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
            <div style={{ flex: '1', minWidth: '350px' }}>
              <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.1rem' }}>
                <Wallet size={20} color="var(--primary)" /> Aidat Borçlarım
              </h3>
              {borclarim.length === 0 ? (
                <div style={{
                  padding: '1.25rem', backgroundColor: 'var(--success-bg)', color: 'var(--success)',
                  borderRadius: 'var(--radius)', display: 'flex', alignItems: 'center', gap: '0.75rem', fontWeight: 600
                }}>
                  <CircleCheck size={22} />
                  Tüm borçlarınız ödenmiş görünüyor
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  {borclarim.map(borc => (
                    <div key={borc.donem_id} style={{
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      border: gecikmisMi(borc.son_odeme_tarihi) ? '2px solid var(--danger)' : '1px solid var(--border)',
                      padding: '1.25rem', borderRadius: 'var(--radius)', backgroundColor: 'var(--card-bg)',
                      boxShadow: 'var(--shadow)'
                    }}>
                      <div>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                          {borc.yil ? `${borc.yil}/${borc.ay} Dönemi` : borc.aciklama}
                        </p>
                        <p style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--text)' }}>
                          {borc.kalan_borc !== undefined ? borc.kalan_borc : borc.daire_basi_tutar} TL
                        </p>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                          <Clock size={14} />
                          Son Ödeme: {borc.son_odeme_tarihi ? new Date(borc.son_odeme_tarihi).toLocaleDateString('tr-TR') : 'Belirtilmemiş'}
                          {gecikmisMi(borc.son_odeme_tarihi) && (
                            <span style={{ marginLeft: '0.5rem', padding: '2px 8px', backgroundColor: 'var(--danger)', color: 'white', fontSize: '0.7rem', borderRadius: '999px', fontWeight: 700 }}>
                              GECİKMİŞ
                            </span>
                          )}
                        </p>
                      </div>
                      {borc.bekleyen_var_mi ? (
                        <span style={{
                          padding: '0.5rem 1rem', backgroundColor: 'var(--warning-bg)', color: 'var(--warning)',
                          borderRadius: '999px', fontWeight: 600, fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.4rem'
                        }}>
                          <Clock size={14} /> Onay Bekleniyor
                        </span>
                      ) : (
                        <button
                          onClick={() => setAciklModal(borc)}
                          style={{
                            padding: '0.6rem 1.5rem', backgroundColor: 'var(--primary)', color: 'white',
                            border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 600,
                            fontSize: '0.9rem'
                          }}
                        >
                          Öde
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div style={{ flex: '1', minWidth: '350px' }}>
              <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.1rem' }}>
                <Split size={20} color="var(--primary)" /> Ek Giderler
              </h3>
              {ekGiderBorclari.length === 0 ? (
                <div style={{
                  padding: '1.25rem', backgroundColor: 'var(--success-bg)', color: 'var(--success)',
                  borderRadius: 'var(--radius)', display: 'flex', alignItems: 'center', gap: '0.75rem', fontWeight: 600
                }}>
                  <CircleCheck size={22} />
                  Bekleyen ek gider borcunuz yok
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  {ekGiderBorclari.map(borc => (
                    <div key={borc.ek_gider_id} style={{
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      border: gecikmisMi(borc.son_odeme_tarihi) ? '2px solid var(--danger)' : '1px solid var(--border)',
                      padding: '1.25rem', borderRadius: 'var(--radius)', backgroundColor: 'var(--card-bg)',
                      boxShadow: 'var(--shadow)'
                    }}>
                      <div>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                          {borc.yil ? `${borc.yil}/${borc.ay} Dönemi` : borc.aciklama}
                        </p>
                        <p style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--text)' }}>
                          {borc.kalan_borc !== undefined ? borc.kalan_borc : borc.daire_basi_tutar} TL
                        </p>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                          <Clock size={14} />
                          Son Ödeme: {borc.son_odeme_tarihi ? new Date(borc.son_odeme_tarihi).toLocaleDateString('tr-TR') : 'Belirtilmemiş'}
                          {gecikmisMi(borc.son_odeme_tarihi) && (
                            <span style={{ marginLeft: '0.5rem', padding: '2px 8px', backgroundColor: 'var(--danger)', color: 'white', fontSize: '0.7rem', borderRadius: '999px', fontWeight: 700 }}>
                              GECİKMİŞ
                            </span>
                          )}
                        </p>
                      </div>
                      {borc.bekleyen_var_mi ? (
                        <span style={{
                          padding: '0.5rem 1rem', backgroundColor: 'var(--warning-bg)', color: 'var(--warning)',
                          borderRadius: '999px', fontWeight: 600, fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.4rem'
                        }}>
                          <Clock size={14} /> Onay Bekleniyor
                        </span>
                      ) : (
                        <button
                          onClick={() => setEkGiderModal(borc)}
                          style={{
                            padding: '0.6rem 1.5rem', backgroundColor: 'var(--primary)', color: 'white',
                            border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 600,
                            fontSize: '0.9rem'
                          }}
                        >
                          Öde
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          {mesaj.metin && <p style={{ color: mesaj.tip === 'basari' ? 'green' : 'red', marginTop: '10px' }}>{mesaj.metin}</p>}
          {ekGiderMesaj.metin && <p style={{ color: ekGiderMesaj.tip === 'basari' ? 'green' : 'red', marginTop: '10px' }}>{ekGiderMesaj.metin}</p>}
        </div>
      )}

      {aktifSekme === 'gecmis' && (
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '1.5rem' }}>Ödeme Geçmişim</h1>

          {yukleniyor && <p>Yükleniyor...</p>}

          {!yukleniyor && hata && <p style={{ color: 'red' }}>{hata}</p>}

          {!yukleniyor && !hata && odemelerim.length === 0 && (
            <div style={{ padding: '1.25rem', backgroundColor: 'var(--bg)', color: 'var(--text-muted)', borderRadius: 'var(--radius)', textAlign: 'center' }}>
              Henüz ödeme kaydınız yok.
            </div>
          )}

          {!yukleniyor && !hata && odemelerim.length > 0 && (
            <div style={{ backgroundColor: 'var(--card-bg)', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)', overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--bg)' }}>
                    <th style={{ padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Dönem</th>
                    <th style={{ padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Tutar</th>
                    <th style={{ padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Ödeme Tarihi</th>
                    <th style={{ padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Açıklama</th>
                    <th style={{ padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Durum</th>
                    <th style={{ padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Dekont</th>
                  </tr>
                </thead>
                <tbody>
                  {odemelerim.map((odeme, index) => (
                    <tr key={index} style={{ borderTop: '1px solid var(--border)' }}>
                      <td style={{ padding: '0.85rem 1rem', fontSize: '0.9rem' }}>{odeme.yil}/{odeme.ay}</td>
                      <td style={{ padding: '0.85rem 1rem', fontSize: '0.9rem', fontWeight: 600 }}>{odeme.odenen_tutar} TL</td>
                      <td style={{ padding: '0.85rem 1rem', fontSize: '0.9rem' }}>{new Date(odeme.odeme_tarihi).toLocaleDateString('tr-TR')}</td>
                      <td style={{ padding: '0.85rem 1rem', fontSize: '0.9rem' }}>{odeme.aciklama || '-'}</td>
                      <td style={{ padding: '0.85rem 1rem' }}>
                        <span style={{
                          padding: '0.3rem 0.75rem', borderRadius: '999px', fontSize: '0.8rem', fontWeight: 600,
                          backgroundColor: odeme.durum === 'onaylandi' ? 'var(--success-bg)' : odeme.durum === 'reddedildi' ? 'var(--danger-bg)' : 'var(--warning-bg)',
                          color: odeme.durum === 'onaylandi' ? 'var(--success)' : odeme.durum === 'reddedildi' ? 'var(--danger)' : 'var(--warning)'
                        }}>
                          {durumMetniAl(odeme.durum)}
                        </span>
                      </td>
                      <td style={{ padding: '0.85rem 1rem', fontSize: '0.9rem' }}>
                        {odeme.dekont_url ? (
                          <button onClick={() => setOnizlemeUrl(odeme.dekont_url)} style={{ color: 'var(--primary)', background: 'none', border: 'none', textDecoration: 'underline', cursor: 'pointer', padding: 0, fontSize: 'inherit' }}>Görüntüle</button>
                        ) : <span style={{ color: 'var(--text-muted)' }}>-</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {aktifSekme === 'diger-daireler' && (
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '1.5rem' }}>Diğer Dairelerin Ödeme Durumu</h1>
          <div style={{ marginBottom: '1.5rem' }}>
            <select
              value={seciliDonemDurum}
              onChange={(e) => setSeciliDonemDurum(e.target.value)}
              style={{ padding: '0.6rem 0.85rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: '0.9rem', backgroundColor: 'var(--card-bg)' }}
            >
              <option value="">Dönem Seçin...</option>
              {donemler.map(d => (
                <option key={d.id} value={d.id}>{d.yil}/{d.ay}</option>
              ))}
            </select>
          </div>

          {!seciliDonemDurum ? (
            <div style={{ padding: '1.25rem', backgroundColor: 'var(--bg)', color: 'var(--text-muted)', borderRadius: 'var(--radius)', textAlign: 'center' }}>
              Lütfen bir dönem seçin.
            </div>
          ) : durumListesi.length > 0 ? (
            <div style={{ backgroundColor: 'var(--card-bg)', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)', overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--bg)' }}>
                    <th style={{ padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Blok</th>
                    <th style={{ padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Daire No</th>
                    <th style={{ padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Durum</th>
                  </tr>
                </thead>
                <tbody>
                  {durumListesi.map((d, index) => (
                    <tr key={index} style={{ borderTop: '1px solid var(--border)' }}>
                      <td style={{ padding: '0.85rem 1rem', fontSize: '0.9rem' }}>{d.blok_adi}</td>
                      <td style={{ padding: '0.85rem 1rem', fontSize: '0.9rem' }}>{d.daire_no}</td>
                      <td style={{ padding: '0.85rem 1rem' }}>
                        <span style={{
                          padding: '0.3rem 0.75rem', borderRadius: '999px', fontSize: '0.8rem', fontWeight: 600,
                          backgroundColor: d.odendi_mi ? 'var(--success-bg)' : 'var(--danger-bg)',
                          color: d.odendi_mi ? 'var(--success)' : 'var(--danger)'
                        }}>
                          {d.odendi_mi ? 'Ödendi' : 'Ödenmedi'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div style={{ padding: '1.25rem', backgroundColor: 'var(--bg)', color: 'var(--text-muted)', borderRadius: 'var(--radius)', textAlign: 'center' }}>
              Seçilen döneme ait daire kaydı bulunamadı.
            </div>
          )}
        </div>
      )}



      {aktifSekme === 'harcamalar' && (
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '1.5rem' }}>Harcamalar</h1>

          <div style={{
            padding: '1.5rem', backgroundColor: 'var(--primary-light)', borderRadius: 'var(--radius)', marginBottom: '1.5rem'
          }}>
            <p style={{ fontSize: '0.85rem', color: 'var(--primary-dark)', fontWeight: 600, marginBottom: '0.5rem' }}>TOPLAM HARCAMA</p>
            <p style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--primary-dark)', marginBottom: '0.75rem' }}>
              {harcamaOzeti.toplam_harcama} TL
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {harcamaOzeti.kategori_dagilimi.map((kat, index) => (
                <span key={index} style={{
                  padding: '0.3rem 0.75rem', backgroundColor: 'var(--card-bg)', borderRadius: '999px',
                  fontSize: '0.8rem', color: 'var(--text)', fontWeight: 600
                }}>
                  {kat.kategori}: {kat.toplam} TL
                </span>
              ))}
            </div>
          </div>

          <div style={{ backgroundColor: 'var(--card-bg)', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)', overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--bg)' }}>
                  <th style={{ padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Tarih</th>
                  <th style={{ padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Kategori</th>
                  <th style={{ padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Tutar</th>
                  <th style={{ padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Açıklama</th>
                  <th style={{ padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Giren Kişi</th>
                  <th style={{ padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Fiş/Fatura</th>
                </tr>
              </thead>
              <tbody>
                {harcamalar.length === 0 ? (
                  <tr><td colSpan="6" style={{ padding: '1.25rem', textAlign: 'center', color: 'var(--text-muted)' }}>Henüz harcama kaydı yok.</td></tr>
                ) : (
                  harcamalar.map(h => (
                    <tr key={h.id} style={{ borderTop: '1px solid var(--border)' }}>
                      <td style={{ padding: '0.85rem 1rem', fontSize: '0.9rem' }}>{new Date(h.tarih).toLocaleDateString('tr-TR')}</td>
                      <td style={{ padding: '0.85rem 1rem', fontSize: '0.9rem' }}>{h.kategori}</td>
                      <td style={{ padding: '0.85rem 1rem', fontSize: '0.9rem', fontWeight: 600 }}>{h.tutar} TL</td>
                      <td style={{ padding: '0.85rem 1rem', fontSize: '0.9rem' }}>{h.aciklama || '-'}</td>
                      <td style={{ padding: '0.85rem 1rem', fontSize: '0.9rem' }}>{h.giren_ad_soyad}</td>
                      <td style={{ padding: '0.85rem 1rem', fontSize: '0.9rem' }}>
                        {h.fis_fotograf_url ? (
                          <button onClick={() => setOnizlemeUrl(h.fis_fotograf_url)} style={{ color: 'var(--primary)', background: 'none', border: 'none', textDecoration: 'underline', cursor: 'pointer', padding: 0 }}>Görüntüle</button>
                        ) : <span style={{ color: 'var(--text-muted)' }}>-</span>}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {aciklModal && (
        <OdemeModal
          borc={aciklModal}
          onKapat={() => setAciklModal(null)}
          onBasarili={() => {
            setAciklModal(null);
            setMesaj({ tip: 'basari', metin: 'Ödeme talebiniz görevliye iletildi, onay bekleniyor.' });
            borclariGetir();
            odemeleriVeDonemleriGetir();
            setTimeout(() => setMesaj({ tip: '', metin: '' }), 4000);
          }}
        />
      )}

      <DosyaOnizleme url={onizlemeUrl} onKapat={() => setOnizlemeUrl(null)} />

      {ekGiderModal && (
        <EkGiderModal
          ekGider={ekGiderModal}
          onKapat={() => setEkGiderModal(null)}
          onBasarili={() => {
            setEkGiderModal(null);
            setEkGiderMesaj({ tip: 'basari', metin: 'Ödeme talebiniz görevliye iletildi, onay bekleniyor.' });
            ekGiderBorclariniGetir();
            setTimeout(() => setEkGiderMesaj({ tip: '', metin: '' }), 4000);
          }}
        />
      )}

    </Layout>
  );
}

export default SakinPaneli;