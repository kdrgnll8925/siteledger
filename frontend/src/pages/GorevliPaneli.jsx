import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import Layout from '../components/Layout';
import DosyaOnizleme from '../components/DosyaOnizleme';
import { Clock, Building2, Wallet, Receipt, UserCog, Split, CircleCheck } from 'lucide-react';

function GorevliPaneli() {
    const [aktifSekme, setAktifSekme] = useState('odemeler');
    const [onizlemeUrl, setOnizlemeUrl] = useState(null);

    const menuOgeleri = [
        { key: 'odemeler', label: 'Bekleyen Ödemeler', icon: Clock },
        { key: 'bloklar-daireler', label: 'Bloklar ve Daireler', icon: Building2 },
        { key: 'aidat', label: 'Aidat Tutarları', icon: Wallet },
        { key: 'ek-giderler', label: 'Ortak Giderler', icon: Split },
        { key: 'harcamalar', label: 'Harcamalar', icon: Receipt },
        { key: 'kullanicilar', label: 'Kullanıcılar', icon: UserCog },
    ];

    const [ekGiderler, setEkGiderler] = useState([]);
    const [yeniEkGider, setYeniEkGider] = useState({ tarih: '', aciklama: '', toplam_tutar: '', fatura_url: '' });
    const [ekGiderDosya, setEkGiderDosya] = useState(null);
    const [ekGiderMesaj, setEkGiderMesaj] = useState({ tip: '', metin: '' });
    const [ekGiderYukleniyor, setEkGiderYukleniyor] = useState(false);

    const [detayGiderId, setDetayGiderId] = useState(null);
    const [detayVerisi, setDetayVerisi] = useState([]);

    const [ekGiderOdemeleri, setEkGiderOdemeleri] = useState([]);
    const [ekGiderOdemeMesaj, setEkGiderOdemeMesaj] = useState({ tip: '', metin: '' });
    const [ekGiderSilMesaj, setEkGiderSilMesaj] = useState({ tip: '', metin: '' });

    const [tumOdemeler, setTumOdemeler] = useState([]);
    const [yukleniyor, setYukleniyor] = useState(true);
    const [hata, setHata] = useState('');
    const [odemeMesaj, setOdemeMesaj] = useState({ tip: '', metin: '' });

    const [bloklar, setBloklar] = useState([]);
    const [yeniBlokAdi, setYeniBlokAdi] = useState('');
    const [yeniDaire, setYeniDaire] = useState({ blok_id: '', daire_no: '', kat: '' });
    const [blokMesaj, setBlokMesaj] = useState({ tip: '', metin: '' });
    const [daireMesaj, setDaireMesaj] = useState({ tip: '', metin: '' });
    const [aidatTutarlari, setAidatTutarlari] = useState({});
    const [aidatMesaj, setAidatMesaj] = useState({});

    const [harcamalar, setHarcamalar] = useState([]);
    const [harcamaOzeti, setHarcamaOzeti] = useState({ toplam_harcama: 0, kategori_dagilimi: [] });
    const [yeniHarcama, setYeniHarcama] = useState({ tarih: '', kategori: '', tutar: '', aciklama: '' });
    const [harcamaDosya, setHarcamaDosya] = useState(null);
    const [harcamaMesaj, setHarcamaMesaj] = useState({ tip: '', metin: '' });

    const [kullanicilar, setKullanicilar] = useState([]);
    const [daireler, setDaireler] = useState([]);
    const [yeniKullanici, setYeniKullanici] = useState({ kullanici_adi: '', sifre: '', rol: 'sakin', ad_soyad: '', telefon: '', daire_id: '' });
    const [kullaniciMesaj, setKullaniciMesaj] = useState({ tip: '', metin: '' });
    const [kullaniciDaireAtamalari, setKullaniciDaireAtamalari] = useState({});
    const [kullaniciDaireMesaj, setKullaniciDaireMesaj] = useState({});

    const odemeleriGetir = async () => {
        setYukleniyor(true);
        setHata('');
        try {
            const response = await api.get('/odemeler/gorevli');
            if (response.data.basarili) {
                setTumOdemeler(response.data.veriler);
            } else {
                setHata('Veriler alınamadı.');
            }
        } catch (err) {
            console.error("Ödemeler getirilirken hata:", err);
            setHata('Veriler yüklenirken hata oluştu.');
        } finally {
            setYukleniyor(false);
        }
    };

    const bloklariGetir = async () => {
        try {
            const response = await api.get('/bloklar');
            if (response.data.basarili) {
                setBloklar(response.data.veriler);
            }
        } catch (err) {
            console.error("Bloklar getirilirken hata:", err);
        }
    };

    const harcamalariGetir = async () => {
        try {
            const response = await api.get('/harcamalar');
            if (response.data.basarili) {
                setHarcamalar(response.data.veriler);
            }
        } catch (err) {
            console.error("Harcamalar getirilirken hata:", err);
        }
    };

    const harcamaOzetiGetir = async () => {
        try {
            const response = await api.get('/harcamalar/ozet');
            if (response.data.basarili) {
                setHarcamaOzeti({
                    toplam_harcama: response.data.toplam_harcama,
                    kategori_dagilimi: response.data.kategori_dagilimi
                });
            }
        } catch (err) {
            console.error("Harcama özeti getirilirken hata:", err);
        }
    };

    const ekGiderleriGetir = async () => {
        try {
            const response = await api.get('/ek-giderler');
            if (response.data.basarili) {
                setEkGiderler(response.data.veriler);
            }
        } catch (err) {
            console.error("Ek giderler getirilirken hata:", err);
        }
    };

    const detayGoster = async (id) => {
        if (detayGiderId === id) {
            setDetayGiderId(null);
            return;
        }
        try {
            const response = await api.get(`/ek-giderler/${id}/detay`);
            if (response.data.basarili) {
                setDetayVerisi(response.data.veriler);
                setDetayGiderId(id);
            }
        } catch (err) {
            console.error("Detay getirilirken hata:", err);
        }
    };

    const ekGiderOdemeleriGetir = async () => {
        try {
            const response = await api.get('/ek-gider-odemeleri/gorevli');
            if (response.data.basarili) {
                setEkGiderOdemeleri(response.data.veriler);
            }
        } catch (err) {
            console.error("Ek gider ödemeleri getirilirken hata:", err);
        }
    };

    const ekGiderTalepOnayla = async (id) => {
        try {
            const response = await api.put(`/ek-gider-odemeleri/${id}/onayla`);
            if (response.data.basarili) {
                ekGiderOdemeleriGetir();
                ekGiderleriGetir();
            }
        } catch (err) {
            setEkGiderOdemeMesaj({ tip: 'hata', metin: err.response?.data?.hata || 'İşlem sırasında hata oluştu.' });
            setTimeout(() => setEkGiderOdemeMesaj({ tip: '', metin: '' }), 3000);
        }
    };

    const ekGiderTalepReddet = async (id) => {
        try {
            const response = await api.put(`/ek-gider-odemeleri/${id}/reddet`);
            if (response.data.basarili) {
                ekGiderOdemeleriGetir();
            }
        } catch (err) {
            setEkGiderOdemeMesaj({ tip: 'hata', metin: err.response?.data?.hata || 'İşlem sırasında hata oluştu.' });
            setTimeout(() => setEkGiderOdemeMesaj({ tip: '', metin: '' }), 3000);
        }
    };

    const ekGiderEkle = async (e) => {
        e.preventDefault();
        if (!yeniEkGider.tarih || !yeniEkGider.aciklama || !yeniEkGider.toplam_tutar) return;
        setEkGiderYukleniyor(true);
        try {
            let faturaUrl = null;
            if (ekGiderDosya) {
                const formData = new FormData();
                formData.append('dosya', ekGiderDosya);
                const uploadRes = await api.post('/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
                if (uploadRes.data.basarili) faturaUrl = uploadRes.data.url;
            }
            const response = await api.post('/ek-giderler', { ...yeniEkGider, fatura_url: faturaUrl });
            if (response.data.basarili) {
                setEkGiderMesaj({ tip: 'basari', metin: response.data.mesaj });
                setYeniEkGider({ tarih: '', aciklama: '', toplam_tutar: '', fatura_url: '' });
                setEkGiderDosya(null);
                ekGiderleriGetir();
                harcamalariGetir();
                harcamaOzetiGetir();
                setTimeout(() => setEkGiderMesaj({ tip: '', metin: '' }), 5000);
            }
        } catch (err) {
            setEkGiderMesaj({ tip: 'hata', metin: err.response?.data?.hata || 'Ek gider eklenemedi.' });
            setTimeout(() => setEkGiderMesaj({ tip: '', metin: '' }), 5000);
        } finally {
            setEkGiderYukleniyor(false);
        }
    };

    const ekGiderSil = async (id) => {
        const onay = window.confirm("Bu ortak gideri silmek istediğinize emin misiniz? Bağlı tüm ödeme kayıtları ve fatura da silinecek.");
        if (!onay) return;
        try {
            const response = await api.delete(`/ek-giderler/${id}`);
            if (response.data.basarili) {
                ekGiderleriGetir();
                ekGiderOdemeleriGetir();
                harcamalariGetir();
                harcamaOzetiGetir();
            }
        } catch (err) {
            setEkGiderSilMesaj({ tip: 'hata', metin: err.response?.data?.hata || 'Silme işlemi sırasında hata oluştu.' });
            setTimeout(() => setEkGiderSilMesaj({ tip: '', metin: '' }), 3000);
        }
    };

    const kullanicilariGetir = async () => {
        try {
            const response = await api.get('/kullanicilar');
            if (response.data.basarili) {
                setKullanicilar(response.data.veriler);
                const baslangicAtamalari = {};
                response.data.veriler.forEach(k => {
                    if (k.rol === 'sakin') {
                        baslangicAtamalari[k.id] = k.daire_id || '';
                    }
                });
                setKullaniciDaireAtamalari(baslangicAtamalari);
            }
        } catch (err) {
            console.error("Kullanıcılar getirilirken hata:", err);
        }
    };

    const daireleriGetir = async () => {
        try {
            const response = await api.get('/daireler');
            if (response.data.basarili) {
                setDaireler(response.data.veriler);
                const baslangicTutarlari = {};
                response.data.veriler.forEach(d => {
                    baslangicTutarlari[d.id] = d.aylik_aidat_tutari;
                });
                setAidatTutarlari(baslangicTutarlari);
            }
        } catch (err) {
            console.error("Daireler getirilirken hata:", err);
        }
    };

    useEffect(() => {
        odemeleriGetir();
        bloklariGetir();
        harcamalariGetir();
        harcamaOzetiGetir();
        kullanicilariGetir();
        daireleriGetir();
        ekGiderleriGetir();
        ekGiderOdemeleriGetir();
    }, []);

    const kullaniciEkle = async (e) => {
        e.preventDefault();
        if (!yeniKullanici.kullanici_adi || !yeniKullanici.sifre || !yeniKullanici.ad_soyad) return;
        const payload = { ...yeniKullanici };
        if (payload.rol === 'gorevli') {
            payload.daire_id = null;
        }
        try {
            const response = await api.post('/kullanicilar', payload);
            if (response.data.basarili) {
                setKullaniciMesaj({ tip: 'basari', metin: 'Kullanıcı eklendi.' });
                setYeniKullanici({ kullanici_adi: '', sifre: '', rol: 'sakin', ad_soyad: '', telefon: '', daire_id: '' });
                kullanicilariGetir();
                setTimeout(() => setKullaniciMesaj({ tip: '', metin: '' }), 3000);
            }
        } catch (err) {
            setKullaniciMesaj({ tip: 'hata', metin: err.response?.data?.hata || 'Kullanıcı eklenemedi.' });
            setTimeout(() => setKullaniciMesaj({ tip: '', metin: '' }), 3000);
        }
    };

    const daireAta = async (id) => {
        const yeniDaireId = kullaniciDaireAtamalari[id];
        try {
            const response = await api.put(`/kullanicilar/${id}/daire-guncelle`, { daire_id: yeniDaireId || null });
            if (response.data.basarili) {
                setKullaniciDaireMesaj({ ...kullaniciDaireMesaj, [id]: '✓ Güncellendi' });
                kullanicilariGetir();
                setTimeout(() => {
                    setKullaniciDaireMesaj(prev => ({ ...prev, [id]: '' }));
                }, 2000);
            }
        } catch (err) {
            setKullaniciDaireMesaj(prev => ({ ...prev, [id]: err.response?.data?.hata || 'Daire güncellenemedi.' }));
            setTimeout(() => {
                setKullaniciDaireMesaj(prev => ({ ...prev, [id]: '' }));
            }, 3000);
        }
    };

    const talepOnayla = async (id) => {
        try {
            const response = await api.put(`/odemeler/${id}/onayla`);
            if (response.data.basarili) {
                odemeleriGetir(); // Başarılıysa listeyi güncelle
            }
        } catch (err) {
            console.error("Onaylanırken hata:", err);
            setOdemeMesaj({ tip: 'hata', metin: err.response?.data?.hata || 'İşlem sırasında bir hata oluştu.' });
            setTimeout(() => setOdemeMesaj({ tip: '', metin: '' }), 3000);
        }
    };

    const talepReddet = async (id) => {
        try {
            const response = await api.put(`/odemeler/${id}/reddet`);
            if (response.data.basarili) {
                odemeleriGetir(); // Başarılıysa listeyi güncelle
            }
        } catch (err) {
            console.error("Reddedilirken hata:", err);
            setOdemeMesaj({ tip: 'hata', metin: err.response?.data?.hata || 'İşlem sırasında bir hata oluştu.' });
            setTimeout(() => setOdemeMesaj({ tip: '', metin: '' }), 3000);
        }
    };

    const blokEkle = async (e) => {
        e.preventDefault();
        if (!yeniBlokAdi) return;
        try {
            const response = await api.post('/bloklar', { blok_adi: yeniBlokAdi });
            if (response.data.basarili) {
                setBlokMesaj({ tip: 'basari', metin: 'Blok eklendi.' });
                setYeniBlokAdi('');
                bloklariGetir();
                setTimeout(() => setBlokMesaj({ tip: '', metin: '' }), 3000);
            }
        } catch (err) {
            setBlokMesaj({ tip: 'hata', metin: err.response?.data?.hata || 'Blok eklenemedi.' });
            setTimeout(() => setBlokMesaj({ tip: '', metin: '' }), 3000);
        }
    };

    const daireEkle = async (e) => {
        e.preventDefault();
        if (!yeniDaire.blok_id || !yeniDaire.daire_no) return;
        try {
            const response = await api.post('/daireler', yeniDaire);
            if (response.data.basarili) {
                setDaireMesaj({ tip: 'basari', metin: 'Daire eklendi.' });
                setYeniDaire({ blok_id: '', daire_no: '', kat: '' });
                daireleriGetir();
                setTimeout(() => setDaireMesaj({ tip: '', metin: '' }), 3000);
            }
        } catch (err) {
            setDaireMesaj({ tip: 'hata', metin: err.response?.data?.hata || 'Daire eklenemedi.' });
            setTimeout(() => setDaireMesaj({ tip: '', metin: '' }), 3000);
        }
    };

    const aidatGuncelle = async (id) => {
        const tutar = aidatTutarlari[id];
        if (!tutar) return;
        try {
            const response = await api.put(`/daireler/${id}/aidat-guncelle`, { aylik_aidat_tutari: tutar });
            if (response.data.basarili) {
                setAidatMesaj({ ...aidatMesaj, [id]: '✓ Güncellendi' });
                daireleriGetir();
                setTimeout(() => {
                    setAidatMesaj(prev => ({ ...prev, [id]: '' }));
                }, 2000);
            }
        } catch (err) {
            setAidatMesaj(prev => ({ ...prev, [id]: err.response?.data?.hata || 'Aidat güncellenemedi.' }));
            setTimeout(() => {
                setAidatMesaj(prev => ({ ...prev, [id]: '' }));
            }, 3000);
        }
    };

    const harcamaEkle = async (e) => {
        e.preventDefault();
        if (!yeniHarcama.tarih || !yeniHarcama.kategori || !yeniHarcama.tutar) return;
        try {
            let fisUrl = null;
            if (harcamaDosya) {
                const formData = new FormData();
                formData.append('dosya', harcamaDosya);
                const uploadRes = await api.post('/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
                if (uploadRes.data.basarili) fisUrl = uploadRes.data.url;
            }
            const response = await api.post('/harcamalar', { ...yeniHarcama, fis_fotograf_url: fisUrl });
            if (response.data.basarili) {
                setHarcamaMesaj({ tip: 'basari', metin: 'Harcama eklendi.' });
                setYeniHarcama({ tarih: '', kategori: '', tutar: '', aciklama: '' });
                setHarcamaDosya(null);
                harcamalariGetir();
                harcamaOzetiGetir();
                setTimeout(() => setHarcamaMesaj({ tip: '', metin: '' }), 3000);
            }
        } catch (err) {
            setHarcamaMesaj({ tip: 'hata', metin: err.response?.data?.hata || 'Harcama eklenemedi.' });
            setTimeout(() => setHarcamaMesaj({ tip: '', metin: '' }), 3000);
        }
    };

    const harcamaSil = async (id) => {
        const onay = window.confirm("Bu harcamayı silmek istediğinize emin misiniz?");
        if (!onay) return;
        try {
            const response = await api.delete(`/harcamalar/${id}`);
            if (response.data.basarili) {
                harcamalariGetir();
                harcamaOzetiGetir();
            }
        } catch (err) {
            console.error("Harcama silinirken hata:", err);
            setHarcamaMesaj({ tip: 'hata', metin: err.response?.data?.hata || 'Silme işlemi sırasında hata oluştu.' });
            setTimeout(() => setHarcamaMesaj({ tip: '', metin: '' }), 3000);
        }
    };

    const bekleyenAidatTalepleri = tumOdemeler
        .filter(odeme => odeme.durum === 'beklemede')
        .map(o => ({ ...o, tur: 'aidat', gosterilecekAciklama: `${o.yil}/${o.ay} Aidatı` }));

    const bekleyenEkGiderTalepleri = ekGiderOdemeleri
        .filter(o => o.durum === 'beklemede')
        .map(o => ({ ...o, tur: 'ek-gider', gosterilecekAciklama: o.gider_aciklamasi }));

    const tumBekleyenTalepler = [...bekleyenAidatTalepleri, ...bekleyenEkGiderTalepleri];

    const doluDaireIdleri = new Set(
        kullanicilar.filter(k => k.rol === 'sakin' && k.daire_id).map(k => k.daire_id)
    );

    return (
        <Layout menuOgeleri={menuOgeleri} aktifSekme={aktifSekme} setAktifSekme={setAktifSekme}>

            {aktifSekme === 'odemeler' && (
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '1.5rem' }}>Bekleyen Ödeme Talepleri</h1>

                    {yukleniyor && <p>Yükleniyor...</p>}

                    {!yukleniyor && hata && <p style={{ color: 'red' }}>{hata}</p>}

                    {!yukleniyor && !hata && tumBekleyenTalepler.length === 0 && (
                        <div style={{ padding: '1.25rem', backgroundColor: 'var(--success-bg)', color: 'var(--success)', borderRadius: 'var(--radius)', display: 'flex', alignItems: 'center', gap: '0.75rem', fontWeight: 600 }}>
                            <CircleCheck size={22} />
                            Bekleyen ödeme talebi yok
                        </div>
                    )}

                    {!yukleniyor && !hata && tumBekleyenTalepler.length > 0 && (
                        <div style={{ backgroundColor: 'var(--card-bg)', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)', overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                <thead>
                                    <tr style={{ backgroundColor: 'var(--bg)' }}>
                                        <th style={{ padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Tür</th>
                                        <th style={{ padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Blok</th>
                                        <th style={{ padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Daire No</th>
                                        <th style={{ padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Açıklama</th>
                                        <th style={{ padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Tutar</th>
                                        <th style={{ padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Talep Eden</th>
                                        <th style={{ padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Dekont</th>
                                        <th style={{ padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>İşlemler</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {tumBekleyenTalepler.map((odeme, index) => (
                                        <tr key={`${odeme.tur}-${odeme.id}-${index}`} style={{ borderTop: '1px solid var(--border)' }}>
                                            <td style={{ padding: '0.85rem 1rem' }}>
                                                <span style={{
                                                    padding: '0.3rem 0.75rem', borderRadius: '999px', fontSize: '0.8rem', fontWeight: 600,
                                                    backgroundColor: odeme.tur === 'aidat' ? 'var(--primary-light)' : '#fce7f3',
                                                    color: odeme.tur === 'aidat' ? 'var(--primary-dark)' : '#be185d'
                                                }}>
                                                    {odeme.tur === 'aidat' ? 'Aidat' : 'Ek Gider'}
                                                </span>
                                            </td>
                                            <td style={{ padding: '0.85rem 1rem', fontSize: '0.9rem' }}>{odeme.blok_adi}</td>
                                            <td style={{ padding: '0.85rem 1rem', fontSize: '0.9rem' }}>{odeme.daire_no}</td>
                                            <td style={{ padding: '0.85rem 1rem', fontSize: '0.9rem' }}>{odeme.gosterilecekAciklama}</td>
                                            <td style={{ padding: '0.85rem 1rem', fontSize: '0.9rem', fontWeight: 600 }}>{odeme.odenen_tutar} TL</td>
                                            <td style={{ padding: '0.85rem 1rem', fontSize: '0.9rem' }}>{odeme.talep_eden}</td>
                                            <td style={{ padding: '0.85rem 1rem', fontSize: '0.9rem' }}>
                                                {odeme.dekont_url ? (
                                                    <button onClick={() => setOnizlemeUrl(odeme.dekont_url)} style={{ color: 'var(--primary)', background: 'none', border: 'none', textDecoration: 'underline', cursor: 'pointer', padding: 0 }}>Görüntüle</button>
                                                ) : <span style={{ color: 'var(--text-muted)' }}>-</span>}
                                            </td>
                                            <td style={{ padding: '0.85rem 1rem' }}>
                                                <button
                                                    onClick={() => odeme.tur === 'aidat' ? talepOnayla(odeme.id) : ekGiderTalepOnayla(odeme.id)}
                                                    style={{ marginRight: '0.5rem', padding: '0.4rem 0.85rem', backgroundColor: 'var(--success)', color: 'white', border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600 }}
                                                >
                                                    Onayla
                                                </button>
                                                <button
                                                    onClick={() => odeme.tur === 'aidat' ? talepReddet(odeme.id) : ekGiderTalepReddet(odeme.id)}
                                                    style={{ padding: '0.4rem 0.85rem', backgroundColor: 'var(--danger)', color: 'white', border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600 }}
                                                >
                                                    Reddet
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                    {odemeMesaj.metin && (
                        <p style={{ color: odemeMesaj.tip === 'basari' ? 'green' : 'red', marginTop: '10px' }}>{odemeMesaj.metin}</p>
                    )}
                    {ekGiderOdemeMesaj.metin && (
                        <p style={{ color: 'red', marginTop: '10px' }}>{ekGiderOdemeMesaj.metin}</p>
                    )}
                </div>
            )}

            {aktifSekme === 'bloklar-daireler' && (
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '1.5rem' }}>Bloklar ve Daireler</h1>

                    <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
                        {/* Blok Yönetimi */}
                        <div style={{ flex: '1', minWidth: '320px', backgroundColor: 'var(--card-bg)', padding: '1.5rem', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)' }}>
                            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>Yeni Blok Ekle</h3>
                            <form onSubmit={blokEkle} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                <input
                                    type="text"
                                    placeholder="Blok Adı (Örn: A Blok)"
                                    value={yeniBlokAdi}
                                    onChange={(e) => setYeniBlokAdi(e.target.value)}
                                    style={{ padding: '0.6rem 0.85rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: '0.9rem' }}
                                    required
                                />
                                <button type="submit" style={{ padding: '0.6rem', backgroundColor: 'var(--primary)', color: 'white', border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 600 }}>Ekle</button>
                            </form>
                            {blokMesaj.metin && (
                                <p style={{ color: blokMesaj.tip === 'basari' ? 'var(--success)' : 'var(--danger)', marginTop: '0.75rem', fontSize: '0.85rem' }}>{blokMesaj.metin}</p>
                            )}
                            <h4 style={{ marginTop: '1.25rem', borderTop: '1px solid var(--border)', paddingTop: '0.85rem', fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>MEVCUT BLOKLAR</h4>
                            {bloklar.length === 0 ? (
                                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>Kayıtlı blok yok.</p>
                            ) : (
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem' }}>
                                    {bloklar.map(b => (
                                        <span key={b.id} style={{ padding: '0.3rem 0.75rem', backgroundColor: 'var(--bg)', borderRadius: '999px', fontSize: '0.85rem' }}>{b.blok_adi}</span>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Daire Yönetimi */}
                        <div style={{ flex: '1', minWidth: '320px', backgroundColor: 'var(--card-bg)', padding: '1.5rem', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)' }}>
                            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>Yeni Daire Ekle</h3>
                            <form onSubmit={daireEkle} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                <select
                                    value={yeniDaire.blok_id}
                                    onChange={(e) => setYeniDaire({ ...yeniDaire, blok_id: e.target.value })}
                                    style={{ padding: '0.6rem 0.85rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: '0.9rem' }}
                                    required
                                >
                                    <option value="">Blok Seçin...</option>
                                    {bloklar.map(b => (
                                        <option key={b.id} value={b.id}>{b.blok_adi}</option>
                                    ))}
                                </select>
                                <input
                                    type="text"
                                    placeholder="Daire No (Örn: 12)"
                                    value={yeniDaire.daire_no}
                                    onChange={(e) => {
                                        const deger = e.target.value.replace(/[^0-9]/g, '');
                                        setYeniDaire({ ...yeniDaire, daire_no: deger });
                                    }}
                                    style={{ padding: '0.6rem 0.85rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: '0.9rem' }}
                                    required
                                />
                                <input
                                    type="number"
                                    placeholder="Kat (Opsiyonel, Örn: 3)"
                                    value={yeniDaire.kat}
                                    onChange={(e) => setYeniDaire({ ...yeniDaire, kat: e.target.value })}
                                    style={{ padding: '0.6rem 0.85rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: '0.9rem' }}
                                />
                                <button type="submit" style={{ padding: '0.6rem', backgroundColor: 'var(--primary)', color: 'white', border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 600 }}>Ekle</button>
                            </form>
                            {daireMesaj.metin && (
                                <p style={{ color: daireMesaj.tip === 'basari' ? 'var(--success)' : 'var(--danger)', marginTop: '0.75rem', fontSize: '0.85rem' }}>{daireMesaj.metin}</p>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {aktifSekme === 'aidat' && (
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '1.5rem' }}>Aidat Tutarlarını Yönet</h1>

                    <div style={{ backgroundColor: 'var(--card-bg)', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)', overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ backgroundColor: 'var(--bg)' }}>
                                    <th style={{ padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Blok</th>
                                    <th style={{ padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Daire No</th>
                                    <th style={{ padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Güncel Aidat Tutarı</th>
                                    <th style={{ padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>İşlemler</th>
                                </tr>
                            </thead>
                            <tbody>
                                {daireler.length === 0 ? (
                                    <tr><td colSpan="4" style={{ padding: '1.25rem', textAlign: 'center', color: 'var(--text-muted)' }}>Kayıtlı daire yok.</td></tr>
                                ) : (
                                    daireler.map(d => (
                                        <tr key={d.id} style={{ borderTop: '1px solid var(--border)' }}>
                                            <td style={{ padding: '0.85rem 1rem', fontSize: '0.9rem' }}>{d.blok_adi}</td>
                                            <td style={{ padding: '0.85rem 1rem', fontSize: '0.9rem' }}>{d.daire_no}</td>
                                            <td style={{ padding: '0.85rem 1rem' }}>
                                                {doluDaireIdleri.has(d.id) ? (
                                                    <input
                                                        type="number"
                                                        value={aidatTutarlari[d.id] !== undefined ? aidatTutarlari[d.id] : ''}
                                                        onChange={(e) => setAidatTutarlari({ ...aidatTutarlari, [d.id]: e.target.value })}
                                                        style={{ padding: '0.4rem 0.6rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', width: '100px', fontSize: '0.9rem' }}
                                                    />
                                                ) : (
                                                    <span style={{ color: 'var(--text-muted)', fontStyle: 'italic', fontSize: '0.85rem' }}>Sakin atanmamış</span>
                                                )}
                                            </td>
                                            <td style={{ padding: '0.85rem 1rem' }}>
                                                {doluDaireIdleri.has(d.id) ? (
                                                    <>
                                                        <button
                                                            onClick={() => aidatGuncelle(d.id)}
                                                            style={{ padding: '0.4rem 0.85rem', backgroundColor: 'var(--success)', color: 'white', border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600 }}
                                                        >
                                                            Güncelle
                                                        </button>
                                                        {aidatMesaj[d.id] && <span style={{ color: aidatMesaj[d.id].startsWith('✓') ? 'var(--success)' : 'var(--danger)', marginLeft: '0.6rem', fontWeight: 600, fontSize: '0.85rem' }}>{aidatMesaj[d.id]}</span>}
                                                    </>
                                                ) : (
                                                    <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>-</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {aktifSekme === 'ek-giderler' && (
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '1.5rem' }}>Ortak Giderler</h1>

                    <div style={{ backgroundColor: 'var(--card-bg)', padding: '1.5rem', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)', marginBottom: '1.5rem', maxWidth: '450px' }}>
                        <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.4rem' }}>Yeni Ortak Gider Ekle</h3>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>Tutar, güncel sakin sayısına otomatik bölüştürülür.</p>
                        <form onSubmit={ekGiderEkle} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            <input type="date" value={yeniEkGider.tarih} onChange={(e) => setYeniEkGider({ ...yeniEkGider, tarih: e.target.value })} style={{ padding: '0.6rem 0.85rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: '0.9rem' }} required />
                            <input type="text" placeholder="Açıklama (Örn: Havuz Temizliği)" value={yeniEkGider.aciklama} onChange={(e) => setYeniEkGider({ ...yeniEkGider, aciklama: e.target.value })} style={{ padding: '0.6rem 0.85rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: '0.9rem' }} required />
                            <input type="number" placeholder="Toplam Tutar (TL)" value={yeniEkGider.toplam_tutar} onChange={(e) => setYeniEkGider({ ...yeniEkGider, toplam_tutar: e.target.value })} style={{ padding: '0.6rem 0.85rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: '0.9rem' }} required />
                            <label style={{ padding: '0.6rem', border: '1.5px dashed var(--border)', borderRadius: 'var(--radius-sm)', textAlign: 'center', cursor: 'pointer', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                {ekGiderDosya ? ekGiderDosya.name : 'Fatura/Dekont Yükle (Opsiyonel)'}
                                <input type="file" accept="image/*,application/pdf" onChange={(e) => setEkGiderDosya(e.target.files[0])} style={{ display: 'none' }} />
                            </label>
                            <button type="submit" disabled={ekGiderYukleniyor} style={{ padding: '0.65rem', backgroundColor: 'var(--primary)', color: 'white', border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 600 }}>
                                {ekGiderYukleniyor ? 'Ekleniyor...' : 'Ekle ve Paylaştır'}
                            </button>
                        </form>
                        {ekGiderMesaj.metin && <p style={{ color: ekGiderMesaj.tip === 'basari' ? 'var(--success)' : 'var(--danger)', marginTop: '0.75rem', fontSize: '0.85rem' }}>{ekGiderMesaj.metin}</p>}
                    </div>

                    <div style={{ backgroundColor: 'var(--card-bg)', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)', overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ backgroundColor: 'var(--bg)' }}>
                                    <th style={{ padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Tarih</th>
                                    <th style={{ padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Açıklama</th>
                                    <th style={{ padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Toplam Tutar</th>
                                    <th style={{ padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Daire Başı</th>
                                    <th style={{ padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Ödeme Durumu</th>
                                    <th style={{ padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Son Ödeme</th>
                                    <th style={{ padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Fatura</th>
                                    <th style={{ padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>İşlemler</th>
                                </tr>
                            </thead>
                            <tbody>
                                {ekGiderler.length === 0 ? (
                                    <tr><td colSpan="8" style={{ padding: '1.25rem', textAlign: 'center', color: 'var(--text-muted)' }}>Henüz ortak gider yok.</td></tr>
                                ) : (
                                    ekGiderler.map(eg => (
                                        <React.Fragment key={eg.id}>
                                            <tr style={{ borderTop: '1px solid var(--border)' }}>
                                                <td style={{ padding: '0.85rem 1rem', fontSize: '0.9rem' }}>{new Date(eg.tarih).toLocaleDateString('tr-TR')}</td>
                                                <td style={{ padding: '0.85rem 1rem', fontSize: '0.9rem' }}>{eg.aciklama}</td>
                                                <td style={{ padding: '0.85rem 1rem', fontSize: '0.9rem' }}>{eg.toplam_tutar} TL</td>
                                                <td style={{ padding: '0.85rem 1rem', fontSize: '0.9rem' }}>{eg.daire_basi_tutar} TL</td>
                                                <td style={{ padding: '0.85rem 1rem' }}>
                                                    <button onClick={() => detayGoster(eg.id)} style={{ color: 'var(--primary)', background: 'none', border: 'none', textDecoration: 'underline', cursor: 'pointer', padding: 0, fontSize: '0.9rem', fontWeight: 600 }}>
                                                        {eg.odeyen_sayisi}/{eg.sakin_sayisi} ödedi
                                                    </button>
                                                </td>
                                                <td style={{ padding: '0.85rem 1rem', fontSize: '0.9rem' }}>{eg.son_odeme_tarihi ? new Date(eg.son_odeme_tarihi).toLocaleDateString('tr-TR') : '-'}</td>
                                                <td style={{ padding: '0.85rem 1rem' }}>
                                                    {eg.fatura_url ? (
                                                        <button onClick={() => setOnizlemeUrl(eg.fatura_url)} style={{ color: 'var(--primary)', background: 'none', border: 'none', textDecoration: 'underline', cursor: 'pointer', padding: 0, fontSize: '0.9rem' }}>Görüntüle</button>
                                                    ) : <span style={{ color: 'var(--text-muted)' }}>-</span>}
                                                </td>
                                                <td style={{ padding: '0.85rem 1rem' }}>
                                                    <button
                                                        onClick={() => ekGiderSil(eg.id)}
                                                        style={{ padding: '0.4rem 0.85rem', backgroundColor: 'var(--danger)', color: 'white', border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600 }}
                                                    >
                                                        Sil
                                                    </button>
                                                </td>
                                            </tr>
                                            {detayGiderId === eg.id && (
                                                <tr>
                                                    <td colSpan="8" style={{ padding: '1rem', backgroundColor: 'var(--bg)', borderTop: '1px solid var(--border)' }}>
                                                        <strong style={{ fontSize: '0.85rem', color: 'var(--text)', display: 'block', marginBottom: '0.75rem' }}>Daire Bazında Durum:</strong>
                                                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                                            <thead>
                                                                <tr>
                                                                    <th style={{ padding: '0.5rem', textAlign: 'left', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Blok</th>
                                                                    <th style={{ padding: '0.5rem', textAlign: 'left', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Daire</th>
                                                                    <th style={{ padding: '0.5rem', textAlign: 'left', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Durum</th>
                                                                </tr>
                                                            </thead>
                                                            <tbody>
                                                                {detayVerisi.map((d, i) => (
                                                                    <tr key={i}>
                                                                        <td style={{ padding: '0.5rem', fontSize: '0.85rem' }}>{d.blok_adi}</td>
                                                                        <td style={{ padding: '0.5rem', fontSize: '0.85rem' }}>{d.daire_no}</td>
                                                                        <td style={{ padding: '0.5rem' }}>
                                                                            <span style={{ padding: '0.2rem 0.6rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 600, backgroundColor: d.odendi_mi ? 'var(--success-bg)' : 'var(--danger-bg)', color: d.odendi_mi ? 'var(--success)' : 'var(--danger)' }}>
                                                                                {d.odendi_mi ? 'Ödedi' : 'Ödemedi'}
                                                                            </span>
                                                                        </td>
                                                                    </tr>
                                                                ))}
                                                            </tbody>
                                                        </table>
                                                    </td>
                                                </tr>
                                            )}
                                        </React.Fragment>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                    {ekGiderSilMesaj.metin && <p style={{ color: 'var(--danger)', marginTop: '0.5rem', fontSize: '0.85rem' }}>{ekGiderSilMesaj.metin}</p>}
                </div>
            )}

            {aktifSekme === 'harcamalar' && (
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '1.5rem' }}>Harcamalar</h1>

                    <div style={{ padding: '1.5rem', backgroundColor: 'var(--primary-light)', borderRadius: 'var(--radius)', marginBottom: '1.5rem' }}>
                        <p style={{ fontSize: '0.85rem', color: 'var(--primary-dark)', fontWeight: 600, marginBottom: '0.5rem' }}>TOPLAM HARCAMA</p>
                        <p style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--primary-dark)', marginBottom: '0.75rem' }}>{harcamaOzeti.toplam_harcama} TL</p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                            {harcamaOzeti.kategori_dagilimi.map((kat, index) => (
                                <span key={index} style={{ padding: '0.3rem 0.75rem', backgroundColor: 'var(--card-bg)', borderRadius: '999px', fontSize: '0.8rem', color: 'var(--text)', fontWeight: 600 }}>
                                    {kat.kategori}: {kat.toplam} TL
                                </span>
                            ))}
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
                        <div style={{ flex: '1', minWidth: '320px', backgroundColor: 'var(--card-bg)', padding: '1.5rem', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)' }}>
                            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>Yeni Harcama Ekle</h3>
                            <form onSubmit={harcamaEkle} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                <input
                                    type="date"
                                    value={yeniHarcama.tarih}
                                    onChange={(e) => setYeniHarcama({ ...yeniHarcama, tarih: e.target.value })}
                                    style={{ padding: '0.6rem 0.85rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: '0.9rem' }}
                                    required
                                />
                                <input
                                    type="text"
                                    placeholder="Kategori (Örn: Temizlik, Elektrik)"
                                    value={yeniHarcama.kategori}
                                    onChange={(e) => setYeniHarcama({ ...yeniHarcama, kategori: e.target.value })}
                                    style={{ padding: '0.6rem 0.85rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: '0.9rem' }}
                                    required
                                />
                                <input
                                    type="number"
                                    placeholder="Tutar (TL)"
                                    value={yeniHarcama.tutar}
                                    onChange={(e) => setYeniHarcama({ ...yeniHarcama, tutar: e.target.value })}
                                    style={{ padding: '0.6rem 0.85rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: '0.9rem' }}
                                    required
                                />
                                <input
                                    type="text"
                                    placeholder="Açıklama (Opsiyonel)"
                                    value={yeniHarcama.aciklama}
                                    onChange={(e) => setYeniHarcama({ ...yeniHarcama, aciklama: e.target.value })}
                                    style={{ padding: '0.6rem 0.85rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: '0.9rem' }}
                                />
                                <label style={{ padding: '0.6rem', border: '1.5px dashed var(--border)', borderRadius: 'var(--radius-sm)', textAlign: 'center', cursor: 'pointer', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                    {harcamaDosya ? harcamaDosya.name : 'Fiş/Fatura Yükle (Opsiyonel)'}
                                    <input type="file" accept="image/*,application/pdf" onChange={(e) => setHarcamaDosya(e.target.files[0])} style={{ display: 'none' }} />
                                </label>
                                <button type="submit" style={{ padding: '0.65rem', backgroundColor: 'var(--primary)', color: 'white', border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 600 }}>Ekle</button>
                            </form>
                            {harcamaMesaj.metin && (
                                <p style={{ color: harcamaMesaj.tip === 'basari' ? 'var(--success)' : 'var(--danger)', marginTop: '0.75rem', fontSize: '0.85rem' }}>{harcamaMesaj.metin}</p>
                            )}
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
                                    <th style={{ padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>İşlemler</th>
                                </tr>
                            </thead>
                            <tbody>
                                {harcamalar.length === 0 ? (
                                    <tr><td colSpan="7" style={{ padding: '1.25rem', textAlign: 'center', color: 'var(--text-muted)' }}>Henüz harcama kaydı yok.</td></tr>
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
                                            <td style={{ padding: '0.85rem 1rem' }}>
                                                {h.ek_gidere_bagli ? (
                                                    <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontStyle: 'italic' }}>Ortak gider kaydı</span>
                                                ) : (
                                                    <button
                                                        onClick={() => harcamaSil(h.id)}
                                                        style={{ padding: '0.4rem 0.85rem', backgroundColor: 'var(--danger)', color: 'white', border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600 }}
                                                    >
                                                        Sil
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {aktifSekme === 'kullanicilar' && (
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '1.5rem' }}>Kullanıcı Yönetimi</h1>

                    <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
                        <div style={{ flex: '1', minWidth: '320px', backgroundColor: 'var(--card-bg)', padding: '1.5rem', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)' }}>
                            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>Yeni Kullanıcı Ekle</h3>
                            <form onSubmit={kullaniciEkle} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                <input
                                    type="text"
                                    placeholder="Kullanıcı Adı"
                                    value={yeniKullanici.kullanici_adi}
                                    onChange={(e) => setYeniKullanici({ ...yeniKullanici, kullanici_adi: e.target.value })}
                                    style={{ padding: '0.6rem 0.85rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: '0.9rem' }}
                                    required
                                />
                                <input
                                    type="password"
                                    placeholder="Şifre"
                                    value={yeniKullanici.sifre}
                                    onChange={(e) => setYeniKullanici({ ...yeniKullanici, sifre: e.target.value })}
                                    style={{ padding: '0.6rem 0.85rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: '0.9rem' }}
                                    required
                                />
                                <input
                                    type="text"
                                    placeholder="Ad Soyad"
                                    value={yeniKullanici.ad_soyad}
                                    onChange={(e) => setYeniKullanici({ ...yeniKullanici, ad_soyad: e.target.value })}
                                    style={{ padding: '0.6rem 0.85rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: '0.9rem' }}
                                    required
                                />
                                <input
                                    type="text"
                                    placeholder="Telefon (Opsiyonel)"
                                    value={yeniKullanici.telefon}
                                    onChange={(e) => setYeniKullanici({ ...yeniKullanici, telefon: e.target.value })}
                                    style={{ padding: '0.6rem 0.85rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: '0.9rem' }}
                                />
                                <select
                                    value={yeniKullanici.rol}
                                    onChange={(e) => setYeniKullanici({ ...yeniKullanici, rol: e.target.value })}
                                    style={{ padding: '0.6rem 0.85rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: '0.9rem' }}
                                    required
                                >
                                    <option value="sakin">Sakin</option>
                                    <option value="gorevli">Görevli</option>
                                </select>
                                {yeniKullanici.rol === 'sakin' && (
                                    <select
                                        value={yeniKullanici.daire_id}
                                        onChange={(e) => setYeniKullanici({ ...yeniKullanici, daire_id: e.target.value })}
                                        style={{ padding: '0.6rem 0.85rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: '0.9rem' }}
                                        required
                                    >
                                        <option value="">Daire Seçin...</option>
                                        {daireler.map(d => (
                                            <option key={d.id} value={d.id}>{d.blok_adi} - Daire {d.daire_no}</option>
                                        ))}
                                    </select>
                                )}
                                <button type="submit" style={{ padding: '0.65rem', backgroundColor: 'var(--primary)', color: 'white', border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 600 }}>Ekle</button>
                            </form>
                            {kullaniciMesaj.metin && (
                                <p style={{ color: kullaniciMesaj.tip === 'basari' ? 'var(--success)' : 'var(--danger)', marginTop: '0.75rem', fontSize: '0.85rem' }}>{kullaniciMesaj.metin}</p>
                            )}
                        </div>
                    </div>

                    <div style={{ backgroundColor: 'var(--card-bg)', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)', overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ backgroundColor: 'var(--bg)' }}>
                                    <th style={{ padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Kullanıcı Adı</th>
                                    <th style={{ padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Ad Soyad</th>
                                    <th style={{ padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Rol</th>
                                    <th style={{ padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Telefon</th>
                                    <th style={{ padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Daire</th>
                                    <th style={{ padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>İşlemler</th>
                                </tr>
                            </thead>
                            <tbody>
                                {kullanicilar.length === 0 ? (
                                    <tr><td colSpan="6" style={{ padding: '1.25rem', textAlign: 'center', color: 'var(--text-muted)' }}>Henüz kullanıcı kaydı yok.</td></tr>
                                ) : (
                                    kullanicilar.map(k => {
                                        let daireGosterim = "-";
                                        if (k.daire_id) {
                                            const daire = daireler.find(d => d.id === k.daire_id);
                                            if (daire) {
                                                daireGosterim = `${daire.blok_adi} - Daire ${daire.daire_no}`;
                                            }
                                        }
                                        return (
                                            <tr key={k.id} style={{ borderTop: '1px solid var(--border)' }}>
                                                <td style={{ padding: '0.85rem 1rem', fontSize: '0.9rem' }}>{k.kullanici_adi}</td>
                                                <td style={{ padding: '0.85rem 1rem', fontSize: '0.9rem' }}>{k.ad_soyad}</td>
                                                <td style={{ padding: '0.85rem 1rem' }}>
                                                    <span style={{ padding: '0.2rem 0.6rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 600, backgroundColor: k.rol === 'gorevli' ? 'var(--primary-light)' : 'var(--bg)', color: k.rol === 'gorevli' ? 'var(--primary-dark)' : 'var(--text)' }}>
                                                        {k.rol === 'gorevli' ? 'Görevli' : 'Sakin'}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '0.85rem 1rem', fontSize: '0.9rem' }}>{k.telefon || '-'}</td>
                                                <td style={{ padding: '0.85rem 1rem', fontSize: '0.9rem' }}>{daireGosterim}</td>
                                                <td style={{ padding: '0.85rem 1rem' }}>
                                                    {k.rol === 'sakin' ? (
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                            <select
                                                                value={kullaniciDaireAtamalari[k.id] !== undefined ? kullaniciDaireAtamalari[k.id] : ''}
                                                                onChange={(e) => setKullaniciDaireAtamalari({ ...kullaniciDaireAtamalari, [k.id]: e.target.value })}
                                                                style={{ padding: '0.4rem 0.6rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem' }}
                                                            >
                                                                <option value="">Atanmamış</option>
                                                                {daireler.map(d => (
                                                                    <option key={d.id} value={d.id}>{d.blok_adi} - Daire {d.daire_no}</option>
                                                                ))}
                                                            </select>
                                                            <button
                                                                onClick={() => daireAta(k.id)}
                                                                style={{ padding: '0.4rem 0.85rem', backgroundColor: 'var(--success)', color: 'white', border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600 }}
                                                            >
                                                                Ata
                                                            </button>
                                                            {kullaniciDaireMesaj[k.id] && <span style={{ color: kullaniciDaireMesaj[k.id].startsWith('✓') ? 'var(--success)' : 'var(--danger)', fontWeight: 600, fontSize: '0.85rem', marginLeft: '0.5rem' }}>{kullaniciDaireMesaj[k.id]}</span>}
                                                        </div>
                                                    ) : (
                                                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>-</span>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            <DosyaOnizleme url={onizlemeUrl} onKapat={() => setOnizlemeUrl(null)} />
        </Layout>
    );
}

export default GorevliPaneli;