import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { useThree } from "@react-three/fiber";
import { Elf, PIP, BOLT, LILI, MIRA, Pose } from "./Elf";
import { walkPath } from "./anim";
import { Post } from "../buches/Post";
import { M } from "../buches/mats";

const Cam: React.FC = () => {
  const { camera } = useThree();
  camera.position.set(0, 0.9, 3.6);
  camera.lookAt(0, 0.45, 0);
  return null;
};
const path = walkPath([[0, [-1.2, 0.3]], [60, [1.2, 0.3], "lin"]]);

const Scene: React.FC<{ f: number }> = ({ f }) => (
  <>
    <color attach="background" args={["#1a0f0a"]} />
    <Cam />
    <spotLight position={[1.5, 3, 2.5]} angle={0.6} penumbra={0.8} intensity={40} color="#ffd8a8" castShadow shadow-mapSize={[1024, 1024]} />
    <pointLight position={[-2, 1.5, 1]} intensity={4} color="#ff9a6a" />
    <hemisphereLight args={["#ffe2c0", "#20110a", 0.5]} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={M.wood()}><planeGeometry args={[8, 8]} /></mesh>
    <Elf look={PIP} f={f} poseAt={(g): Pose => ({ x: -0.75, z: -0.3, yaw: 0.3, smile: 0.8, armR: [2.6, 0.3, 0, 0.4], look: [0, 0.8, 2.6] })} />
    <Elf look={BOLT} f={f} poseAt={(g): Pose => ({ x: -0.25, z: -0.4, yaw: 0, crouch: 0.4, lean: 0.25, brow: -0.8, smile: -0.3, armL: [1.2, 0.2, 0, 0.9], armR: [1.2, 0.2, 0, 0.9], look: [0, 0.8, 2.6] })} />
    <Elf look={LILI} f={f} poseAt={(g): Pose => ({ x: 0.25, z: -0.3, yaw: -0.2, open: 0.8, brow: 1, armL: [0.3, 1.2, 0, 0.6], armR: [0.3, 1.2, 0, 0.6], look: [0, 0.8, 2.6] })} />
    <Elf look={MIRA} f={f} poseAt={(g): Pose => ({ x: 0.75, z: -0.3, yaw: -0.4, smile: 0.5, squint: 0.4, armR: [1.5, 0.1, 0.3, 1.3], look: [0, 0.8, 2.6] })} />
    <Elf look={LILI} f={f} poseAt={(g): Pose => { const p = path.pos(g); const ph = path.dist(g) / 0.16 * Math.PI; return { x: p[0], z: p[1] + 0.2, yaw: path.heading(g) ?? 1.57, walk: ph, walkAmt: g < 60 ? 1 : 0, smile: 0.6, look: [0, 0.8, 2.6], lookAmt: 0.3 }; }} />
    <Post focus={2.6} aperture={0.3} bloom={0.5} exposure={1} f={f} />
  </>
);

export const ElfLab: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas width={width} height={height} camera={{ fov: 30 }} shadows>
      <Scene f={f} />
    </ThreeCanvas>
  );
};
