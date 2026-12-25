import { useState, useEffect } from 'react';
import api from '../../api/axios';

// Veritabanındaki işlem tiplerinin ekranda görünen adları
const ISLEM_ADLARI = {
    ekleme: 'Ekleme',
    guncelleme: 'Güncelleme',
    onaylama: 'Onaylama',
    reddetme: 'Reddetme',
    silme: 'Silme',
};

// Tablo adlarının ekranda görünen adları
const TABLO_ADLARI = {
    aidat_odemeleri: 'Aidat ödemesi',
    ek_gider_odemeleri: 'Ortak gider ödemesi',
    ek_giderler: 'Ortak gider',
    ek_gelirler: 'Ek gelir',
    harcamalar: 'Harcama',
    daireler: 'Daire',
    kullanicilar: 'Kullanıcı',
};

const hucreStili = { padding: '0.85rem 1rem', fontSize: '0.9rem' };
const baslikStili = { padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' };

function IslemGecmisiSekmesi() {
    const [kayitlar, setKayitlar] = useState([]);
    const [hata, setHata] = useState('');

    // Sekme açıldığında son 200 işlemi bir kez çekiyoruz
    useEffect(() => {
        let aktif = true;
        const kayitlariYukle = async () => {
            try {
                const response = await api.get('/islem-gecmisi');
                if (aktif && response.data.basarili) {
                    setKayitlar(response.data.veriler);
                }
            } catch (err) {
                console.error("İşlem geçmişi getirilirken hata:", err);
                if (aktif) setHata('İşlem geçmişi yüklenemedi.');
            }
        };

        kayitlariYukle();
        return () => { aktif = false; };
    }, []);

    return (
        <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.5rem' }}>İşlem Geçmişi</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                Sistemde yapılan son 200 önemli işlem, en yenisi en üstte.
            </p>

            {hata && <p style={{ color: 'var(--danger)', marginBottom: '1rem' }}>{hata}</p>}

            <div style={{ backgroundColor: 'var(--card-bg)', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)', overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                        <tr style={{ backgroundColor: 'var(--bg)' }}>
                            <th style={baslikStili}>Tarih</th>
                            <th style={baslikStili}>Kullanıcı</th>
                            <th style={baslikStili}>İşlem</th>
                            <th style={baslikStili}>Kayıt</th>
                            <th style={baslikStili}>Detay</th>
                        </tr>
                    </thead>
                    <tbody>
                        {kayitlar.length === 0 ? (
                            <tr><td colSpan="5" style={{ padding: '1.25rem', textAlign: 'center', color: 'var(--text-muted)' }}>Henüz kayıtlı işlem yok.</td></tr>
                        ) : (
                            kayitlar.map(k => (
                                <tr key={k.id} style={{ borderTop: '1px solid var(--border)' }}>
                                    <td style={hucreStili}>{new Date(k.islem_tarihi).toLocaleString('tr-TR')}</td>
                                    <td style={hucreStili}>{k.kullanici_ad_soyad}</td>
                                    <td style={{ ...hucreStili, fontWeight: 600 }}>{ISLEM_ADLARI[k.islem_tipi] || k.islem_tipi}</td>
                                    <td style={hucreStili}>{TABLO_ADLARI[k.tablo_adi] || k.tablo_adi} #{k.kayit_id}</td>
                                    <td style={hucreStili}>{k.detay || '-'}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default IslemGecmisiSekmesi;
