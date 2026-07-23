import React, { useMemo, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { CubicBezierLine, Text, RoundedBox, Float } from "@react-three/drei";
import * as THREE from "three";

interface Sdg {
  id: number;
  number: number;
  title_fr: string;
  color_hex: string;
}

interface BudgetCategory {
  id: string;
  name: string;
  totalCodes: number;
}

interface MappingLink {
  id: string;
  sdg_id: number;
  category: string;
  weight: number;
  sign: string;
}

interface NetworkGraphProps {
  sdgs: Sdg[];
  categories: BudgetCategory[];
  links: MappingLink[];
}

export default function NetworkGraph({ sdgs, categories, links }: NetworkGraphProps) {
  const [hoveredSdg, setHoveredSdg] = useState<number | null>(null);
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);

  // Position logic
  const leftX = -12;
  const rightX = 12;
  
  const sdgPositions = useMemo(() => {
    const pos = new Map<number, [number, number, number]>();
    const spacing = 2.2; // increased spacing slightly to fit boxes
    const startY = ((sdgs.length - 1) * spacing) / 2;
    sdgs.forEach((sdg, i) => {
      pos.set(sdg.id, [leftX, startY - i * spacing, 0]);
    });
    return pos;
  }, [sdgs]);

  const catPositions = useMemo(() => {
    const pos = new Map<string, [number, number, number]>();
    const spacing = 3.5;
    const startY = ((categories.length - 1) * spacing) / 2;
    categories.forEach((cat, i) => {
      pos.set(cat.id, [rightX, startY - i * spacing, 0]);
    });
    return pos;
  }, [categories]);

  // Handle dimmed states
  const isDimmed = (link: MappingLink) => {
    if (hoveredSdg && hoveredSdg !== link.sdg_id) return true;
    if (hoveredCategory && hoveredCategory !== link.category) return true;
    return false;
  };

  const isSdgDimmed = (sdgId: number) => {
    if (hoveredSdg && hoveredSdg !== sdgId) return true;
    if (hoveredCategory) {
      // is this sdg connected to hovered category?
      const connected = links.some(l => l.category === hoveredCategory && l.sdg_id === sdgId);
      return !connected;
    }
    return false;
  };

  const isCatDimmed = (catId: string) => {
    if (hoveredCategory && hoveredCategory !== catId) return true;
    if (hoveredSdg) {
      // is this cat connected to hovered sdg?
      const connected = links.some(l => l.sdg_id === hoveredSdg && l.category === catId);
      return !connected;
    }
    return false;
  };

  return (
    <group>
      {/* Links */}
      {links.map((link) => {
        const start = sdgPositions.get(link.sdg_id);
        const end = catPositions.get(link.category);
        if (!start || !end) return null;

        const sdg = sdgs.find(s => s.id === link.sdg_id);
        const color = sdg?.color_hex || "#ffffff";
        const dimmed = isDimmed(link);
        const lineWidth = dimmed ? 0.5 : 1 + link.weight * 5; 
        const opacity = dimmed ? 0.05 : 0.6 + (link.weight * 0.4);

        return (
          <CubicBezierLine
            key={link.id}
            start={[start[0] + 3, start[1], start[2]]} // offset start to edge of the box
            end={[end[0] - 2.5, end[1], end[2]]} // offset end to edge of the box
            midA={[start[0] + 8, start[1], start[2]]}
            midB={[end[0] - 8, end[1], end[2]]}
            color={color}
            lineWidth={lineWidth}
            opacity={opacity}
            transparent
          />
        );
      })}

      {/* SDG Nodes */}
      {sdgs.map((sdg) => {
        const pos = sdgPositions.get(sdg.id);
        if (!pos) return null;
        const dimmed = isSdgDimmed(sdg.id);
        const scale = hoveredSdg === sdg.id ? 1.05 : 1;
        const width = 6;
        const height = 1.4;

        // Truncate title for 3D text
        let shortTitle = sdg.title_fr;
        if (shortTitle.length > 25) {
          shortTitle = shortTitle.substring(0, 22) + "...";
        }

        return (
          <Float key={sdg.id} speed={2} rotationIntensity={0.1} floatIntensity={0.2}>
            <group 
              position={pos} 
              scale={[scale, scale, scale]}
              onPointerOver={(e) => { e.stopPropagation(); setHoveredSdg(sdg.id); document.body.style.cursor = 'pointer'; }}
              onPointerOut={(e) => { e.stopPropagation(); setHoveredSdg(null); document.body.style.cursor = 'auto'; }}
            >
              <RoundedBox args={[width, height, 0.5]} radius={0.15} smoothness={4}>
                <meshStandardMaterial 
                  color="#1e293b" 
                  emissive={sdg.color_hex} 
                  emissiveIntensity={dimmed ? 0.05 : 0.3}
                  roughness={0.2}
                  metalness={0.8}
                  transparent
                  opacity={dimmed ? 0.4 : 1}
                />
              </RoundedBox>
              
              {/* Highlight Border/Accent on left edge */}
              <mesh position={[-width/2 + 0.1, 0, 0.26]}>
                <planeGeometry args={[0.2, height - 0.2]} />
                <meshBasicMaterial color={sdg.color_hex} transparent opacity={dimmed ? 0.2 : 1} />
              </mesh>

              {/* 3D Text - ODD Number */}
              <Text
                position={[-width/2 + 0.6, 0, 0.26]}
                fontSize={0.6}
                color="white"
                anchorX="left"
                anchorY="middle"
                fontWeight={900}
                fillOpacity={dimmed ? 0.2 : 1}
              >
                ODD {sdg.number}
              </Text>
              
              {/* 3D Text - ODD Title */}
              <Text
                position={[-width/2 + 2.4, 0, 0.26]}
                fontSize={0.3}
                color="#94a3b8"
                anchorX="left"
                anchorY="middle"
                maxWidth={3.2}
                fillOpacity={dimmed ? 0.2 : 1}
              >
                {shortTitle}
              </Text>
            </group>
          </Float>
        );
      })}

      {/* Category Nodes */}
      {categories.map((cat) => {
        const pos = catPositions.get(cat.id);
        if (!pos) return null;
        const dimmed = isCatDimmed(cat.id);
        const scale = hoveredCategory === cat.id ? 1.05 : 1;
        const width = 5;
        const height = 1.8;

        return (
          <Float key={cat.id} speed={1.5} rotationIntensity={0.1} floatIntensity={0.2}>
            <group 
              position={pos}
              scale={[scale, scale, scale]}
              onPointerOver={(e) => { e.stopPropagation(); setHoveredCategory(cat.id); document.body.style.cursor = 'pointer'; }}
              onPointerOut={(e) => { e.stopPropagation(); setHoveredCategory(null); document.body.style.cursor = 'auto'; }}
            >
              <RoundedBox args={[width, height, 0.8]} radius={0.2} smoothness={4}>
                <meshStandardMaterial 
                  color="#ffffff" 
                  emissive="#6366f1" 
                  emissiveIntensity={dimmed ? 0.05 : 0.2}
                  roughness={0.1}
                  metalness={0.1}
                  transparent
                  opacity={dimmed ? 0.3 : 0.95}
                />
              </RoundedBox>

              <Text
                position={[0, 0.2, 0.41]}
                fontSize={0.5}
                color="#0f172a"
                anchorX="center"
                anchorY="middle"
                fontWeight={800}
                fillOpacity={dimmed ? 0.3 : 1}
              >
                {cat.name}
              </Text>
              
              <Text
                position={[0, -0.4, 0.41]}
                fontSize={0.25}
                color="#64748b"
                anchorX="center"
                anchorY="middle"
                fillOpacity={dimmed ? 0.3 : 1}
              >
                {cat.totalCodes} code{cat.totalCodes > 1 ? 's' : ''} associé{cat.totalCodes > 1 ? 's' : ''}
              </Text>
            </group>
          </Float>
        );
      })}
    </group>
  );
}
