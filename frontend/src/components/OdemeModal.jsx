import { useState } from 'react';
import { X, Upload, FileText } from 'lucide-react';
import api from '../api/axios';

function OdemeModal({ borc, onKapat, onBasarili }) {
  const [aciklama, setAciklama] = useState('');
  const [dosya, setDosya] = useState(null);
  const [yukleniyor, setYukleniyor] = useState(false);
  const [hata, setHata] = useState('');

  const gonder = async () => {
    setYukleniyor(true);
    setHata('');
    try {
      let dekontUrl = null;

      if (dosya) {
        const formData = new FormData();
        formData.append('dosya', dosya);
        const uploadRes = await api.post('/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        if (uploadRes.data.basarili) {
          dekontUrl = uploadRes.data.url;
        }
      }

      const response = await api.post('/odemeler', {
        donem_id: borc.donem_id,
        odenen_tutar: borc.kalan_borc,
        aciklama: aciklama,
        dekont_url: dekontUrl
      });

      if (response.data.basarili) {
        onBasarili();
      }
    } catch (err) {
      setHata(err.response?.data?.hata || 'Ödeme talebi gönderilemedi.');
    } finally {
      setYukleniyor(false);
    }
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
    }}>
      <div style={{
        backgroundColor: 'var(--card-bg)', borderRadius: 'var(--radius)', padding: '1.75rem',
        maxWidth: '420px', width: '90%', boxShadow: 'var(--shadow)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Ödeme Bildir</h3>
          <button onClick={onKapat} style={{ background: 'none', border: 'none', padding: '0.25rem' }}>
            <X size={20} />
          </button>
        </div>

        <div style={{ backgroundColor: 'var(--primary-light)', padding: '0.75rem', borderRadius: 'var(--radius-sm)', marginBottom: '1.25rem' }}>
          <p style={{ fontSize: '0.9rem' }}><strong>Dönem:</strong> {borc.yil}/{borc.ay}</p>
          <p style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--primary-dark)' }}>{borc.kalan_borc} TL</p>
        </div>

        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.4rem' }}>Açıklama (opsiyonel)</label>
        <textarea
          value={aciklama}
          onChange={(e) => setAciklama(e.target.value)}
          placeholder="Örn: Ziraat Bankası'ndan havale ile gönderdim"
          rows={3}
          style={{ width: '100%', padding: '0.6rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', fontFamily: 'inherit', resize: 'vertical' }}
        />

        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.4rem' }}>Dekont (opsiyonel)</label>
        <label style={{
          display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem',
          border: '1.5px dashed var(--border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', marginBottom: '1.25rem'
        }}>
          {dosya ? <FileText size={18} color="var(--primary)" /> : <Upload size={18} color="var(--text-muted)" />}
          <span style={{ fontSize: '0.85rem', color: dosya ? 'var(--text)' : 'var(--text-muted)' }}>
            {dosya ? dosya.name : 'Resim veya PDF seçin'}
          </span>
          <input
            type="file"
            accept="image/*,application/pdf"
            onChange={(e) => setDosya(e.target.files[0])}
            style={{ display: 'none' }}
          />
        </label>

        {hata && <p style={{ color: 'var(--danger)', fontSize: '0.85rem', marginBottom: '1rem' }}>{hata}</p>}

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button
            onClick={onKapat}
            style={{ flex: 1, padding: '0.65rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', backgroundColor: 'white' }}
          >
            Vazgeç
          </button>
          <button
            onClick={gonder}
            disabled={yukleniyor}
            style={{ flex: 1, padding: '0.65rem', borderRadius: 'var(--radius-sm)', border: 'none', backgroundColor: 'var(--primary)', color: 'white', fontWeight: 600 }}
          >
            {yukleniyor ? 'Gönderiliyor...' : 'Talebi Gönder'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default OdemeModal;
