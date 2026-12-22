import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { CircleCheck } from 'lucide-react';

function BekleyenOdemelerSekmesi({ onOnizle }) {
    const [tumOdemeler, setTumOdemeler] = useState([]);
    const [ekGiderOdemeleri, setEkGiderOdemeleri] = useState([]);
    const [yukleniyor, setYukleniyor] = useState(true);
    const [hata, setHata] = useState('');
    const [odemeMesaj, setOdemeMesaj] = useState({ tip: '', metin: '' });
    const [ekGiderOdemeMesaj, setEkGiderOdemeMesaj] = useState({ tip: '', metin: '' });

    const odemeleriGetir = async () => {
        try {
            const response = await api.get('/odemeler/gorevli');
            if (response.data.basarili) {
                setTumOdemeler(response.data.veriler);
                setHata('');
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

    useEffect(() => {
        let aktif = true;
        const verileriYukle = async () => {
            try {
                const response = await api.get('/odemeler/gorevli');
                if (!aktif) return;
                if (response.data.basarili) {
                    setTumOdemeler(response.data.veriler);
                    setHata('');
                } else {
                    setHata('Veriler alınamadı.');
                }
            } catch (err) {
                console.error("Ödemeler getirilirken hata:", err);
                if (aktif) setHata('Veriler yüklenirken hata oluştu.');
            } finally {
                if (aktif) setYukleniyor(false);
            }
        };

        const ekGiderleriYukle = async () => {
            try {
                const response = await api.get('/ek-gider-odemeleri/gorevli');
                if (aktif && response.data.basarili) {
                    setEkGiderOdemeleri(response.data.veriler);
                }
            } catch (err) {
                console.error("Ek gider ödemeleri getirilirken hata:", err);
            }
        };

        verileriYukle();
        ekGiderleriYukle();
        return () => { aktif = false; };
    }, []);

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

    const ekGiderTalepOnayla = async (id) => {
        try {
            const response = await api.put(`/ek-gider-odemeleri/${id}/onayla`);
            if (response.data.basarili) {
                ekGiderOdemeleriGetir();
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

    const bekleyenAidatTalepleri = tumOdemeler
        .filter(odeme => odeme.durum === 'beklemede')
        .map(o => ({ ...o, tur: 'aidat', gosterilecekAciklama: `${o.yil}/${o.ay} Aidatı` }));

    const bekleyenEkGiderTalepleri = ekGiderOdemeleri
        .filter(o => o.durum === 'beklemede')
        .map(o => ({ ...o, tur: 'ek-gider', gosterilecekAciklama: o.gider_aciklamasi }));

    const tumBekleyenTalepler = [...bekleyenAidatTalepleri, ...bekleyenEkGiderTalepleri];

    return (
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
                                            <button onClick={() => onOnizle(odeme.dekont_url)} style={{ color: 'var(--primary)', background: 'none', border: 'none', textDecoration: 'underline', cursor: 'pointer', padding: 0 }}>Görüntüle</button>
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
    );
}

export default BekleyenOdemelerSekmesi;
