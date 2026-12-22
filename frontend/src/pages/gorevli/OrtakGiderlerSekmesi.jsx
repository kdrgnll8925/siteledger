import React, { useState, useEffect } from 'react';
import api from '../../api/axios';

function OrtakGiderlerSekmesi({ onOnizle }) {
    const [ekGiderler, setEkGiderler] = useState([]);
    const [yeniEkGider, setYeniEkGider] = useState({ tarih: '', aciklama: '', toplam_tutar: '', fatura_url: '' });
    const [ekGiderDosya, setEkGiderDosya] = useState(null);
    const [ekGiderMesaj, setEkGiderMesaj] = useState({ tip: '', metin: '' });
    const [ekGiderYukleniyor, setEkGiderYukleniyor] = useState(false);

    const [detayGiderId, setDetayGiderId] = useState(null);
    const [detayVerisi, setDetayVerisi] = useState([]);
    const [ekGiderSilMesaj, setEkGiderSilMesaj] = useState({ tip: '', metin: '' });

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

    useEffect(() => {
        let aktif = true;
        const ekGiderleriYukle = async () => {
            try {
                const response = await api.get('/ek-giderler');
                if (aktif && response.data.basarili) {
                    setEkGiderler(response.data.veriler);
                }
            } catch (err) {
                console.error("Ek giderler getirilirken hata:", err);
            }
        };
        ekGiderleriYukle();
        return () => { aktif = false; };
    }, []);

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
            }
        } catch (err) {
            setEkGiderSilMesaj({ tip: 'hata', metin: err.response?.data?.hata || 'Silme işlemi sırasında hata oluştu.' });
            setTimeout(() => setEkGiderSilMesaj({ tip: '', metin: '' }), 3000);
        }
    };

    return (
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
                                                <button onClick={() => onOnizle(eg.fatura_url)} style={{ color: 'var(--primary)', background: 'none', border: 'none', textDecoration: 'underline', cursor: 'pointer', padding: 0, fontSize: '0.9rem' }}>Görüntüle</button>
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
    );
}

export default OrtakGiderlerSekmesi;
