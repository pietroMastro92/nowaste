import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import bottleImg from '../assets/bottle.png';
import hourglassImg from '../assets/hourglass.png';
import appleImg from '../assets/apple.png';
import breadImg from '../assets/bread.png';

const texturesSrc = [bottleImg, hourglassImg, appleImg, breadImg];

const IconBurst: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current) return;
    const mount = mountRef.current;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 1, 1000);
    camera.position.set(0, 0, 10);

    const ambient = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambient);

    const loader = new THREE.TextureLoader();
    const textures = texturesSrc.map(src => loader.load(src));

    const sprites: THREE.Sprite[] = [];
    const N = 36; // meno icone, più leggibile
    // distribuzione ad anelli per evitare affollamento
    for (let i = 0; i < N; i++) {
      const mat = new THREE.SpriteMaterial({
        map: textures[i % textures.length],
        transparent: true,
        opacity: 0.0,
        blending: THREE.NormalBlending,
        depthWrite: false,
        depthTest: true,
      });
      const sp = new THREE.Sprite(mat);
      (sp as any)._index = i;
      resetSprite(sp, true);
      scene.add(sp);
      sprites.push(sp);
    }

    // view bounds in world units (updated on resize)
    const bounds = { halfW: 5, halfH: 3.5 };

    function resetSprite(s: THREE.Sprite, spawn = false) {
      const i = (s as any)._index ?? 0;
      const ring = i % 2; // 2 anelli
      const baseR = 3.4 + ring * 1.6; // raggio in funzione dell'anello
      const jitterR = (Math.random() - 0.5) * 0.4;
      const r = baseR + jitterR;
      const a = (i / 36) * Math.PI * 2 + (Math.random() - 0.5) * 0.4; // angolo con jitter
      s.position.set(Math.cos(a) * r, Math.sin(a) * r * 0.7, (Math.random() - 0.5) * 1.2);
      s.scale.setScalar(0.001);
      (s.material as THREE.SpriteMaterial).rotation = Math.random() * Math.PI * 2;
      // dimensione massima più piccola del logo
      ;(s as any)._baseSize = 0.22 + Math.random() * 0.12; // 0.22–0.34
      (s as any)._life = spawn ? Math.random() * 0.6 : 0;
      (s as any)._ttl = 4.5 + Math.random() * 1.8; // seconds (più lento)
      // velocità iniziale verso l'esterno (più lenta)
      const outward = new THREE.Vector3(Math.cos(a), Math.sin(a) * 0.7, 0).multiplyScalar(0.025 + Math.random() * 0.01);
      (s as any)._vel = outward;
      (s as any)._angVel = (Math.random() < 0.5 ? -1 : 1) * (0.8 + Math.random() * 1.2); // rotazione più evidente (rad/s)
    }

    let raf = 0;
    let last = performance.now();
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const now = performance.now();
      const dt = (now - last) / 1000;
      last = now;

      // collisions O(N^2) semplice
      for (let i = 0; i < sprites.length; i++) {
        for (let j = i + 1; j < sprites.length; j++) {
          const a = sprites[i];
          const b = sprites[j];
          const ra = (a as any)._baseSize * 0.6;
          const rb = (b as any)._baseSize * 0.6;
          const delta = b.position.clone().sub(a.position);
          const dist = delta.length();
          const minDist = ra + rb;
          if (dist > 0 && dist < minDist) {
            const n = delta.multiplyScalar(1 / dist);
            const overlap = minDist - dist;
            a.position.add(n.clone().multiplyScalar(-overlap * 0.5));
            b.position.add(n.clone().multiplyScalar(overlap * 0.5));
            // scambio di velocità lungo normale (urto elastico semplice)
            const va = (a as any)._vel as THREE.Vector3;
            const vb = (b as any)._vel as THREE.Vector3;
            const vaN = n.clone().multiplyScalar(va.dot(n));
            const vbN = n.clone().multiplyScalar(vb.dot(n));
            (a as any)._vel = va.clone().sub(vaN).add(vbN).multiplyScalar(0.9); // smorza
            (b as any)._vel = vb.clone().sub(vbN).add(vaN).multiplyScalar(0.9);
          }
        }
      }

      sprites.forEach(s => {
        const life = (s as any)._life + dt;
        const ttl = (s as any)._ttl;
        (s as any)._life = life;
        const t = Math.min(life / ttl, 1);
        // ease-out con piccolo overshoot per effetto "pop"
        const easeOut = 1 - Math.pow(1 - Math.min(t / 0.45, 1), 3);
        const overshoot = t < 0.45 ? easeOut * 1.08 : (1 - t) / 0.55; // più soft
        const baseSize = (s as any)._baseSize;
        const size = baseSize * Math.max(0, Math.min(1, overshoot));
        s.scale.set(size, size, size);
        // opacità: piena per la parte centrale, fade in/out morbide
        const fadeIn = Math.min(t / 0.4, 1);
        const fadeOut = Math.min((1 - t) / 0.4, 1);
        (s.material as THREE.SpriteMaterial).opacity = Math.max(0, Math.min(0.9, fadeIn * fadeOut));
        // movimento con rimbalzo ai bordi
        s.position.add((s as any)._vel);
        if (s.position.x < -bounds.halfW || s.position.x > bounds.halfW) {
          (s as any)._vel.x *= -0.85; // rimbalzo con smorzamento
          s.position.x = THREE.MathUtils.clamp(s.position.x, -bounds.halfW, bounds.halfW);
        }
        if (s.position.y < -bounds.halfH || s.position.y > bounds.halfH) {
          (s as any)._vel.y *= -0.85;
          s.position.y = THREE.MathUtils.clamp(s.position.y, -bounds.halfH, bounds.halfH);
        }
        // smorzamento generale per movimenti più morbidi
        (s as any)._vel.multiplyScalar(0.985);
        (s.material as THREE.SpriteMaterial).rotation += (s as any)._angVel * dt;
        if (life > ttl) resetSprite(s);
      });

      renderer.render(scene, camera);
    };
    loop();

    function onResize() {
      if (!mount) return;
      const { clientWidth, clientHeight } = mount;
      camera.aspect = clientWidth / clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(clientWidth, clientHeight, false);
      const viewH = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
      const viewW = viewH * camera.aspect;
      bounds.halfW = viewW * 0.45; // lascia margini
      bounds.halfH = viewH * 0.45;
    }
    const ro = new ResizeObserver(onResize);
    ro.observe(mount);
    onResize();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mount.removeChild(renderer.domElement);
      renderer.dispose();
    };
  }, []);

  return <div ref={mountRef} className="absolute inset-0" />;
};

export default IconBurst;


