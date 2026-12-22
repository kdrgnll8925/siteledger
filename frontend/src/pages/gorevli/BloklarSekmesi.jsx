import { useState, useEffect } from 'react';
import api from '../../api/axios';

function BloklarSekmesi() {
    const [bloklar, setBloklar] = useState([]);
    const [yeniBlokAdi, setYeniBlokAdi] = useState('');
    const [yeniDaire, setYeniDaire] = useState({ blok_id: '', daire_no: '', kat: '' });
    const [blokMesaj, setBlokMesaj] = useState({ tip: '', metin: '' });
    const [daireMesaj, setDaireMesaj] = useState({ tip: '', metin: '' });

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

    useEffect(() => {
        let aktif = true;
        const bloklariYukle = async () => {
            try {
                const response = await api.get('/bloklar');
                if (aktif && response.data.basarili) {
                    setBloklar(response.data.veriler);
                }
            } catch (err) {
                console.error("Bloklar getirilirken hata:", err);
            }
        };
        bloklariYukle();
        return () => { aktif = false; };
    }, []);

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
                setTimeout(() => setDaireMesaj({ tip: '', metin: '' }), 3000);
            }
        } catch (err) {
            setDaireMesaj({ tip: 'hata', metin: err.response?.data?.hata || 'Daire eklenemedi.' });
            setTimeout(() => setDaireMesaj({ tip: '', metin: '' }), 3000);
        }
    };

    return (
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
    );
}

export default BloklarSekmesi;
