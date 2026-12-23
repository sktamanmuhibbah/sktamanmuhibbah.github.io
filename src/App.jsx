import { lazy, Suspense } from 'react';
import { HashRouter, Routes, Route, Outlet } from 'react-router-dom';
import { SiteDataProvider } from './lib/data';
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
import Contact from './components/Contact';
import Footer from './components/Footer';
import ScrollFx from './components/ScrollFx';

// Panel admin dimuat berasingan supaya laman awam kekal ringan
const AdminApp = lazy(() => import('./admin/AdminApp'));
const NewsDetail = lazy(() => import('./components/NewsDetail'));
const Gallery = lazy(() => import('./components/Gallery'));
// Three.js hanya dimuat pada page ini
const School3D = lazy(() => import('./components/School3D'));

const PublicLayout = () => (
  <SiteDataProvider>
    <div className="site">
      <ScrollFx />
      <Header />
      <Outlet />
      <Footer />
    </div>
  </SiteDataProvider>
);

const Home = () => (
  <main>
    <Hero />
    <Stats />
    <Perutusan />
    <About />
    <Teachers />
    <News />
    <Activities />
    <SchoolCalendar />
    <FacebookFeed />
    <Contact />
  </main>
);

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="berita/:slug" element={<Suspense fallback={<div className="min-h-[70vh]" />}><NewsDetail /></Suspense>} />
          <Route path="galeri" element={<Suspense fallback={<div className="min-h-[70vh]" />}><Gallery /></Suspense>} />
          <Route path="sekolah-3d" element={<Suspense fallback={<div className="min-h-screen" />}><School3D /></Suspense>} />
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
    </HashRouter>
  );
}

export default App;
