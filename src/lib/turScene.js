// Pentas 3D untuk lawatan di banner. Dimuat berasingan (dynamic import) supaya
// Three.js tidak membebankan laman utama sebelum ia diperlukan.
import { Box3, NoToneMapping, PerspectiveCamera, Scene, SRGBColorSpace, Vector3, WebGLRenderer } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { tur, turMula } from '../data/tur';

const RAD = Math.PI / 180;
const FOV = 32;
const mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);
const LEBAR = 1.02; // lebar bangunan pada sudut mula, dalam unit model

/*
  pos: 0 = sudut video drone, 1 = hentian pertama, 2 = hentian kedua ...
  Kamera bergerak pada separuh pertama setiap langkah, kemudian berhenti
  sekejap supaya pelawat sempat membaca.
*/
function camAt(pos, cams) {
  const i = Math.min(cams.length - 2, Math.max(0, Math.floor(pos)));
  const t = ease(Math.min(1, Math.max(0, (pos - i) / 0.55)));
  const a = cams[i];
  const b = cams[i + 1];
  const c = { at: a.at.map((v, k) => mix(v, b.at[k], t)) };
  ['az', 'el', 'd', 'sx', 'sy'].forEach((k) => {
    c[k] = mix(a[k], b[k], t);
  });
  return c;
}

export function createTurScene(holder, { src, labels, onReady, onError }) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  const sharp = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2);
  let ratio = sharp;
  renderer.setPixelRatio(sharp);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NoToneMapping;
  renderer.domElement.className = 'absolute inset-0 h-full w-full';
  holder.appendChild(renderer.domElement);

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.05, 50);
  const tan = Math.tan((FOV * RAD) / 2);
  const at = new Vector3();
  const v = new Vector3();
  let W = 1;
  let H = 1;
  let cams = null;
  let mula = { f: 0.8, x: 0.5, y: 0.45, el: 24 };
  let want = 0;
  let now = null;
  let on = false;
  let ready = false;
  let dead = false;
  let raf = 0;
  let last = 0;
  let slow = 0;

  const plan = () => {
    const wide = W >= 768;
    const k = 2 * tan * (W / H);
    cams = [
      { ...turMula, el: mula.el, d: LEBAR / mula.f / k, sx: mula.x - 0.5, sy: mula.y - 0.5 },
      ...tur.map(({ cam }) => {
        // Kapsyen di kiri (komputer) atau di bawah (telefon), jadi model dialih ke ruang kosong
        const w = cam.w * (wide ? 1.3 : 1);
        return { ...cam, d: Math.max(w / k, (w * 0.52) / (2 * tan)), sx: wide ? 0.13 : 0, sy: wide ? 0 : -0.12 };
      }),
    ];
  };

  const draw = () => {
    if (!cams) plan();
    const c = camAt(now, cams);
    const { d } = c;
    at.set(...c.at);
    camera.position.set(
      at.x + d * Math.cos(c.el * RAD) * Math.sin(c.az * RAD),
      at.y + d * Math.sin(c.el * RAD),
      at.z + d * Math.cos(c.el * RAD) * Math.cos(c.az * RAD),
    );
    camera.lookAt(at);
    camera.setViewOffset(W, H, -c.sx * W, -c.sy * H, W, H);
    camera.updateMatrixWorld();
    renderer.render(scene, camera);
    labels().forEach((el) => {
      if (!el) return;
      v.set(+el.dataset.x, +el.dataset.y, +el.dataset.z).project(camera);
      el.style.transform = `translate3d(${((v.x + 1) / 2) * W}px, ${((1 - v.y) / 2) * H}px, 0)`;
    });
  };

  const loop = (t) => {
    raf = 0;
    if (!on || !ready || dead) return;
    const ms = t - last;
    last = t;
    // Peranti perlahan: turunkan resolusi sedikit demi sedikit
    slow = ms > 45 && ms < 500 ? slow + 1 : 0;
    if (slow >= 4 && ratio > 0.6) {
      ratio = Math.max(0.6, ratio * 0.75);
      renderer.setPixelRatio(ratio);
      slow = 0;
    }
    now += (want - now) * Math.min(1, Math.max(ms, 8) / 110);
    if (Math.abs(want - now) < 0.0005) now = want;
    draw();
    if (now !== want) raf = requestAnimationFrame(loop);
  };
  const need = () => {
    if (raf || !on || !ready || dead) return;
    last = performance.now();
    raf = requestAnimationFrame(loop);
  };

  const ro = new ResizeObserver(() => {
    W = holder.clientWidth || 1;
    H = holder.clientHeight || 1;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    plan();
    if (ready && on) draw();
  });
  ro.observe(holder);

  const free = (root) =>
    root.traverse((o) => {
      o.geometry?.dispose();
      [].concat(o.material || []).forEach((m) => {
        m.map?.dispose();
        m.dispose();
      });
    });

  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  loader.load(
    src,
    ({ scene: g }) => {
      if (dead) return free(g);
      const b = new Box3().setFromObject(g);
      const s = b.getSize(new Vector3());
      const k = 2 / Math.max(s.x, s.y, s.z);
      g.scale.setScalar(k);
      g.position.copy(b.getCenter(new Vector3())).multiplyScalar(-k);
      g.traverse((o) => {
        if (o.material?.map) o.material.map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      });
      scene.add(g);
      ready = true;
      now = want;
      draw();
      need();
      onReady();
      return undefined;
    },
    undefined,
    () => !dead && onError(),
  );

  return {
    // Kedudukan bangunan dalam video: f = lebar, x/y = tengah (pecahan skrin), el = sudut
    start(m) {
      mula = m;
      cams = null;
    },
    // active: jangan lukis apa-apa semasa video masih menutup model (jimat bateri)
    set(pos, active) {
      want = pos;
      if (now === null || !on) now = pos;
      on = active;
      need();
    },
    dispose() {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      free(scene);
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
