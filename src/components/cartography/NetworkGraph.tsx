import React, { useMemo, useState } from "react";
import { CubicBezierLine, Text, RoundedBox, Float } from "@react-three/drei";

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

  // Position logic tuned for 16:9 canvas
  const leftX = -13.5;
  const rightX = 13.5;

  const sdgPositions = useMemo(() => {
    const pos = new Map<number, [number, number, number]>();
    const spacing = 1.65; // Balanced spacing for 17 SDGs without overlap
    const startY = ((sdgs.length - 1) * spacing) / 2;
    sdgs.forEach((sdg, i) => {
      pos.set(sdg.id, [leftX, startY - i * spacing, 0]);
    });
    return pos;
  }, [sdgs]);

  const catPositions = useMemo(() => {
    const pos = new Map<string, [number, number, number]>();
    const spacing = Math.max(2.4, 28 / Math.max(1, categories.length));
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
      return !links.some((l) => l.category === hoveredCategory && l.sdg_id === sdgId);
    }
    return false;
  };

  const isCatDimmed = (catId: string) => {
    if (hoveredCategory && hoveredCategory !== catId) return true;
    if (hoveredSdg) {
      return !links.some((l) => l.sdg_id === hoveredSdg && l.category === catId);
    }
    return false;
  };

  return (
    <group>
      {/* Curved Links */}
      {links.map((link) => {
        const start = sdgPositions.get(link.sdg_id);
        const end = catPositions.get(link.category);
        if (!start || !end) return null;

        const sdg = sdgs.find((s) => s.id === link.sdg_id);
        const color = sdg?.color_hex || "#3b82f6";
        const dimmed = isDimmed(link);
        const isFocused =
          (hoveredSdg && hoveredSdg === link.sdg_id) ||
          (hoveredCategory && hoveredCategory === link.category);

        const lineWidth = dimmed ? 0.3 : isFocused ? 2.8 : 1.0 + link.weight * 2.0;
        const opacity = dimmed ? 0.03 : isFocused ? 0.9 : 0.45;

        return (
          <CubicBezierLine
            key={link.id}
            start={[start[0] + 2.7, start[1], start[2]]}
            end={[end[0] - 2.6, end[1], end[2]]}
            midA={[start[0] + 7, start[1], start[2]]}
            midB={[end[0] - 7, end[1], end[2]]}
            color={color}
            lineWidth={lineWidth}
            opacity={opacity}
            transparent
          />
        );
      })}

      {/* Left Column: SDG Nodes */}
      {sdgs.map((sdg) => {
        const pos = sdgPositions.get(sdg.id);
        if (!pos) return null;
        const dimmed = isSdgDimmed(sdg.id);
        const isHovered = hoveredSdg === sdg.id;
        const scale = isHovered ? 1.08 : 1;
        const width = 5.2;
        const height = 1.25;

        let shortTitle = sdg.title_fr || "";
        if (shortTitle.length > 20) {
          shortTitle = shortTitle.substring(0, 18) + "...";
        }

        return (
          <Float key={sdg.id} speed={0} rotationIntensity={0} floatIntensity={0}>
            <group
              position={pos}
              scale={[scale, scale, scale]}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredSdg(sdg.id);
                document.body.style.cursor = "pointer";
              }}
              onPointerOut={(e) => {
                e.stopPropagation();
                setHoveredSdg(null);
                document.body.style.cursor = "auto";
              }}
            >
              <RoundedBox args={[width, height, 0.4]} radius={0.12} smoothness={4}>
                <meshStandardMaterial
                  color="#0f172a"
                  emissive={sdg.color_hex}
                  emissiveIntensity={dimmed ? 0.02 : isHovered ? 0.6 : 0.25}
                  roughness={0.2}
                  metalness={0.8}
                  transparent
                  opacity={dimmed ? 0.35 : 0.95}
                />
              </RoundedBox>

              {/* UN SDG Color Left Badge */}
              <mesh position={[-width / 2 + 0.1, 0, 0.22]}>
                <planeGeometry args={[0.2, height - 0.2]} />
                <meshBasicMaterial color={sdg.color_hex} transparent opacity={dimmed ? 0.2 : 1} />
              </mesh>

              {/* ODD Label */}
              <Text
                position={[-width / 2 + 0.5, 0, 0.23]}
                fontSize={0.42}
                color="white"
                anchorX="left"
                anchorY="middle"
                fontWeight={900}
                fillOpacity={dimmed ? 0.25 : 1}
              >
                ODD {sdg.number}
              </Text>

              {/* Title */}
              <Text
                position={[-width / 2 + 2.1, 0, 0.23]}
                fontSize={0.28}
                color="#cbd5e1"
                anchorX="left"
                anchorY="middle"
                maxWidth={2.8}
                fillOpacity={dimmed ? 0.25 : 1}
              >
                {shortTitle}
              </Text>
            </group>
          </Float>
        );
      })}

      {/* Right Column: Category Nodes */}
      {categories.map((cat) => {
        const pos = catPositions.get(cat.id);
        if (!pos) return null;
        const dimmed = isCatDimmed(cat.id);
        const isHovered = hoveredCategory === cat.id;
        const scale = isHovered ? 1.08 : 1;
        const width = 5.2;
        const height = 1.6;

        return (
          <Float key={cat.id} speed={0} rotationIntensity={0} floatIntensity={0}>
            <group
              position={pos}
              scale={[scale, scale, scale]}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredCategory(cat.id);
                document.body.style.cursor = "pointer";
              }}
              onPointerOut={(e) => {
                e.stopPropagation();
                setHoveredCategory(null);
                document.body.style.cursor = "auto";
              }}
            >
              <RoundedBox args={[width, height, 0.5]} radius={0.15} smoothness={4}>
                <meshStandardMaterial
                  color="#1e293b"
                  emissive="#3b82f6"
                  emissiveIntensity={dimmed ? 0.02 : isHovered ? 0.5 : 0.15}
                  roughness={0.15}
                  metalness={0.7}
                  transparent
                  opacity={dimmed ? 0.3 : 0.95}
                />
              </RoundedBox>

              <Text
                position={[0, 0.2, 0.27]}
                fontSize={0.4}
                color="#f8fafc"
                anchorX="center"
                anchorY="middle"
                fontWeight={800}
                maxWidth={4.6}
                fillOpacity={dimmed ? 0.25 : 1}
              >
                {cat.name}
              </Text>

              <Text
                position={[0, -0.38, 0.27]}
                fontSize={0.24}
                color="#94a3b8"
                anchorX="center"
                anchorY="middle"
                fillOpacity={dimmed ? 0.25 : 1}
              >
                {cat.totalCodes} code{cat.totalCodes > 1 ? "s" : ""} associé{cat.totalCodes > 1 ? "s" : ""}
              </Text>
            </group>
          </Float>
        );
      })}
    </group>
  );
}
