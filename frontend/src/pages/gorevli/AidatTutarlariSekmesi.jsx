import { useState, useEffect } from 'react';
import api from '../../api/axios';

function AidatTutarlariSekmesi() {
    const [daireler, setDaireler] = useState([]);
    const [kullanicilar, setKullanicilar] = useState([]);
    const [aidatTutarlari, setAidatTutarlari] = useState({});
    const [aidatMesaj, setAidatMesaj] = useState({});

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
        let aktif = true;
        const daireleriYukle = async () => {
            try {
                const response = await api.get('/daireler');
                if (aktif && response.data.basarili) {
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

        const kullanicilariYukle = async () => {
            try {
                const response = await api.get('/kullanicilar');
                if (aktif && response.data.basarili) {
                    setKullanicilar(response.data.veriler);
                }
            } catch (err) {
                console.error("Kullanıcılar getirilirken hata:", err);
            }
        };

        daireleriYukle();
        kullanicilariYukle();
        return () => { aktif = false; };
    }, []);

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

    const doluDaireIdleri = new Set(
        kullanicilar.filter(k => k.rol === 'sakin' && k.daire_id).map(k => k.daire_id)
    );

    return (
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
    );
}

export default AidatTutarlariSekmesi;
