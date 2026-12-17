'use client';

import dynamic from 'next/dynamic';
import { Component, useEffect, useState, type ReactNode } from 'react';
import { markSceneReady } from '@/lib/sceneStore';

// three.js hanya jalan di browser: jangan dirender di server
const Scene = dynamic(() => import('./three/Scene'), { ssr: false });

function noWebGL() {
  document.documentElement.classList.add('no-webgl');
  markSceneReady(false);
}

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.warn('Scene 3D tidak bisa dimuat, halaman tetap tampil tanpa gedung 3D.', error);
    noWebGL();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export default function SceneLayer() {
  const [supported, setSupported] = useState<boolean | null>(null);

  useEffect(() => {
    const ok = hasWebGL();
    setSupported(ok);
    if (!ok) noWebGL();
  }, []);

  return (
    <div className="scene-layer" aria-hidden="true">
      {supported && (
        <SceneBoundary>
          <Scene />
        </SceneBoundary>
      )}
    </div>
  );
}
