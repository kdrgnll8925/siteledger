import { createContext, useContext, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Sayfa yenilenince kaybolmasın diye, başlangıç değerini localStorage'dan okuyoruz
  const [kullanici, setKullanici] = useState(() => {
    const kayitliKullanici = localStorage.getItem('kullanici');
    return kayitliKullanici ? JSON.parse(kayitliKullanici) : null;
  });

  const girisYap = async (kullanici_adi, sifre) => {
    const cevap = await api.post('/login', { kullanici_adi, sifre });
    const { token, kullanici: gelenKullanici } = cevap.data;

    localStorage.setItem('token', token);
    localStorage.setItem('kullanici', JSON.stringify(gelenKullanici));
    setKullanici(gelenKullanici);

    return gelenKullanici;
  };

  const cikisYap = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('kullanici');
    setKullanici(null);
  };

  return (
    <AuthContext.Provider value={{ kullanici, girisYap, cikisYap }}>
      {children}
    </AuthContext.Provider>
  );
}

// Diğer bileşenlerin kolayca "kim giriş yaptı" bilgisine erişmesi için kısayol
export function useAuth() {
  return useContext(AuthContext);
}