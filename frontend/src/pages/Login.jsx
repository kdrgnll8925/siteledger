import { useState } from 'react';
import { Building2, Lock, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Login() {
  const [kullaniciAdi, setKullaniciAdi] = useState('');
  const [sifre, setSifre] = useState('');
  const [hata, setHata] = useState('');
  const { girisYap } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setHata('');

    try {
      const gelenKullanici = await girisYap(kullaniciAdi, sifre);

      if (gelenKullanici.rol === 'gorevli') {
        navigate('/gorevli');
      } else {
        navigate('/sakin');
      }
    } catch {
      setHata('Kullanıcı adı veya şifre hatalı.');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden', background: 'linear-gradient(135deg, #4338ca 0%, #6366f1 50%, #818cf8 100%)' }}>
      <div style={{
        backgroundColor: 'var(--card-bg)', borderRadius: 'var(--radius)', boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
        padding: '2.5rem', maxWidth: '380px', width: '100%', position: 'relative', zIndex: 1
      }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            width: '56px', height: '56px', backgroundColor: 'var(--primary)', borderRadius: 'var(--radius)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem'
          }}>
            <Building2 size={28} color="white" />
          </div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--text)' }}>Site Yönetimi</h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Hesabınıza giriş yapın</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1.1rem' }}>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.4rem' }}>Kullanıcı Adı</label>
            <div style={{ position: 'relative' }}>
              <User size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                value={kullaniciAdi}
                onChange={(e) => setKullaniciAdi(e.target.value)}
                style={{
                  width: '100%', padding: '0.7rem 0.85rem 0.7rem 2.6rem', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-sm)', fontSize: '0.95rem', boxSizing: 'border-box'
                }}
              />
            </div>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.4rem' }}>Şifre</label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="password"
                value={sifre}
                onChange={(e) => setSifre(e.target.value)}
                style={{
                  width: '100%', padding: '0.7rem 0.85rem 0.7rem 2.6rem', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-sm)', fontSize: '0.95rem', boxSizing: 'border-box'
                }}
              />
            </div>
          </div>

          {hata && (
            <div style={{
              backgroundColor: 'var(--danger-bg)', color: 'var(--danger)', padding: '0.65rem 0.85rem',
              borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', marginBottom: '1.1rem', fontWeight: 500
            }}>
              {hata}
            </div>
          )}

          <button
            type="submit"
            style={{
              width: '100%', padding: '0.75rem', backgroundColor: 'var(--primary)', color: 'white',
              border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '0.95rem', fontWeight: 600,
              cursor: 'pointer', boxShadow: '0 2px 8px rgba(99, 102, 241, 0.3)'
            }}
          >
            Giriş Yap
          </button>
        </form>
      </div>
    </div>
  );
}

export default Login;