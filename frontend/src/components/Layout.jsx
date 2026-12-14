import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Menu, X, LogOut } from 'lucide-react';

function Layout({ menuOgeleri, aktifSekme, setAktifSekme, children }) {
  const { kullanici, cikisYap } = useAuth();
  const [mobilMenuAcik, setMobilMenuAcik] = useState(false);

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--bg)' }}>
      {/* Mobil menü açma butonu */}
      <button
        onClick={() => setMobilMenuAcik(!mobilMenuAcik)}
        style={{
          display: 'none',
          position: 'fixed', top: '1rem', left: '1rem', zIndex: 100,
          background: 'var(--card-bg)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-sm)', padding: '0.5rem', boxShadow: 'var(--shadow)'
        }}
        className="mobil-menu-buton"
      >
        {mobilMenuAcik ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Sidebar */}
      <aside
        className={`sidebar ${mobilMenuAcik ? 'sidebar-acik' : ''}`}
        style={{
          width: '260px', backgroundColor: 'var(--card-bg)', borderRight: '1px solid var(--border)',
          display: 'flex', flexDirection: 'column', padding: '1.5rem 1rem', position: 'sticky', top: 0, height: '100vh'
        }}
      >
        <div style={{ padding: '0 0.5rem 1.5rem', borderBottom: '1px solid var(--border)', marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--primary-dark)' }}>🏢 Site Yönetimi</h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{kullanici?.ad_soyad}</p>
        </div>

        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          {menuOgeleri.map(oge => (
            <button
              key={oge.key}
              onClick={() => { setAktifSekme(oge.key); setMobilMenuAcik(false); }}
              style={{
                display: 'flex', alignItems: 'center', gap: '0.75rem',
                padding: '0.65rem 0.75rem', borderRadius: 'var(--radius-sm)', border: 'none',
                backgroundColor: aktifSekme === oge.key ? 'var(--primary-light)' : 'transparent',
                color: aktifSekme === oge.key ? 'var(--primary-dark)' : 'var(--text)',
                fontWeight: aktifSekme === oge.key ? 600 : 400,
                fontSize: '0.9rem', textAlign: 'left', transition: 'background-color 0.15s'
              }}
            >
              <oge.icon size={18} />
              {oge.label}
            </button>
          ))}
        </nav>

        <button
          onClick={cikisYap}
          style={{
            display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.65rem 0.75rem',
            borderRadius: 'var(--radius-sm)', border: 'none', backgroundColor: 'var(--danger-bg)',
            color: 'var(--danger)', fontWeight: 500, fontSize: '0.9rem', marginTop: '1rem'
          }}
        >
          <LogOut size={18} />
          Çıkış Yap
        </button>
      </aside>

      {/* İçerik alanı */}
      <main style={{ flex: 1, padding: '2rem', maxWidth: '100%', overflow: 'auto' }}>
        {children}
      </main>
    </div>
  );
}

export default Layout;
