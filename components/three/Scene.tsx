'use client';

/*
 * Kanvas 3D (React Three Fiber). Kamera tidak dikendalikan React, melainkan
 * dibaca dari sceneStore setiap frame, sehingga scroll tidak memicu render ulang.
 */
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { CAM_KEYS, lensFor, markSceneReady, sceneStore, type CamKF } from '@/lib/sceneStore';
import { createCampus, type Campus } from './campus/campus';

const DEG = Math.PI / 180;

const pointer = { x: 0, y: 0, sx: 0, sy: 0 };

function Rig({ campus }: { campus: Campus }) {
  const camera = useThree(s => s.camera) as THREE.PerspectiveCamera;
  const size = useThree(s => s.size);
  const gl = useThree(s => s.gl);
  const setFrameloop = useThree(s => s.setFrameloop);

  const cam = useRef<CamKF>({ ...sceneStore.camGoal });
  const rMul = useRef(1);
  const time = useRef(0);
  const frames = useRef(0);
  const shadowHold = useRef(3);
  const glow = useRef({ col: new THREE.Color('#ffffff'), goal: new THREE.Color('#ffffff'), amt: 0 });
  const reduce = useRef(false);

  useEffect(() => {
    reduce.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const onMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  useEffect(() => {
    sceneStore.setFrameloop = setFrameloop;
    if (sceneStore.paused) setFrameloop('never');
    return () => {
      sceneStore.setFrameloop = null;
    };
  }, [setFrameloop]);

  useEffect(() => {
    // bayangan hanya digambar ulang saat gedung sedang tumbuh
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
  }, [gl]);

  // Layar tegak (ponsel): lensa lebih lebar dan kamera sedikit mundur
  useEffect(() => {
    const lens = lensFor(size.width / Math.max(1, size.height));
    camera.fov = lens.fov;
    camera.updateProjectionMatrix();
    rMul.current = lens.rMul;
  }, [size, camera]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 1 / 30);
    time.current += dt;
    const t = time.current;
    const st = sceneStore;
    const rd = reduce.current;

    // --- kamera mengikuti keyframe scroll ---
    const c = cam.current;
    if (st.jump) {
      Object.assign(c, st.camGoal);
      st.jump = false;
    }
    const f = rd ? 1 : 1 - Math.exp(-dt * st.camSpeed);
    for (const k of CAM_KEYS) c[k] += (st.camGoal[k] - c[k]) * f;

    const pf = 1 - Math.exp(-dt * 2.5);
    pointer.sx += (pointer.x - pointer.sx) * pf;
    pointer.sy += (pointer.y - pointer.sy) * pf;

    const sway = rd ? 0 : Math.sin(t * 0.2) * 0.9;
    const bob = rd ? 0 : Math.sin(t * 0.6) * 0.7;
    const az = (c.az + sway + pointer.sx * 6 * st.parallax) * DEG;
    const el = (c.el - pointer.sy * 3 * st.parallax) * DEG;
    const r = c.r * rMul.current;
    const cx = c.tx + r * Math.cos(el) * Math.sin(az);
    const cy = c.ty + r * Math.sin(el);
    const cz = c.tz + r * Math.cos(el) * Math.cos(az);
    const px = Math.cos(az) * c.ox;
    const pz = -Math.sin(az) * c.ox;
    const py = c.oy - bob;
    camera.position.set(cx + px, cy + py, cz + pz);
    camera.lookAt(c.tx + px, c.ty + py, c.tz + pz);

    // --- jendela menyala sesuai warna jurusan ---
    const gw = glow.current;
    if (st.major) {
      gw.goal.set(st.major);
      if (gw.amt < 0.03) gw.col.set(st.major);
    }
    gw.amt += ((st.major ? 1 : 0) - gw.amt) * (1 - Math.exp(-dt * 4));
    gw.col.lerp(gw.goal, 1 - Math.exp(-dt * 6));

    const moving = campus.update(dt, t, {
      year: st.year,
      delayScale: st.delayScale,
      reduce: rd,
      glow: gw.col,
      glowAmt: gw.amt,
    });
    if (moving) shadowHold.current = 3;
    if (shadowHold.current > 0) {
      gl.shadowMap.needsUpdate = true;
      shadowHold.current--;
    }

    frames.current++;
    if (frames.current === 3) markSceneReady(true);
  });

  return null;
}

function World() {
  const [campus, setCampus] = useState<Campus | null>(null);

  useEffect(() => {
    const c = createCampus();
    setCampus(c);
    return () => c.dispose();
  }, []);

  if (!campus) return null;
  return (
    <>
      <primitive object={campus.root} />
      <Rig campus={campus} />
    </>
  );
}

export default function Scene() {
  return (
    <Canvas
      flat
      shadows="percentage"
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      camera={{ fov: 35, near: 1, far: 2600, position: [150, 140, 220] }}
      onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
    >
      <fog attach="fog" args={['#D3E2DF', 320, 980]} />
      <hemisphereLight args={['#EAF3F0', '#55704E', 1.9]} />
      <directionalLight
        position={[70, 125, 85]}
        color="#FFF0D6"
        intensity={3.4}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-85}
        shadow-camera-right={85}
        shadow-camera-top={85}
        shadow-camera-bottom={-85}
        shadow-camera-near={10}
        shadow-camera-far={420}
        shadow-bias={-0.0004}
        shadow-normalBias={0.06}
      />
      <directionalLight position={[-90, 50, -60]} color="#C6DBFF" intensity={0.8} />
      <World />
    </Canvas>
  );
}
