const jwt = require('jsonwebtoken');

// Herhangi bir giriş yapmış kullanıcı için: token geçerli mi kontrol eder
function tokenDogrula(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // "Bearer TOKEN" formatından TOKEN'ı ayıklar

    if (!token) {
        return res.status(401).json({ basarili: false, hata: 'Token bulunamadı, giriş yapmalısınız' });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, kullanici) => {
        if (err) {
            return res.status(403).json({ basarili: false, hata: 'Token geçersiz veya süresi dolmuş' });
        }
        req.kullanici = kullanici; // token içindeki bilgiyi (id, rol, daire_id) isteğe ekliyoruz
        next();
    });
}

// Sadece görevli rolündeki kullanıcılar için
function sadeceGorevli(req, res, next) {
    if (req.kullanici.rol !== 'gorevli') {
        return res.status(403).json({ basarili: false, hata: 'Bu işlem için görevli yetkisi gerekli' });
    }
    next();
}

module.exports = { tokenDogrula, sadeceGorevli };