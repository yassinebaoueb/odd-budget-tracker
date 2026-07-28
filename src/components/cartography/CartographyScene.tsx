"use client";

import React, { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Stars } from "@react-three/drei";
import NetworkGraph from "./NetworkGraph";
import { MousePointer, Sparkles, Layers } from "lucide-react";

interface CartographySceneProps {
  sdgs: any[];
  categories: any[];
  links: any[];
}

export default function CartographyScene({ sdgs, categories, links }: CartographySceneProps) {
  return (
    <div className="w-full h-[calc(100vh-110px)] rounded-2xl overflow-hidden bg-slate-950 relative shadow-2xl border border-slate-800/80">
      <Canvas camera={{ position: [0, 0, 31], fov: 42 }}>
        <color attach="background" args={["#090d16"]} />
        <ambientLight intensity={0.6} />
        <pointLight position={[15, 15, 15]} intensity={1.2} />
        <pointLight position={[-15, -15, -15]} intensity={0.5} color="#3b82f6" />
        <Stars radius={100} depth={50} count={6000} factor={4} saturation={0} fade speed={1.2} />

        <Suspense fallback={null}>
          <NetworkGraph sdgs={sdgs} categories={categories} links={links} />
        </Suspense>

        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minDistance={12}
          maxDistance={55}
        />
      </Canvas>

      {/* Top Left Header Badge */}
      <div className="absolute top-6 left-6 pointer-events-none text-slate-300 space-y-1.5 bg-slate-900/80 backdrop-blur-xl border border-slate-800 p-4 rounded-xl max-w-sm shadow-xl">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-400" />
          <h2 className="text-lg font-black text-white tracking-tight">
            Cartographie 3D des ODD
          </h2>
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">
          Visualisation interactive du réseau neuronal liant les <strong>17 Objectifs de Développement Durable</strong> aux catégories budgétaires.
        </p>
      </div>

      {/* Bottom Floating Legend / Controls Hint */}
      <div className="absolute bottom-6 left-6 pointer-events-none bg-slate-900/80 backdrop-blur-xl border border-slate-800/80 px-3.5 py-2 rounded-xl text-xs text-slate-400 flex items-center gap-4 shadow-lg">
        <div className="flex items-center gap-1.5">
          <MousePointer className="w-3.5 h-3.5 text-blue-400" />
          <span>Survoler un nœud pour isoler les liens</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-indigo-400" />
          <span>{links.length} liaisons actives</span>
        </div>
      </div>

      {/* Axis Labels */}
      <div className="absolute top-1/2 left-4 -translate-y-1/2 pointer-events-none text-slate-600 font-extrabold tracking-widest uppercase text-[10px] rotate-[-90deg]">
        17 Objectifs (ODD)
      </div>
      <div className="absolute top-1/2 right-4 -translate-y-1/2 pointer-events-none text-slate-600 font-extrabold tracking-widest uppercase text-[10px] rotate-90">
        Catégories Budgétaires
      </div>
    </div>
  );
}
