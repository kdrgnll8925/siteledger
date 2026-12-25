import { useState } from 'react';
import Layout from '../components/Layout';
import DosyaOnizleme from '../components/DosyaOnizleme';
import { Clock, Building2, Wallet, Receipt, UserCog, Split, History } from 'lucide-react';
import BekleyenOdemelerSekmesi from './gorevli/BekleyenOdemelerSekmesi';
import BloklarSekmesi from './gorevli/BloklarSekmesi';
import AidatTutarlariSekmesi from './gorevli/AidatTutarlariSekmesi';
import OrtakGiderlerSekmesi from './gorevli/OrtakGiderlerSekmesi';
import HarcamalarSekmesi from './gorevli/HarcamalarSekmesi';
import KullanicilarSekmesi from './gorevli/KullanicilarSekmesi';
import IslemGecmisiSekmesi from './gorevli/IslemGecmisiSekmesi';

function GorevliPaneli() {
    const [aktifSekme, setAktifSekme] = useState('odemeler');
    const [onizlemeUrl, setOnizlemeUrl] = useState(null);

    const menuOgeleri = [
        { key: 'odemeler', label: 'Bekleyen Ödemeler', icon: Clock },
        { key: 'bloklar-daireler', label: 'Bloklar ve Daireler', icon: Building2 },
        { key: 'aidat', label: 'Aidat Tutarları', icon: Wallet },
        { key: 'ek-giderler', label: 'Ortak Giderler', icon: Split },
        { key: 'harcamalar', label: 'Harcamalar', icon: Receipt },
        { key: 'kullanicilar', label: 'Kullanıcılar', icon: UserCog },
        { key: 'islem-gecmisi', label: 'İşlem Geçmişi', icon: History },
    ];

    return (
        <Layout menuOgeleri={menuOgeleri} aktifSekme={aktifSekme} setAktifSekme={setAktifSekme}>
            {aktifSekme === 'odemeler' && (
                <BekleyenOdemelerSekmesi onOnizle={setOnizlemeUrl} />
            )}

            {aktifSekme === 'bloklar-daireler' && (
                <BloklarSekmesi />
            )}

            {aktifSekme === 'aidat' && (
                <AidatTutarlariSekmesi />
            )}

            {aktifSekme === 'ek-giderler' && (
                <OrtakGiderlerSekmesi onOnizle={setOnizlemeUrl} />
            )}

            {aktifSekme === 'harcamalar' && (
                <HarcamalarSekmesi onOnizle={setOnizlemeUrl} />
            )}

            {aktifSekme === 'kullanicilar' && (
                <KullanicilarSekmesi />
            )}

            {aktifSekme === 'islem-gecmisi' && (
                <IslemGecmisiSekmesi />
            )}

            <DosyaOnizleme url={onizlemeUrl} onKapat={() => setOnizlemeUrl(null)} />
        </Layout>
    );
}

export default GorevliPaneli;
