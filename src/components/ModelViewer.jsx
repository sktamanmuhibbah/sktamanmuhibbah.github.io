import { useCallback, useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, Minus, Pause, Plus, RotateCcw, RotateCw } from 'lucide-react';
import {
  Box3, Color, DirectionalLight, Group, HemisphereLight, NeutralToneMapping, NoToneMapping,
  PerspectiveCamera, PMREMGenerator, Scene, SRGBColorSpace, Vector3, WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { prefersReducedMotion } from '../lib/smooth';

/*
  Pemapar model 3D (.glb) yang boleh dipusing.
   - Model hanya dimuat turun bila pemapar hampir masuk skrin
   - Lukis semula hanya bila perlu, dan berhenti bila di luar skrin (jimat bateri)
   - Roda tetikus kekal untuk scroll laman; zum guna butang, cubit, atau Ctrl + roda
   - Di telefon: leret kiri/kanan untuk pusing, leret atas/bawah untuk scroll laman

  view: { dir: [x, y, z], fit, minPolar, maxPolar, minZoom, maxZoom, target: [x, y, z] }
*/

const dispose = (root) =>
  root?.traverse((o) => {
    o.geometry?.dispose();
    [].concat(o.material || []).forEach((m) => {
      m.map?.dispose();
      m.dispose();
    });
  });

export default function ModelViewer({ src, hdSrc, hdSize, poster, label, view, lit = false, className = '' }) {
  const box = useRef(null);
  const holder = useRef(null);
  const api = useRef(null);
  const [near, setNear] = useState(false);
  const [state, setState] = useState('idle'); // idle | loading | ready | error
  const [progress, setProgress] = useState(0);
  const [spin, setSpin] = useState(() => !prefersReducedMotion());
  const [hd, setHd] = useState(false);
  const [full, setFull] = useState(false);

  // Muat bila hampir kelihatan
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '300px' });
    io.observe(box.current);
    return () => io.disconnect();
  }, []);

  // Pentas 3D: dibina sekali sahaja
  useEffect(() => {
    if (!near) return undefined;
    let renderer;
    try {
      renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setState('error');
      return undefined;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = lit ? NeutralToneMapping : NoToneMapping;
    const el = renderer.domElement;
    el.className = 'absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing outline-none';
    el.tabIndex = 0;
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', label);
    holder.current.appendChild(el);

    const scene = new Scene();
    const camera = new PerspectiveCamera(32, 1, 0.1, 100);
    let env;
    if (lit) {
      const pm = new PMREMGenerator(renderer);
      env = pm.fromScene(new RoomEnvironment(), 0.04);
      pm.dispose();
      scene.environment = env.texture;
      scene.environmentIntensity = 0.55;
      const key = new DirectionalLight(new Color('#fff4e0'), 1.7);
      key.position.set(2, 3, 4);
      const back = new DirectionalLight(new Color('#e9e2ff'), 1.5);
      back.position.set(-2, 2, -4);
      scene.add(key, back, new HemisphereLight('#ffffff', '#6b5a8a', 0.5));
    }

    const controls = new OrbitControls(camera, el);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minPolarAngle = view.minPolar;
    controls.maxPolarAngle = view.maxPolar;
    controls.autoRotateSpeed = 0.9;
    controls.listenToKeyEvents(el);
    el.style.touchAction = 'pan-y';

    const root = new Group();
    scene.add(root);
    const target = new Vector3(...(view.target || [0, 0, 0]));
    const dir = new Vector3(...view.dir).normalize();
    let base = 5;

    const fit = () => {
      // Jarak supaya model muat dalam bingkai lebar dan juga bingkai telefon
      const v = (camera.fov * Math.PI) / 360;
      const h = Math.atan(Math.tan(v) * camera.aspect);
      base = Math.max(view.fit[0] / Math.sin(h), view.fit[1] / Math.sin(v));
      controls.minDistance = base * view.minZoom;
      controls.maxDistance = base * view.maxZoom;
    };
    let touched = false;
    const home = () => {
      touched = false;
      fit();
      controls.target.copy(target);
      camera.position.copy(target).addScaledVector(dir, base);
      controls.update();
      need();
    };

    let raf = 0;
    let visible = true;
    let frames = 0;
    let last = 0;
    const loop = (now) => {
      raf = 0;
      if (!visible) return;
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      if (controls.update(dt)) frames = 2;
      renderer.render(scene, camera);
      frames -= 1;
      if (frames > 0 || controls.autoRotate) raf = requestAnimationFrame(loop);
    };
    function need() {
      frames = 2;
      if (!raf && visible) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    }
    controls.addEventListener('change', need);
    controls.addEventListener('start', () => {
      touched = true;
      setSpin(false);
      need();
    });

    // Roda tetikus: zum hanya dengan Ctrl/Cmd atau dalam skrin penuh
    const onWheel = (e) => {
      if (e.ctrlKey || e.metaKey || document.fullscreenElement) e.stopPropagation();
      else e.stopImmediatePropagation();
    };
    holder.current.addEventListener('wheel', onWheel, { capture: true });

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = holder.current;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      if (touched) fit();
      else home();
      need();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(holder.current);
    resize();

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) need();
    });
    io.observe(holder.current);

    const node = holder.current;
    api.current = {
      renderer, root, controls, need, home,
      zoom: (k) => {
        touched = true;
        const d = camera.position.clone().sub(controls.target);
        d.setLength(Math.min(controls.maxDistance, Math.max(controls.minDistance, d.length() * k)));
        camera.position.copy(controls.target).add(d);
        controls.update();
        need();
      },
    };

    return () => {
      cancelAnimationFrame(raf);
      visible = false;
      ro.disconnect();
      io.disconnect();
      node.removeEventListener('wheel', onWheel, { capture: true });
      controls.dispose();
      dispose(root);
      env?.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      el.remove();
      api.current = null;
    };
  }, [near, lit, label, view]);

  // Muat model (versi web atau kualiti tinggi)
  const file = hd && hdSrc ? hdSrc : src;
  useEffect(() => {
    const a = api.current;
    if (!near || !a) return undefined;
    let live = true;
    setState('loading');
    setProgress(0);
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    loader.load(
      file,
      (g) => {
        if (!live) return dispose(g.scene);
        const b = new Box3().setFromObject(g.scene);
        const c = b.getCenter(new Vector3());
        const s = b.getSize(new Vector3());
        const k = 2 / Math.max(s.x, s.y, s.z);
        g.scene.scale.setScalar(k);
        g.scene.position.copy(c).multiplyScalar(-k);
        const max = a.renderer.capabilities.getMaxAnisotropy();
        g.scene.traverse((o) => {
          if (o.material?.map) o.material.map.anisotropy = Math.min(8, max);
        });
        [...a.root.children].forEach((o) => {
          a.root.remove(o);
          dispose(o);
        });
        a.root.add(g.scene);
        a.need();
        setState('ready');
        return undefined;
      },
      (e) => live && e.total && setProgress(Math.round((e.loaded / e.total) * 100)),
      () => live && setState('error'),
    );
    return () => {
      live = false;
    };
  }, [near, file]);

  useEffect(() => {
    if (!api.current) return;
    api.current.controls.autoRotate = spin && state === 'ready';
    api.current.need();
  }, [spin, state]);

  useEffect(() => {
    const on = () => setFull(document.fullscreenElement === box.current);
    document.addEventListener('fullscreenchange', on);
    return () => document.removeEventListener('fullscreenchange', on);
  }, []);
  const toggleFull = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen();
    else box.current.requestFullscreen?.();
  }, []);

  const btn =
    'inline-flex h-11 min-w-[44px] items-center justify-center gap-2 rounded-full border border-line bg-white/90 px-3 text-sm font-semibold text-royal backdrop-blur transition-colors hover:border-royal';
  const ready = state === 'ready';

  return (
    <div ref={box} className={`relative overflow-hidden ${className}`}>
      <div ref={holder} className="absolute inset-0" />
      {!ready && api.current?.root.children.length !== 1 && (
        <img src={poster} alt={label} className="pointer-events-none absolute inset-0 h-full w-full object-contain" />
      )}
      {state === 'loading' && (
        <p role="status" className="pointer-events-none absolute left-1/2 top-4 -translate-x-1/2 rounded-full bg-royal px-4 py-2 text-sm font-semibold text-white">
          Memuatkan model{progress ? ` ${progress}%` : ''}
        </p>
      )}
      {state === 'error' && (
        <p role="alert" className="absolute inset-x-4 bottom-4 rounded-2xl bg-white p-4 text-center text-sm text-ink shadow-soft">
          Model 3D tidak dapat dibuka pada peranti ini. Gambar model dipaparkan sebagai ganti.
        </p>
      )}
      {ready && (
        <div className="absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-center gap-2 md:inset-x-5 md:bottom-5 md:justify-between">
          <div className="flex gap-2">
            <button type="button" onClick={() => setSpin((v) => !v)} className={btn} aria-label={spin ? 'Hentikan pusingan' : 'Pusing automatik'}>
              {spin ? <Pause size={18} /> : <RotateCw size={18} />}
              <span className="hidden sm:inline">{spin ? 'Henti' : 'Pusing'}</span>
            </button>
            <button type="button" onClick={() => api.current?.home()} className={btn} aria-label="Kembali ke paparan asal">
              <RotateCcw size={18} />
              <span className="hidden sm:inline">Set semula</span>
            </button>
          </div>
          <div className="flex gap-2">
            {hdSrc && (
              <button type="button" onClick={() => setHd((v) => !v)} aria-pressed={hd} title={`Muat turun ${hdSize}`} className={`${btn} ${hd ? '!bg-royal !text-white' : ''}`}>
                HD <span className="hidden font-normal sm:inline">{hdSize}</span>
              </button>
            )}
            <button type="button" onClick={() => api.current?.zoom(1.25)} className={btn} aria-label="Zum keluar"><Minus size={18} /></button>
            <button type="button" onClick={() => api.current?.zoom(0.8)} className={btn} aria-label="Zum masuk"><Plus size={18} /></button>
            {document.fullscreenEnabled && (
              <button type="button" onClick={toggleFull} className={btn} aria-label={full ? 'Tutup skrin penuh' : 'Skrin penuh'}>
                {full ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
