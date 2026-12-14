import axios from 'axios';

// Backend, sayfanın açıldığı bilgisayarda 5000 portunda çalışır.
// Böylece hem bilgisayardan (localhost) hem aynı ağdaki telefondan çalışır.
export const SUNUCU_ADRESI = `http://${window.location.hostname}:5000`;

const api = axios.create({
  baseURL: `${SUNUCU_ADRESI}/api`,
});

// Her istekte, eğer localStorage'da token varsa otomatik olarak ekle
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;