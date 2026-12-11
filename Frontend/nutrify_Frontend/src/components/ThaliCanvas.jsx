import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import {
  ContactShadows,
  Environment,
  Html,
  Lightformer,
  OrbitControls,
} from '@react-three/drei';
import * as THREE from 'three';

const FOCUS_TILTS = {
  email: [0.04, 0.14, -0.04],
  name: [0.03, 0.12, -0.03],
  age: [0.06, 0.1, -0.03],
  height: [0.04, 0.14, -0.04],
  weight: [0.05, 0.12, -0.04],
  password: [0.07, 0.08, -0.03],
};

function createRotiTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#E8B878';
  ctx.fillRect(0, 0, 256, 256);

  // Warm toasted patches
  for (let i = 0; i < 18; i += 1) {
    const x = (Math.sin(i * 12.7) * 0.5 + 0.5) * 220 + 18;
    const y = (Math.cos(i * 7.3) * 0.5 + 0.5) * 220 + 18;
    const r = 14 + (i % 5) * 5;
    ctx.fillStyle = 'rgba(196, 128, 56, 0.35)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Brown char spots
  for (let i = 0; i < 28; i += 1) {
    const x = (Math.sin(i * 19.3 + 1) * 0.5 + 0.5) * 226 + 15;
    const y = (Math.cos(i * 11.1 + 2) * 0.5 + 0.5) * 226 + 15;
    const r = 3 + (i % 4) * 2.4;
    ctx.fillStyle = i % 3 === 0 ? '#5C2C14' : '#7D4220';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPapadTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#F7DC94';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle toasted blisters & jeera/pepper specks
  for (let i = 0; i < 42; i += 1) {
    const x = (Math.sin(i * 23.1) * 0.5 + 0.5) * 236 + 10;
    const y = (Math.cos(i * 17.9) * 0.5 + 0.5) * 236 + 10;
    ctx.fillStyle = i % 4 === 0 ? '#4E341C' : '#D49A42';
    ctx.beginPath();
    ctx.arc(x, y, i % 4 === 0 ? 2.2 : 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function DishWrapper({
  id,
  label,
  macroTag,
  position,
  delay = 0,
  hoveredId,
  setHoveredId,
  highlightedMacro,
  reducedMotion,
  tooltipY = 0.72,
  children,
}) {
  const ref = useRef(null);
  const startRef = useRef(null);
  const isHovered = hoveredId === id;
  const isMacroHighlighted = Boolean(highlightedMacro && macroTag === highlightedMacro);

  useFrame((_, delta) => {
    if (!ref.current) return;
    if (startRef.current === null) {
      startRef.current = performance.now();
    }

    let dropY = 0;
    if (!reducedMotion) {
      const elapsed = (performance.now() - startRef.current) / 1000 - delay;
      if (elapsed < 0) {
        dropY = 2.6;
        ref.current.visible = false;
      } else if (elapsed < 0.65) {
        ref.current.visible = true;
        const t = elapsed / 0.65;
        const inv = 1 - t;
        const bounce = Math.abs(Math.sin(t * Math.PI * 2.2)) * inv * 0.32;
        dropY = inv * inv * 1.45 + bounce;
      } else {
        ref.current.visible = true;
        dropY = 0;
      }
    }

    const liftTarget = isHovered || isMacroHighlighted ? 0.14 : 0;
    const currentY = ref.current.position.y;
    const targetY = position[1] + dropY + liftTarget;
    ref.current.position.y = reducedMotion
      ? position[1] + liftTarget
      : THREE.MathUtils.lerp(currentY, targetY, Math.min(1, delta * 12));
  });

  return (
    <group
      ref={ref}
      position={[position[0], position[1], position[2]]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHoveredId(id);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHoveredId((prev) => (prev === id ? null : prev));
      }}
      onClick={(e) => {
        e.stopPropagation();
        setHoveredId((prev) => (prev === id ? null : id));
      }}
    >
      {children}

      {isMacroHighlighted && (
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.52, 0.62, 32]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>
      )}

      {(isHovered || isMacroHighlighted) && (
        <Html position={[0, tooltipY, 0]} center distanceFactor={9}>
          <div className="thali-3d-tooltip">
            <strong>{label}</strong>
          </div>
        </Html>
      )}
    </group>
  );
}

function RiceMound() {
  const meshRef = useRef(null);
  const count = 200;

  const transforms = useMemo(() => {
    const arr = [];
    const dummy = new THREE.Object3D();
    for (let i = 0; i < count; i += 1) {
      const phi = Math.acos(1 - ((i + 0.5) / count) * 0.92);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 0.62 * Math.sin(phi);
      const y = 0.42 * Math.cos(phi) + 0.05;
      dummy.position.set(r * Math.cos(theta), y, r * Math.sin(theta));
      dummy.rotation.set(
        (Math.sin(i * 3.1) * 0.8),
        theta,
        (Math.cos(i * 2.7) * 0.8)
      );
      dummy.scale.set(1, 1.8, 1);
      dummy.updateMatrix();
      arr.push(dummy.matrix.clone());
    }
    return arr;
  }, []);

  useEffect(() => {
    if (!meshRef.current) return;
    transforms.forEach((mat, idx) => {
      meshRef.current.setMatrixAt(idx, mat);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  }, [transforms]);

  return (
    <group>
      {/* Soft inner rice dome */}
      <mesh position={[0, 0.08, 0]} castShadow>
        <sphereGeometry args={[0.58, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
        <meshPhysicalMaterial color="#FFFDF8" roughness={0.35} clearcoat={0.25} />
      </mesh>

      {/* Instanced rice grains */}
      <instancedMesh ref={meshRef} args={[null, null, count]} castShadow>
        <capsuleGeometry args={[0.032, 0.055, 4, 6]} />
        <meshPhysicalMaterial color="#FFFFFF" roughness={0.28} clearcoat={0.35} />
      </instancedMesh>

      {/* Curry leaf on top */}
      <mesh position={[0.04, 0.52, 0.02]} rotation={[0.35, 0.6, -0.25]} scale={[1.4, 0.25, 0.7]}>
        <sphereGeometry args={[0.12, 12, 10]} />
        <meshPhysicalMaterial color="#0F9D62" roughness={0.25} clearcoat={0.5} />
      </mesh>
    </group>
  );
}

function SteamWisps({ position, reducedMotion }) {
  const groupRef = useRef(null);
  const wisps = useMemo(
    () => [
      { x: -0.08, z: 0.05, phase: 0 },
      { x: 0.1, z: -0.06, phase: 1.4 },
      { x: 0.0, z: 0.08, phase: 2.8 },
    ],
    []
  );

  useFrame(({ clock }) => {
    if (!groupRef.current || reducedMotion) return;
    const t = clock.getElapsedTime();
    groupRef.current.children.forEach((child, idx) => {
      const w = wisps[idx];
      const cycle = ((t * 0.45 + w.phase) % 1);
      child.position.y = 0.55 + cycle * 0.65;
      child.position.x = w.x + Math.sin(t * 2 + w.phase) * 0.05;
      const scale = 0.6 + Math.sin(cycle * Math.PI) * 0.7;
      child.scale.setScalar(scale);
      child.material.opacity = Math.sin(cycle * Math.PI) * 0.34;
    });
  });

  if (reducedMotion) return null;

  return (
    <group ref={groupRef} position={position}>
      {wisps.map((w, idx) => (
        <mesh key={idx} position={[w.x, 0.7, w.z]}>
          <sphereGeometry args={[0.08, 10, 10]} />
          <meshStandardMaterial color="#FFFFFF" transparent opacity={0.25} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

function SteelKatori({ children }) {
  return (
    <group>
      <mesh castShadow receiveShadow position={[0, 0.18, 0]}>
        <cylinderGeometry args={[0.48, 0.38, 0.34, 32, 1, true]} />
        <meshStandardMaterial
          color="#EDF2F8"
          metalness={0.86}
          roughness={0.18}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh receiveShadow position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.38, 28]} />
        <meshStandardMaterial color="#D6DFEB" metalness={0.8} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.48, 0.028, 12, 32]} />
        <meshStandardMaterial color="#F7FAFF" metalness={0.92} roughness={0.12} />
      </mesh>
      {children}
    </group>
  );
}

function DropMorsel({ dropMacro, dropKey, reducedMotion }) {
  const ref = useRef(null);
  const startRef = useRef(0);

  useEffect(() => {
    if (dropKey > 0 && dropMacro) {
      startRef.current = performance.now();
    }
  }, [dropKey, dropMacro]);

  const targetPos = useMemo(() => {
    if (dropMacro === 'protein') return [-1.26, 0.42, -1.08];
    if (dropMacro === 'carbs') return [0, 0.52, 0.12];
    return [1.16, 0.38, 1.42];
  }, [dropMacro]);

  const color =
    dropMacro === 'protein'
      ? '#0F9D62'
      : dropMacro === 'carbs'
        ? '#FFB703'
        : '#FF4A2E';

  useFrame(() => {
    if (!ref.current) return;
    if (reducedMotion || !dropMacro || startRef.current === 0) {
      ref.current.visible = false;
      return;
    }
    const elapsed = (performance.now() - startRef.current) / 1000;
    if (elapsed < 0.85) {
      ref.current.visible = true;
      const t = Math.min(1, elapsed / 0.55);
      const bounce = Math.abs(Math.sin(t * Math.PI * 2.4)) * (1 - t) * 0.45;
      ref.current.position.set(
        targetPos[0],
        THREE.MathUtils.lerp(2.4, targetPos[1], t) + bounce,
        targetPos[2]
      );
    } else {
      ref.current.visible = false;
      startRef.current = 0;
    }
  });

  return (
    <mesh ref={ref} visible={false} castShadow>
      <sphereGeometry args={[0.18, 16, 16]} />
      <meshPhysicalMaterial color={color} roughness={0.25} clearcoat={0.6} />
    </mesh>
  );
}

function ThaliAssembly({
  focusField,
  lidClosed,
  spinSuccess,
  shakeKey,
  highlightedMacro,
  externalHoveredId,
  onDishHover,
  isEmpty,
  dropMacro,
  dropKey,
  reducedMotion,
}) {
  const rootRef = useRef(null);
  const lidRef = useRef(null);
  const [internalHoveredId, setInternalHoveredId] = useState(null);
  const hoveredId = externalHoveredId !== undefined ? externalHoveredId : internalHoveredId;
  const setHoveredId = onDishHover || setInternalHoveredId;
  const spinProgressRef = useRef(0);
  const didSpinRef = useRef(false);
  const shakeStartRef = useRef(0);

  const rotiTex = useMemo(() => createRotiTexture(), []);
  const papadTex = useMemo(() => createPapadTexture(), []);

  useEffect(() => {
    return () => {
      rotiTex.dispose();
      papadTex.dispose();
    };
  }, [rotiTex, papadTex]);

  useEffect(() => {
    if (spinSuccess && !didSpinRef.current) {
      didSpinRef.current = true;
      spinProgressRef.current = 0.001;
    }
    if (!spinSuccess) didSpinRef.current = false;
  }, [spinSuccess]);

  useEffect(() => {
    if (shakeKey > 0) shakeStartRef.current = performance.now();
  }, [shakeKey]);

  useFrame((_, delta) => {
    if (!rootRef.current) return;

    const targetTilt = FOCUS_TILTS[focusField] || [0, 0, 0];
    const lerpSpeed = reducedMotion ? 1 : Math.min(1, delta * 6);

    let spinAngle = 0;
    if (spinProgressRef.current > 0 && !reducedMotion) {
      spinProgressRef.current = Math.min(1, spinProgressRef.current + delta * 1.65);
      const eased = 1 - Math.pow(1 - spinProgressRef.current, 3);
      spinAngle = eased * Math.PI * 2;
      if (spinProgressRef.current >= 1) spinProgressRef.current = 0;
    }

    if (!reducedMotion && !hoveredId && !focusField && spinProgressRef.current === 0) {
      rootRef.current.rotation.y += delta * 0.14;
    } else {
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        targetTilt[1] + spinAngle,
        lerpSpeed * 1.2
      );
    }

    rootRef.current.rotation.x = THREE.MathUtils.lerp(
      rootRef.current.rotation.x,
      0.24 + targetTilt[0],
      lerpSpeed
    );
    rootRef.current.rotation.z = THREE.MathUtils.lerp(
      rootRef.current.rotation.z,
      targetTilt[2],
      lerpSpeed
    );

    if (shakeStartRef.current > 0 && !reducedMotion) {
      const elapsed = (performance.now() - shakeStartRef.current) / 1000;
      if (elapsed < 0.45) {
        const decay = 1 - elapsed / 0.45;
        rootRef.current.position.x = Math.sin(elapsed * 42) * 0.16 * decay;
      } else {
        rootRef.current.position.x = 0;
        shakeStartRef.current = 0;
      }
    }

    if (lidRef.current) {
      const targetY = lidClosed ? 0.56 : 4.2;
      const lidStep = reducedMotion ? 1 : Math.min(1, delta * 8.5);
      lidRef.current.position.y = THREE.MathUtils.lerp(
        lidRef.current.position.y,
        targetY,
        lidStep
      );
      lidRef.current.visible = lidRef.current.position.y < 3.9;
    }
  });

  return (
    <group ref={rootRef} position={[0, -0.05, 0]}>
      {/* Bright brushed steel thali plate (~40% larger) */}
      <mesh receiveShadow castShadow position={[0, 0, 0]}>
        <cylinderGeometry args={[2.82, 2.55, 0.14, 64]} />
        <meshStandardMaterial color="#EDF2F8" metalness={0.82} roughness={0.18} />
      </mesh>

      {/* Raised polished rim */}
      <mesh position={[0, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.8, 0.1, 18, 64]} />
        <meshStandardMaterial color="#F8FBFF" metalness={0.92} roughness={0.1} />
      </mesh>

      {/* Centre: Rice mound + curry leaf + steam */}
      {!isEmpty && (
        <>
          <DishWrapper
            id="rice"
            label="Steamed Rice"
            macroTag="carbs"
            position={[0, 0.08, 0.12]}
            delay={0.05}
            hoveredId={hoveredId}
            setHoveredId={setHoveredId}
            highlightedMacro={highlightedMacro}
            reducedMotion={reducedMotion}
            tooltipY={0.82}
          >
            <RiceMound />
          </DishWrapper>
          <SteamWisps position={[0, 0.1, 0.12]} reducedMotion={reducedMotion} />
        </>
      )}

      {/* Katori 1: Yellow Dal with red chilli & coriander tadka */}
      <DishWrapper
        id="dal"
        label="Dal Tadka"
        macroTag="protein"
        position={[-1.26, 0.08, -1.08]}
        delay={0.14}
        hoveredId={hoveredId}
        setHoveredId={setHoveredId}
        highlightedMacro={highlightedMacro}
        reducedMotion={reducedMotion}
      >
        <SteelKatori>
          {!isEmpty && (
            <>
              <mesh position={[0, 0.25, 0]}>
                <cylinderGeometry args={[0.42, 0.36, 0.14, 28]} />
                <meshPhysicalMaterial color="#FFB703" roughness={0.22} clearcoat={0.65} />
              </mesh>
              {/* Red chilli tadka */}
              <mesh position={[0.08, 0.33, 0.04]} rotation={[0.2, 0.6, 1.3]}>
                <capsuleGeometry args={[0.032, 0.14, 4, 8]} />
                <meshPhysicalMaterial color="#FF4A2E" roughness={0.25} clearcoat={0.5} />
              </mesh>
              {/* Coriander tadka leaves */}
              <mesh position={[-0.1, 0.33, -0.05]} scale={[1.2, 0.3, 0.8]}>
                <sphereGeometry args={[0.055, 10, 8]} />
                <meshPhysicalMaterial color="#0F9D62" roughness={0.28} clearcoat={0.4} />
              </mesh>
              <mesh position={[-0.02, 0.33, 0.12]} scale={[1.1, 0.3, 0.7]}>
                <sphereGeometry args={[0.045, 10, 8]} />
                <meshPhysicalMaterial color="#0F9D62" roughness={0.28} clearcoat={0.4} />
              </mesh>
            </>
          )}
        </SteelKatori>
      </DishWrapper>
      {!isEmpty && <SteamWisps position={[-1.26, 0.05, -1.08]} reducedMotion={reducedMotion} />}

      {/* Katori 2: Paneer cubes in orange-red gravy */}
      <DishWrapper
        id="paneer"
        label="Paneer Curry"
        macroTag="protein"
        position={[0, 0.08, -1.52]}
        delay={0.22}
        hoveredId={hoveredId}
        setHoveredId={setHoveredId}
        highlightedMacro={highlightedMacro}
        reducedMotion={reducedMotion}
      >
        <SteelKatori>
          {!isEmpty && (
            <>
              <mesh position={[0, 0.25, 0]}>
                <cylinderGeometry args={[0.42, 0.36, 0.14, 28]} />
                <meshPhysicalMaterial color="#E64A26" roughness={0.22} clearcoat={0.65} />
              </mesh>
              {/* Glossy paneer cubes */}
              <mesh position={[-0.12, 0.32, -0.06]} rotation={[0.2, 0.4, 0.1]}>
                <boxGeometry args={[0.16, 0.12, 0.16]} />
                <meshPhysicalMaterial color="#FFF7E6" roughness={0.24} clearcoat={0.5} />
              </mesh>
              <mesh position={[0.13, 0.32, 0.04]} rotation={[-0.1, -0.5, 0.2]}>
                <boxGeometry args={[0.15, 0.12, 0.15]} />
                <meshPhysicalMaterial color="#FFF7E6" roughness={0.24} clearcoat={0.5} />
              </mesh>
              <mesh position={[0.0, 0.33, 0.14]} rotation={[0.1, 0.9, -0.1]}>
                <boxGeometry args={[0.14, 0.11, 0.14]} />
                <meshPhysicalMaterial color="#FFF7E6" roughness={0.24} clearcoat={0.5} />
              </mesh>
            </>
          )}
        </SteelKatori>
      </DishWrapper>

      {/* Katori 3: Curd with a pinch of chilli powder */}
      <DishWrapper
        id="curd"
        label="Fresh Curd"
        macroTag={null}
        position={[1.26, 0.08, -1.08]}
        delay={0.3}
        hoveredId={hoveredId}
        setHoveredId={setHoveredId}
        highlightedMacro={highlightedMacro}
        reducedMotion={reducedMotion}
      >
        <SteelKatori>
          {!isEmpty && (
            <>
              <mesh position={[0, 0.25, 0]}>
                <cylinderGeometry args={[0.42, 0.36, 0.14, 28]} />
                <meshPhysicalMaterial color="#FFFDF7" roughness={0.18} clearcoat={0.75} />
              </mesh>
              {/* Pinch of red chilli powder */}
              <mesh position={[0, 0.325, 0]} scale={[1.2, 0.4, 1.2]}>
                <sphereGeometry args={[0.075, 12, 10]} />
                <meshStandardMaterial color="#FF4A2E" roughness={0.65} />
              </mesh>
            </>
          )}
        </SteelKatori>
      </DishWrapper>

      {!isEmpty && (
        <>
          {/* Two folded rotis with brown char spots */}
          <DishWrapper
            id="roti"
            label="2 Folded Rotis"
            macroTag="carbs"
            position={[-1.42, 0.09, 0.56]}
            delay={0.38}
            hoveredId={hoveredId}
            setHoveredId={setHoveredId}
            highlightedMacro={highlightedMacro}
            reducedMotion={reducedMotion}
          >
            <group rotation={[0, 0.35, 0]}>
              <mesh position={[0, 0.04, 0]} scale={[1.1, 0.24, 0.85]} castShadow>
                <cylinderGeometry args={[0.68, 0.68, 0.16, 24, 1, false, 0, Math.PI]} />
                <meshPhysicalMaterial map={rotiTex} roughness={0.48} clearcoat={0.2} />
              </mesh>
              <mesh position={[0.08, 0.1, 0.1]} rotation={[0.08, -0.35, 0]} scale={[1.1, 0.24, 0.85]} castShadow>
                <cylinderGeometry args={[0.65, 0.65, 0.16, 24, 1, false, 0, Math.PI]} />
                <meshPhysicalMaterial map={rotiTex} roughness={0.48} clearcoat={0.2} />
              </mesh>
            </group>
          </DishWrapper>

          {/* Papad */}
          <DishWrapper
            id="papad"
            label="Roasted Papad"
            macroTag="fats"
            position={[1.45, 0.09, 0.32]}
            delay={0.45}
            hoveredId={hoveredId}
            setHoveredId={setHoveredId}
            highlightedMacro={highlightedMacro}
            reducedMotion={reducedMotion}
          >
            <mesh rotation={[-0.08, 0.2, 0.12]} castShadow>
              <cylinderGeometry args={[0.64, 0.64, 0.035, 28]} />
              <meshPhysicalMaterial map={papadTex} roughness={0.42} clearcoat={0.25} />
            </mesh>
          </DishWrapper>

          {/* Gulab Jamun */}
          <DishWrapper
            id="gulab-jamun"
            label="Gulab Jamun"
            macroTag="fats"
            position={[1.16, 0.1, 1.42]}
            delay={0.52}
            hoveredId={hoveredId}
            setHoveredId={setHoveredId}
            highlightedMacro={highlightedMacro}
            reducedMotion={reducedMotion}
          >
            <group>
              <mesh position={[0, 0.02, 0]}>
                <cylinderGeometry args={[0.32, 0.32, 0.02, 24]} />
                <meshPhysicalMaterial color="#D9822B" roughness={0.12} clearcoat={0.9} transparent opacity={0.8} />
              </mesh>
              <mesh position={[0, 0.22, 0]} castShadow>
                <sphereGeometry args={[0.23, 24, 24]} />
                <meshPhysicalMaterial color="#6D3219" roughness={0.18} clearcoat={0.85} />
              </mesh>
            </group>
          </DishWrapper>

          {/* Spoon of Pickle */}
          <DishWrapper
            id="pickle"
            label="Mango Pickle"
            macroTag={null}
            position={[-0.78, 0.1, 1.78]}
            delay={0.58}
            hoveredId={hoveredId}
            setHoveredId={setHoveredId}
            highlightedMacro={highlightedMacro}
            reducedMotion={reducedMotion}
          >
            <group rotation={[0, -0.45, 0]}>
              <mesh position={[-0.25, 0.04, 0]} rotation={[0, 0, 0.08]}>
                <boxGeometry args={[0.55, 0.025, 0.07]} />
                <meshStandardMaterial color="#EEF2F8" metalness={0.9} roughness={0.16} />
              </mesh>
              <mesh position={[0.08, 0.03, 0]} scale={[1.2, 0.45, 0.9]}>
                <sphereGeometry args={[0.16, 16, 12]} />
                <meshStandardMaterial color="#EEF2F8" metalness={0.9} roughness={0.16} />
              </mesh>
              <mesh position={[0.1, 0.1, 0]}>
                <dodecahedronGeometry args={[0.13, 1]} />
                <meshPhysicalMaterial color="#C8341A" roughness={0.22} clearcoat={0.8} />
              </mesh>
            </group>
          </DishWrapper>

          {/* Lemon Wedge */}
          <DishWrapper
            id="lemon"
            label="Lemon Wedge"
            macroTag={null}
            position={[0.06, 0.1, 1.92]}
            delay={0.64}
            hoveredId={hoveredId}
            setHoveredId={setHoveredId}
            highlightedMacro={highlightedMacro}
            reducedMotion={reducedMotion}
          >
            <group rotation={[0.45, 0.3, 0.2]}>
              <mesh>
                <cylinderGeometry args={[0.24, 0.24, 0.18, 16, 1, false, 0, Math.PI * 0.65]} />
                <meshPhysicalMaterial color="#FFD60A" roughness={0.25} clearcoat={0.5} />
              </mesh>
            </group>
          </DishWrapper>

          {/* Onion Rings */}
          <DishWrapper
            id="onion"
            label="Onion Rings"
            macroTag={null}
            position={[-1.82, 0.1, -0.32]}
            delay={0.7}
            hoveredId={hoveredId}
            setHoveredId={setHoveredId}
            highlightedMacro={highlightedMacro}
            reducedMotion={reducedMotion}
          >
            <group>
              <mesh position={[0, 0.03, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.24, 0.042, 10, 24]} />
                <meshPhysicalMaterial color="#E6BFE0" roughness={0.25} clearcoat={0.5} />
              </mesh>
              <mesh position={[0.14, 0.06, 0.12]} rotation={[Math.PI / 2 - 0.15, 0.1, 0]}>
                <torusGeometry args={[0.19, 0.038, 10, 22]} />
                <meshPhysicalMaterial color="#F7E8F4" roughness={0.25} clearcoat={0.5} />
              </mesh>
            </group>
          </DishWrapper>
        </>
      )}

      <DropMorsel dropMacro={dropMacro} dropKey={dropKey} reducedMotion={reducedMotion} />

      {/* Steel Lid (drops on password focus, lifts on show password) */}
      <group ref={lidRef} position={[0, 4.2, 0]} visible={false}>
        <mesh castShadow>
          <cylinderGeometry args={[2.1, 2.82, 0.68, 56]} />
          <meshStandardMaterial color="#EDF2F8" metalness={0.88} roughness={0.16} />
        </mesh>
        <mesh position={[0, 0.34, 0]}>
          <cylinderGeometry args={[2.11, 2.11, 0.04, 48]} />
          <meshStandardMaterial color="#F8FBFF" metalness={0.92} roughness={0.12} />
        </mesh>
        <mesh position={[0, 0.5, 0]}>
          <sphereGeometry args={[0.22, 24, 24]} />
          <meshStandardMaterial color="#17123A" roughness={0.3} metalness={0.25} />
        </mesh>
      </group>
    </group>
  );
}

function ThaliCanvas({
  focusField = null,
  lidClosed = false,
  spinSuccess = false,
  shakeKey = 0,
  highlightedMacro = null,
  externalHoveredId = undefined,
  onDishHover = undefined,
  isEmpty = false,
  dropMacro = null,
  dropKey = 0,
  inView = true,
  isDark = false,
  reducedMotion = false,
}) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      frameloop={inView ? 'always' : 'demand'}
      camera={{ position: [0, 6.2, 8.2], fov: 37 }}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={isDark ? 0.42 : 0.52} />
      {/* Warm key light */}
      <directionalLight
        castShadow
        position={[4.5, 8.5, 5.5]}
        intensity={isDark ? 1.45 : 1.55}
        color={isDark ? '#FFE6BA' : '#FFF0D4'}
        shadow-mapSize-width={512}
        shadow-mapSize-height={512}
      />
      <directionalLight
        position={[-4, 5, -3]}
        intensity={isDark ? 0.7 : 0.55}
        color={isDark ? '#D5C8F2' : '#FFE1EA'}
      />

      {/* Local procedural studio environment (no remote HDR) */}
      <Environment resolution={256}>
        <group rotation={[-Math.PI / 3, 0, 1]}>
          <Lightformer
            form="rect"
            intensity={isDark ? 2.2 : 2.6}
            color="#FFFFFF"
            scale={[12, 5, 1]}
            position={[0, 7, -4]}
          />
          <Lightformer
            form="rect"
            intensity={1.6}
            color={isDark ? '#FFE1EA' : '#FFF4E0'}
            scale={[10, 4, 1]}
            position={[-6, 4, 3]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={1.5}
            color={isDark ? '#A5B4FC' : '#E4ECFF'}
            scale={[10, 4, 1]}
            position={[6, 4, 3]}
            target={[0, 0, 0]}
          />
        </group>
      </Environment>

      <ThaliAssembly
        focusField={focusField}
        lidClosed={lidClosed}
        spinSuccess={spinSuccess}
        shakeKey={shakeKey}
        highlightedMacro={highlightedMacro}
        externalHoveredId={externalHoveredId}
        onDishHover={onDishHover}
        isEmpty={isEmpty}
        dropMacro={dropMacro}
        dropKey={dropKey}
        reducedMotion={reducedMotion}
      />

      <ContactShadows
        position={[0, -0.35, 0]}
        opacity={isDark ? 0.55 : 0.34}
        scale={9}
        blur={2.4}
        far={3.5}
        color={isDark ? '#05020C' : '#0A0620'}
      />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        minPolarAngle={Math.PI / 6}
        maxPolarAngle={Math.PI / 2.6}
        rotateSpeed={0.7}
      />
    </Canvas>
  );
}

export default ThaliCanvas;
