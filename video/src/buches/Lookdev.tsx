import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { useThree } from "@react-three/fiber";
import { Buche } from "./Buche";
import { Post } from "./Post";
import { M } from "./mats";
import { KINDS } from "./timeline";

const Cam: React.FC = () => {
  const { camera } = useThree();
  camera.position.set(-3.2, 3.6, 9.5);
  camera.lookAt(0.2, 0.3, 0);
  return null;
};

const Scene: React.FC = () => {
  const f = useCurrentFrame();
  const p = Math.min(1, f / 60);
  return (
    <>
      <color attach="background" args={["#140a07"]} />
      <Cam />
      <spotLight position={[2.5, 5, 3]} angle={0.7} penumbra={0.9} intensity={90} color="#ffd8a0" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0003} />
      <pointLight position={[-3, 1.5, -2]} intensity={14} color="#ff9a6a" />
      <spotLight position={[0, 3, -4]} angle={0.8} penumbra={1} intensity={40} color="#ffcf9a" />
      <pointLight position={[0, 1.2, 3]} intensity={3} color="#fff0dd" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={M.wood()}><planeGeometry args={[20, 20]} /></mesh>
      {KINDS.map((k, i) => (
        <group key={k} position={[-2.4 + i * 1.6, 0.34 * 0.9 + 0.03, -0.6 + (i % 2) * 0.9]} rotation={[0, 0.5, 0]}>
          <Buche kind={k} p={p} f={f} wx={0} />
        </group>
      ))}
      <Post focus={4.6} aperture={0.4} bloom={0.6} exposure={1.0} f={f} />
    </>
  );
};

export const Lookdev: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas width={width} height={height} camera={{ fov: 36 }} shadows>
      <Scene />
    </ThreeCanvas>
  );
};
