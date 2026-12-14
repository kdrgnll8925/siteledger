import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import GorevliPaneli from './pages/GorevliPaneli';
import SakinPaneli from './pages/SakinPaneli';

// Giriş yapılmadıysa login'e yönlendiren koruma katmanı
function KorumaliRota({ children, gerekliRol }) {
  const { kullanici } = useAuth();

  if (!kullanici) {
    return <Navigate to="/login" />;
  }

  if (gerekliRol && kullanici.rol !== gerekliRol) {
    return <Navigate to={kullanici.rol === 'gorevli' ? '/gorevli' : '/sakin'} />;
  }

  return children;
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/gorevli"
            element={
              <KorumaliRota gerekliRol="gorevli">
                <GorevliPaneli />
              </KorumaliRota>
            }
          />
          <Route
            path="/sakin"
            element={
              <KorumaliRota gerekliRol="sakin">
                <SakinPaneli />
              </KorumaliRota>
            }
          />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;