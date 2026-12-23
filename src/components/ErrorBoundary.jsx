import { Component } from 'react';
import { fallbackProfile } from '../data/sampleData';

/*
  Tanpa ErrorBoundary, satu ralat kecil menjadikan seluruh laman putih kosong.
   - silent: sembunyikan bahagian yang rosak sahaja, bahagian lain terus dipaparkan
   - resetKey: cuba papar semula bila nilai ini bertukar (contoh: pengguna buka page lain)
*/
export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.error('[SKTM]', error);
  }

  componentDidUpdate(prev) {
    if (this.state.failed && prev.resetKey !== this.props.resetKey) this.setState({ failed: false });
  }

  render() {
    if (!this.state.failed) return this.props.children;
    if (this.props.silent) return null;
    return (
      <main role="alert" className="flex min-h-[70vh] items-center justify-center bg-white px-4 pt-16">
        <div className="max-w-md text-center">
          <h1 className="text-2xl font-semibold text-ink">Halaman ini gagal dibuka</h1>
          <p className="mt-3 text-muted">
            Muat semula halaman untuk cuba lagi. Jika masih gagal, hubungi pejabat sekolah di {fallbackProfile.phone}.
          </p>
          <button type="button" className="btn-royal mt-6" onClick={() => window.location.reload()}>
            Muat semula
          </button>
        </div>
      </main>
    );
  }
}
