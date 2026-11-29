import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

const vert = /* glsl */ `
  uniform float uTime;
  uniform vec2 uMouse;
  varying float vElev;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position;
    float w1 = sin(p.x * 0.42 + uTime * 0.35) * cos(p.y * 0.31 + uTime * 0.22);
    float w2 = sin(p.x * 0.15 - uTime * 0.18 + p.y * 0.08);
    float elev = w1 * 0.9 + w2 * 0.5;
    elev += uMouse.x * p.y * 0.04;
    p.z += elev;
    vElev = elev;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const frag = /* glsl */ `
  precision highp float;
  varying float vElev;
  varying vec2 vUv;
  void main() {
    float h = vElev * 0.9 + 0.45;
    vec3 ink = vec3(0.07, 0.065, 0.06);
    vec3 bone = vec3(0.78, 0.72, 0.62);
    vec3 ember = vec3(1.0, 0.34, 0.12);
    float ridge = smoothstep(0.02, 0.7, h);
    vec3 col = mix(ink, bone, ridge * 0.9);
    float crest = smoothstep(0.42, 0.92, h);
    col = mix(col, ember, crest * 0.95);
    float fade = smoothstep(0.0, 0.12, vUv.y) * smoothstep(1.0, 0.78, vUv.y);
    fade *= smoothstep(0.0, 0.06, vUv.x) * smoothstep(1.0, 0.94, vUv.x);
    gl_FragColor = vec4(col, fade);
  }
`;

function Ridges() {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const wire = useRef<THREE.Mesh>(null);
  const mouse = useRef(new THREE.Vector2());
  const target = useRef(new THREE.Vector2());

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2() },
    }),
    [],
  );

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      target.current.set(
        (e.clientX / window.innerWidth) * 2 - 1,
        (e.clientY / window.innerHeight) * 2 - 1,
      );
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((_, delta) => {
    const d = Math.min(delta, 0.05);
    mouse.current.lerp(target.current, 0.04);
    if (!mat.current) return;
    mat.current.uniforms.uTime.value += d;
    const u = mat.current.uniforms.uMouse.value as THREE.Vector2;
    u.copy(mouse.current);
    if (wire.current) wire.current.rotation.z = mouse.current.x * 0.03;
  });

  return (
    <group rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.55, 0]}>
      <mesh>
        <planeGeometry args={[13, 13, 80, 50]} />
        <shaderMaterial
          ref={mat}
          vertexShader={vert}
          fragmentShader={frag}
          uniforms={uniforms}
          transparent
          wireframe={false}
        />
      </mesh>
      <mesh ref={wire} position={[0, 0, 0.02]}>
        <planeGeometry args={[13, 13, 32, 20]} />
        <meshBasicMaterial color="#f3efe6" wireframe transparent opacity={0.14} />
      </mesh>
    </group>
  );
}

function Dust() {
  const ref = useRef<THREE.Points>(null);
  const geo = useMemo(() => {
    const count = 280;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 1] = Math.random() * 2.4 - 0.2;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return g;
  }, []);

  useEffect(() => () => geo.dispose(), [geo]);

  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.rotation.y += Math.min(delta, 0.05) * 0.03;
  });

  return (
    <points ref={ref} geometry={geo} position={[0, 0.2, 0]}>
      <pointsMaterial
        color="#f3efe6"
        size={0.018}
        transparent
        opacity={0.45}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

export function TerrainCanvas() {
  return (
    <Canvas
      flat
      dpr={[1, 1.5]}
      camera={{ position: [0, 3.1, 3.4], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ camera }) => {
        camera.lookAt(0, -0.35, 0);
      }}
    >
      <Ridges />
      <Dust />
    </Canvas>
  );
}
