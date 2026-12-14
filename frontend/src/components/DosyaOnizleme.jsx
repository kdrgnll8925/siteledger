import { X, Download } from 'lucide-react';
import { SUNUCU_ADRESI } from '../api/axios';

function DosyaOnizleme({ url, onKapat }) {
  if (!url) return null;

  const tamUrl = `${SUNUCU_ADRESI}${url}`;
  const pdfMi = url.toLowerCase().endsWith('.pdf');

  const indir = async () => {
    try {
      const response = await fetch(tamUrl);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = url.split('/').pop(); // dosya adını URL'den al
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error('İndirme hatası:', err);
    }
  };

  return (
    <div
      onClick={onKapat}
      style={{
        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 2000, padding: '2rem'
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: 'var(--card-bg)', borderRadius: 'var(--radius)', padding: '1rem',
          maxWidth: '700px', width: '100%', maxHeight: '85vh', display: 'flex', flexDirection: 'column'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginBottom: '0.75rem' }}>
          <button
            onClick={indir}
            style={{
              display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.4rem 0.75rem',
              backgroundColor: 'var(--primary-light)', color: 'var(--primary-dark)', borderRadius: 'var(--radius-sm)',
              fontSize: '0.85rem', fontWeight: 600, border: 'none', cursor: 'pointer'
            }}
          >
            <Download size={16} /> İndir
          </button>
          <button
            onClick={onKapat}
            style={{ padding: '0.4rem', background: 'var(--bg)', border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer' }}
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ overflow: 'auto', flex: 1, display: 'flex', justifyContent: 'center' }}>
          {pdfMi ? (
            <iframe src={tamUrl} title="Dosya Önizleme" style={{ width: '100%', height: '75vh', border: 'none' }} />
          ) : (
            <img src={tamUrl} alt="Dekont/Fiş" style={{ maxWidth: '100%', maxHeight: '75vh', objectFit: 'contain', borderRadius: 'var(--radius-sm)' }} />
          )}
        </div>
      </div>
    </div>
  );
}

export default DosyaOnizleme;
