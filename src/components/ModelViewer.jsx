import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Maximize2, Minimize2, Minus, Pause, Plus, RotateCcw, RotateCw, Tag } from 'lucide-react';
import {
  Box3, Color, DirectionalLight, Group, HemisphereLight, NeutralToneMapping, NoToneMapping,
  PerspectiveCamera, PMREMGenerator, Ray, Scene, Spherical, SRGBColorSpace, Vector3, WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/*
  Pemapar model 3D (.glb) yang boleh dipusing.
   - Model hanya dimuat turun bila pemapar hampir masuk skrin
   - Lukis semula hanya bila perlu, dan berhenti bila di luar skrin (jimat bateri)
   - Model diam sehingga pengguna menggerakkannya
   - Roda tetikus scroll laman; selepas model diklik, roda jadi zum sehingga kursor keluar
   - Klik kanan + seret (atau dua jari) untuk alih model
   - Resolusi turun sendiri semasa bergerak pada komputer perlahan, dan tajam semula bila berhenti
   - Di telefon: leret kiri/kanan untuk pusing, leret atas/bawah untuk scroll laman

  labels: [[nama, x, y, z], ...] nama tempat pada model, mengikut keutamaan. Nama yang
  bertindih dengan nama lain disembunyikan sehingga ada ruang.
  solids: [[x1, y1, z1, x2, y2, z2], ...] kotak yang melindungi nama tempat di belakangnya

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

export default function ModelViewer({ src, hdSrc, hdSize, poster, label, view, labels, solids, lit = false, className = '' }) {
  const box = useRef(null);
  const holder = useRef(null);
  const api = useRef(null);
  const pins = useRef([]);
  const bar = useRef(null);
  const [near, setNear] = useState(false);
  const [state, setState] = useState('idle'); // idle | loading | ready | error
  const [progress, setProgress] = useState(0);
  const [spin, setSpin] = useState(false);
  const [hd, setHd] = useState(false);
  const [names, setNames] = useState(true);
  const [full, setFull] = useState(false);

  // Muat bila hampir kelihatan
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.some((e) => e.isIntersecting) && setNear(true), { rootMargin: '300px' });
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
    const sharp = Math.min(window.devicePixelRatio || 1, 2);
    let ratio = sharp; // resolusi semasa bergerak
    renderer.setPixelRatio(sharp);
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
    controls.enablePan = true;
    controls.screenSpacePanning = false;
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
    let slow = 0;
    let idle = 0;
    const setRatio = (v) => {
      if (Math.abs(renderer.getPixelRatio() - v) > 0.01) renderer.setPixelRatio(v);
    };
    const reach = new Vector3();
    const at = new Vector3();
    const hit = new Vector3();
    const ray = new Ray();
    const boxes = (solids || []).map(([a, b, c, d, e, f]) => new Box3(new Vector3(a, b, c), new Vector3(d, e, f)));
    const hidden = () => {
      ray.origin.copy(camera.position);
      ray.direction.copy(at).sub(camera.position);
      const far = ray.direction.length() - 0.02;
      ray.direction.normalize();
      return boxes.some((b) => ray.intersectBox(b, hit) && hit.distanceTo(camera.position) < far);
    };
    // Letak nama tempat mengikut kamera; langkau yang bertindih atau di luar bingkai
    const place = () => {
      const { clientWidth: w, clientHeight: h } = el;
      const used = [];
      const floor = h - (bar.current?.offsetHeight || 0) - 24;
      pins.current.forEach((pin) => {
        if (!pin) return;
        at.set(+pin.dataset.x, +pin.dataset.y, +pin.dataset.z);
        const behind = hidden();
        at.project(camera);
        const x = ((at.x + 1) / 2) * w;
        const y = ((1 - at.y) / 2) * h;
        const half = pin.offsetWidth / 2 + 3;
        const box = [x - half, y - pin.offsetHeight - 3, x + half, y];
        const ok = !behind && at.z < 1 && box[0] > 0 && box[1] > 0 && box[2] < w && y < floor
          && !used.some((u) => box[0] < u[2] && box[2] > u[0] && box[1] < u[3] && box[3] > u[1]);
        if (ok) used.push(box);
        pin.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
        pin.style.opacity = ok ? 1 : 0;
      });
    };
    const loop = (now) => {
      raf = 0;
      if (!visible) return;
      const ms = now - last;
      const dt = Math.min(0.05, ms / 1000 || 0.016);
      last = now;
      // Tiga bingkai perlahan berturut-turut: turunkan resolusi semasa bergerak
      slow = ms > 45 ? slow + 1 : 0;
      if (slow >= 3 && ratio > 0.4) {
        ratio = Math.max(0.4, ratio * 0.7);
        slow = 0;
      }
      setRatio(ratio);
      if (controls.update(dt)) frames = 2;
      // Jangan biar model dialih keluar dari pandangan
      reach.copy(controls.target).sub(target);
      if (reach.length() > 0.9) {
        reach.setLength(0.9).add(target).sub(controls.target);
        controls.target.add(reach);
        camera.position.add(reach);
      }
      renderer.render(scene, camera);
      place();
      frames -= 1;
      // controls.update() mungkin sudah menjadualkan bingkai melalui need()
      if (raf) return;
      if (frames > 0 || controls.autoRotate) raf = requestAnimationFrame(loop);
      else if (ratio < sharp) {
        clearTimeout(idle);
        idle = setTimeout(() => {
          if (raf || !visible) return;
          setRatio(sharp);
          renderer.render(scene, camera);
        }, 250);
      }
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

    // Roda tetikus: zum selepas model diklik, dengan Ctrl/Cmd, atau dalam skrin penuh
    let engaged = false;
    const onDown = () => {
      engaged = true;
    };
    const onLeave = (e) => {
      if (!e.buttons) engaged = false;
    };
    const onWheel = (e) => {
      if (!engaged && !e.ctrlKey && !e.metaKey && !document.fullscreenElement) {
        e.stopImmediatePropagation();
        return;
      }
      e.preventDefault();
      e.stopImmediatePropagation();
      api.current?.zoom(Math.exp(Math.max(-120, Math.min(120, e.deltaY)) * 0.0015));
    };
    holder.current.addEventListener('wheel', onWheel, { capture: true, passive: false });
    holder.current.addEventListener('pointerdown', onDown, { capture: true });
    holder.current.addEventListener('pointerleave', onLeave);

    const resize = () => {
      if (!holder.current) return; // pengguna sudah keluar dari page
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

    const io = new IntersectionObserver((es) => {
      // Scroll laju boleh menghantar beberapa rekod serentak; yang terakhir ialah keadaan semasa
      visible = es[es.length - 1].isIntersecting;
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
      turn: (dx, dy) => {
        touched = true;
        const s = new Spherical().setFromVector3(camera.position.clone().sub(controls.target));
        s.theta += dx;
        s.phi = Math.min(view.maxPolar, Math.max(view.minPolar, s.phi + dy));
        camera.position.setFromSpherical(s).add(controls.target);
        controls.update();
        need();
      },
    };

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(idle);
      visible = false;
      ro.disconnect();
      io.disconnect();
      node.removeEventListener('wheel', onWheel, { capture: true });
      node.removeEventListener('pointerdown', onDown, { capture: true });
      node.removeEventListener('pointerleave', onLeave);
      controls.dispose();
      dispose(root);
      env?.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      el.remove();
      api.current = null;
    };
  }, [near, lit, label, view, solids]);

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

  useEffect(() => {
    if (names) api.current?.need();
  }, [names, state]);

  const btn =
    'inline-flex h-11 min-w-[44px] items-center justify-center gap-2 rounded-full border border-line bg-white/90 px-3 text-sm font-semibold text-royal backdrop-blur transition-colors hover:border-royal';
  const ready = state === 'ready';
  const arrows = [
    ['Pusing ke kiri', ChevronLeft, -0.3, 0],
    ['Pusing ke kanan', ChevronRight, 0.3, 0],
    ['Lihat dari atas', ChevronUp, 0, -0.18],
    ['Lihat dari sisi', ChevronDown, 0, 0.18],
  ];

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
      {ready && labels && names && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {labels.map(([name, x, y, z], i) => (
            <div
              key={name}
              ref={(n) => { pins.current[i] = n; }}
              data-x={x}
              data-y={y}
              data-z={z}
              className="absolute left-0 top-0 flex flex-col items-center opacity-0 transition-opacity duration-200"
            >
              <span className="whitespace-nowrap rounded-full bg-royal-deep px-2.5 py-1 text-xs font-semibold text-white md:px-3 md:py-1.5 md:text-[13px]">{name}</span>
              <span className="h-5 w-px bg-royal-deep md:h-7" />
              <span className="-mb-1 -mt-1 h-2 w-2 rounded-full bg-gold ring-2 ring-royal-deep" />
            </div>
          ))}
        </div>
      )}
      {ready && (
        <div ref={bar} className="absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-center gap-2 md:inset-x-5 md:bottom-5 md:justify-between">
          <div className="flex gap-2">
            <button type="button" onClick={() => setSpin((v) => !v)} className={btn} aria-label={spin ? 'Hentikan pusingan' : 'Pusing automatik'}>
              {spin ? <Pause size={18} /> : <RotateCw size={18} />}
              <span className="hidden sm:inline">{spin ? 'Henti' : 'Pusing'}</span>
            </button>
            <button type="button" onClick={() => api.current?.home()} className={btn} aria-label="Kembali ke paparan asal">
              <RotateCcw size={18} />
              <span className="hidden sm:inline">Set semula</span>
            </button>
            {labels && (
              <button type="button" onClick={() => setNames((v) => !v)} aria-pressed={names} aria-label="Nama tempat" className={`${btn} ${names ? '!bg-royal !text-white' : ''}`}>
                <Tag size={18} />
                <span className="hidden sm:inline">Nama</span>
              </button>
            )}
          </div>
          <div className="flex gap-1.5">
            {arrows.map(([name, Icon, dx, dy]) => (
              <button key={name} type="button" onClick={() => { setSpin(false); api.current?.turn(dx, dy); }} className={btn} aria-label={name} title={name}>
                <Icon size={18} />
              </button>
            ))}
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
