import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Edges } from "@react-three/drei";
import { useRef } from "react";
import { PMREMGenerator } from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import type { Group, Mesh, MeshPhysicalMaterial } from "three";
import { smoothstep } from "./runway";

export type EngineModel = {
  p: number;
  focus: number;
  px: number;
  py: number;
};

const STACKED = [0.22, 0.07, -0.07, -0.22];
const SPREAD = [2.15, 0.72, -0.72, -2.15];

function GlassStack({ model }: { model: EngineModel }) {
  const group = useRef<Group>(null);
  const meshes = useRef<Array<Mesh | null>>([]);

  useFrame(() => {
    const groupNode = group.current;
    if (!groupNode) return;
    const explode = smoothstep(0.05, 0.88, model.p);
    groupNode.rotation.x = 0.58 + model.py * 0.06;
    groupNode.rotation.y = -0.38 + model.px * 0.2;
    groupNode.rotation.z = -0.28;
    meshes.current.forEach((mesh, index) => {
      if (!mesh) return;
      const hot = model.focus === index ? 1 : 0;
      const lift = hot * 0.42;
      const y = STACKED[index] * (1 - explode) + SPREAD[index] * explode + lift;
      mesh.position.y += (y - mesh.position.y) * 0.16;
      const material = mesh.material as MeshPhysicalMaterial;
      material.emissiveIntensity += (hot * 0.85 - material.emissiveIntensity) * 0.14;
    });
  });

  return (
    <group ref={group}>
      {STACKED.map((_, index) => (
        <group key={index}>
          <mesh ref={(node) => { meshes.current[index] = node; }} position={[0, STACKED[index], 0]} castShadow>
            <boxGeometry args={[3.4, 0.2, 2.12]} />
            <meshPhysicalMaterial
              transmission={0.55}
              thickness={0.7}
              roughness={0.12}
              metalness={0.04}
              ior={1.5}
              clearcoat={1}
              clearcoatRoughness={0.08}
              color={index === 3 ? "#f6d7c6" : "#c5d6e0"}
              emissive="#ff8449"
              emissiveIntensity={0}
              attenuationColor="#14384a"
              attenuationDistance={0.7}
              envMapIntensity={1}
            />
            <Edges threshold={20} color="#ff8449" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export default function EngineCanvas({
  model,
  onReady,
  onFail,
}: {
  model: EngineModel;
  onReady: () => void;
  onFail: () => void;
}) {
  return (
    <Canvas
      className="s2-canvas"
      dpr={[1, 1.6]}
      camera={{ position: [0.2, 0.55, 7.1], fov: 30, near: 0.1, far: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl, scene }) => {
        const pmrem = new PMREMGenerator(gl);
        scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        scene.environmentIntensity = 0.35;
        pmrem.dispose();
        gl.setClearColor(0x000000, 0);
        onReady();
      }}
      onPointerMissed={() => {}}
    >
      <ambientLight intensity={0.55} />
      <directionalLight position={[4.2, 6.4, 3.2]} intensity={2.4} color="#fff6ee" />
      <directionalLight position={[-4.5, 2.2, -2]} intensity={0.7} color="#9ec7d6" />
      <pointLight position={[0.4, 1.6, 2.4]} intensity={8} distance={9} color="#ff8449" />
      <GlassStack model={model} />
      <ContactShadows position={[0, -2.05, 0]} opacity={0.38} scale={14} blur={2.4} far={5} color="#081E2A" />
      <WebGLWatch onFail={onFail} />
    </Canvas>
  );
}

function WebGLWatch({ onFail }: { onFail: () => void }) {
  const failed = useRef(false);
  useFrame(({ gl }) => {
    if (failed.current) return;
    const context = gl.getContext();
    if (context.isContextLost()) {
      failed.current = true;
      onFail();
    }
  });
  return null;
}
