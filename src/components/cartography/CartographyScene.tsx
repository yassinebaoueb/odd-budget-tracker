"use client";

import React, { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Environment, Stars } from "@react-three/drei";
import NetworkGraph from "./NetworkGraph";

interface CartographySceneProps {
  sdgs: any[];
  categories: any[];
  links: any[];
}

export default function CartographyScene({ sdgs, categories, links }: CartographySceneProps) {
  return (
    <div className="w-full h-[calc(100vh-100px)] rounded-2xl overflow-hidden bg-slate-950 relative shadow-2xl border border-slate-800">
      <Canvas camera={{ position: [0, 0, 25], fov: 45 }}>
        <color attach="background" args={["#0f172a"]} />
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
        
        <Suspense fallback={null}>
          <NetworkGraph sdgs={sdgs} categories={categories} links={links} />
          {/* <Environment preset="city" /> */}
        </Suspense>

        <OrbitControls 
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minDistance={10}
          maxDistance={50}
        />
      </Canvas>
      
      {/* Legend Overlay */}
      <div className="absolute top-6 left-6 pointer-events-none text-slate-300">
        <h2 className="text-2xl font-black text-white mb-2 tracking-tight">Cartographie <span className="text-indigo-400">3D</span></h2>
        <p className="text-sm text-slate-400 max-w-sm">
          Survolez les nœuds pour isoler les relations. L'épaisseur des lignes représente l'importance (coefficient) de l'allocation budgétaire vers l'ODD.
        </p>
      </div>

      {/* Axis labels */}
      <div className="absolute top-1/2 left-12 -translate-y-1/2 pointer-events-none text-slate-500 font-bold tracking-widest uppercase text-xs rotate-[-90deg]">
        Objectifs (ODD)
      </div>
      <div className="absolute top-1/2 right-12 -translate-y-1/2 pointer-events-none text-slate-500 font-bold tracking-widest uppercase text-xs rotate-90">
        Catégories Budgétaires
      </div>
    </div>
  );
}
