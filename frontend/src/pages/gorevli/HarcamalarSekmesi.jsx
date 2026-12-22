import { useState, useEffect } from 'react';
import api from '../../api/axios';

function HarcamalarSekmesi({ onOnizle }) {
    const [harcamalar, setHarcamalar] = useState([]);
    const [harcamaOzeti, setHarcamaOzeti] = useState({ toplam_harcama: 0, kategori_dagilimi: [] });
    const [yeniHarcama, setYeniHarcama] = useState({ tarih: '', kategori: '', tutar: '', aciklama: '' });
    const [harcamaDosya, setHarcamaDosya] = useState(null);
    const [harcamaMesaj, setHarcamaMesaj] = useState({ tip: '', metin: '' });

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

    useEffect(() => {
        let aktif = true;
        const harcamalariYukle = async () => {
            try {
                const response = await api.get('/harcamalar');
                if (aktif && response.data.basarili) {
                    setHarcamalar(response.data.veriler);
                }
            } catch (err) {
                console.error("Harcamalar getirilirken hata:", err);
            }
        };

        const ozetiYukle = async () => {
            try {
                const response = await api.get('/harcamalar/ozet');
                if (aktif && response.data.basarili) {
                    setHarcamaOzeti({
                        toplam_harcama: response.data.toplam_harcama,
                        kategori_dagilimi: response.data.kategori_dagilimi
                    });
                }
            } catch (err) {
                console.error("Harcama özeti getirilirken hata:", err);
            }
        };

        harcamalariYukle();
        ozetiYukle();
        return () => { aktif = false; };
    }, []);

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

    return (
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
                                            <button onClick={() => onOnizle(h.fis_fotograf_url)} style={{ color: 'var(--primary)', background: 'none', border: 'none', textDecoration: 'underline', cursor: 'pointer', padding: 0 }}>Görüntüle</button>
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
    );
}

export default HarcamalarSekmesi;
