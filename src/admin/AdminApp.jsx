import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { AuthProvider, useAuth } from './auth';
import { ToastProvider } from './ui';
import Login from './Login';
import SetPassword from './SetPassword';
import Layout from './Layout';
import Dashboard from './Dashboard';
import CrudPage from './CrudPage';
import ProfilePage from './ProfilePage';
import Messages from './Messages';
import Users from './Users';
import { ACTIVITIES, CALENDAR, GALLERY, NEWS, STAFF } from './config';

// Pengawal di frontend hanya untuk UX. Keselamatan sebenar = RLS di Supabase.
function RequireAuth({ children, superOnly = false }) {
  const { session, profile, loading, isSuper } = useAuth();
  const location = useLocation();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-muted">
        <Loader2 className="animate-spin" />
      </div>
    );
  }
  if (!session || !profile?.is_active) return <Navigate to="/admin/login" replace state={{ from: location }} />;
  if (superOnly && !isSuper) return <Navigate to="/admin" replace />;
  return children;
}

// GitHub Pages tidak menyokong header anti-iframe, jadi panel admin menolak
// dipaparkan di dalam laman lain (elak clickjacking).
const dalamBingkai = window.top !== window.self;

export default function AdminApp() {
  if (dalamBingkai) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 text-center">
        <a href={window.location.href} target="_blank" rel="noopener noreferrer" className="text-primary underline">
          Buka panel admin di tab baharu
        </a>
      </div>
    );
  }
  return (
    <AuthProvider>
      <ToastProvider>
        <Routes>
          <Route path="login" element={<Login />} />
          <Route path="kata-laluan" element={<SetPassword />} />
          <Route
            element={
              <RequireAuth>
                <Layout />
              </RequireAuth>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="berita" element={<CrudPage key="news" config={NEWS} />} />
            <Route path="aktiviti" element={<CrudPage key="act" config={ACTIVITIES} />} />
            <Route path="galeri" element={<CrudPage key="gal" config={GALLERY} />} />
            <Route path="takwim" element={<CrudPage key="cal" config={CALENDAR} />} />
            {/* Jadual staff hanya boleh ditulis oleh super admin (RLS) */}
            <Route path="guru" element={<RequireAuth superOnly><CrudPage key="staff" config={STAFF} /></RequireAuth>} />
            <Route path="profil" element={<RequireAuth superOnly><ProfilePage /></RequireAuth>} />
            <Route path="mesej" element={<RequireAuth superOnly><Messages /></RequireAuth>} />
            <Route path="pengguna" element={<RequireAuth superOnly><Users /></RequireAuth>} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Route>
        </Routes>
      </ToastProvider>
    </AuthProvider>
  );
}
