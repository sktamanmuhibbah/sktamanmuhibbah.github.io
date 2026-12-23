import { Suspense } from 'react';
import { HashRouter, Routes, Route, Outlet, Navigate, useLocation } from 'react-router-dom';
import { SiteDataProvider } from './lib/data';
import { lazyPage } from './lib/lazyPage';
import ErrorBoundary from './components/ErrorBoundary';
import Header from './components/Header';
import Hero from './components/Hero';
import About from './components/About';
import Teachers from './components/Teachers';
import Perutusan from './components/Perutusan';
import Stats from './components/Stats';
import News from './components/News';
import Activities from './components/Activities';
import SchoolCalendar from './components/SchoolCalendar';
import FacebookFeed from './components/FacebookFeed';
import TikTokFeed from './components/TikTokFeed';
import Contact from './components/Contact';
import Footer from './components/Footer';
import ScrollFx from './components/ScrollFx';

// Panel admin dimuat berasingan supaya laman awam kekal ringan
const AdminApp = lazyPage(() => import('./admin/AdminApp'));
const NewsDetail = lazyPage(() => import('./components/NewsDetail'));
const Gallery = lazyPage(() => import('./components/Gallery'));
// Three.js hanya dimuat pada page ini
const School3D = lazyPage(() => import('./components/School3D'));

const PublicLayout = () => {
  const { pathname } = useLocation();
  return (
    <SiteDataProvider>
      <div className="site">
        <ErrorBoundary silent><ScrollFx /></ErrorBoundary>
        <Header />
        <ErrorBoundary resetKey={pathname}><Outlet /></ErrorBoundary>
        <ErrorBoundary silent><Footer /></ErrorBoundary>
      </div>
    </SiteDataProvider>
  );
};

// Setiap bahagian dibalut berasingan: jika satu rosak, yang lain masih dipaparkan
const SECTIONS = [Hero, Stats, Perutusan, About, Teachers, News, Activities, SchoolCalendar, FacebookFeed, TikTokFeed, Contact];

const Home = () => (
  <main>
    {SECTIONS.map((Section, i) => (
      <ErrorBoundary key={i} silent><Section /></ErrorBoundary>
    ))}
  </main>
);

function App() {
  return (
    <HashRouter>
      <ErrorBoundary>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route index element={<Home />} />
            <Route path="berita/:slug" element={<Suspense fallback={<div className="min-h-[70vh]" />}><NewsDetail /></Suspense>} />
            <Route path="galeri" element={<Suspense fallback={<div className="min-h-[70vh]" />}><Gallery /></Suspense>} />
            <Route path="kenali-sktm" element={<Suspense fallback={<div className="min-h-screen" />}><School3D /></Suspense>} />
            {/* Nama lama page ini; kekalkan supaya pautan yang sudah dikongsi berfungsi */}
            <Route path="sekolah-3d" element={<Navigate to="/kenali-sktm" replace />} />
            <Route path="*" element={<Home />} />
          </Route>
          <Route
            path="admin/*"
            element={
              <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-muted">Memuatkan panel…</div>}>
                <AdminApp />
              </Suspense>
            }
          />
        </Routes>
      </ErrorBoundary>
    </HashRouter>
  );
}

export default App;
