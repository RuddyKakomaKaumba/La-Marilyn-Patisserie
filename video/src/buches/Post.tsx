/**
 * Rendu « cinéma » : tone mapping ACES, ombres douces, environnement de
 * reflets, puis post-production — profondeur de champ (bokeh), halo des
 * sources lumineuses, vignettage, grain léger et aberration très discrète.
 */
import React, { useEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { BokehPass } from "three/examples/jsm/postprocessing/BokehPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";

const FinishShader = {
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uVignette: { value: 0.35 }, uGrain: { value: 0.035 }, uFade: { value: 0 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float uTime; uniform float uVignette; uniform float uGrain; uniform float uFade;
    varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
    void main(){
      vec2 d = vUv - 0.5;
      float r2 = dot(d*vec2(0.75,1.0), d*vec2(0.75,1.0));
      // Aberration chromatique très légère vers les bords
      vec2 off = d * 0.0018 * r2 * 4.0;
      vec3 c;
      c.r = texture2D(tDiffuse, vUv + off).r;
      c.g = texture2D(tDiffuse, vUv).g;
      c.b = texture2D(tDiffuse, vUv - off).b;
      c *= mix(1.0, 1.0 - uVignette, smoothstep(0.05, 0.55, r2));
      float g = hash(vUv * vec2(1080.0,1920.0) + fract(uTime*0.618)*97.0) - 0.5;
      c += g * uGrain * (0.6 + 0.4*(1.0 - dot(c, vec3(0.333))));
      c = mix(c, vec3(0.0), uFade);
      gl_FragColor = vec4(c, 1.0);
    }`,
};

export type PostParams = { focus: number; aperture: number; bloom: number; exposure: number; vignette?: number; fade?: number; f: number; envLevel?: number };

export const Post: React.FC<PostParams> = ({ focus, aperture, bloom, exposure, vignette = 0.38, fade = 0, f, envLevel = 1 }) => {
  const { gl, scene, camera, size } = useThree();
  const { composer, bokeh, bloomPass, finish } = useMemo(() => {
    const c = new EffectComposer(gl);
    c.addPass(new RenderPass(scene, camera));
    const bokeh = new BokehPass(scene, camera, { focus: 5, aperture: 0.002, maxblur: 0.01 });
    c.addPass(bokeh);
    const bloomPass = new UnrealBloomPass(new THREE.Vector2(size.width / 2, size.height / 2), 0.4, 0.55, 2.4);
    c.addPass(bloomPass);
    c.addPass(new OutputPass());
    const finish = new ShaderPass(FinishShader);
    c.addPass(finish);
    return { composer: c, bokeh, bloomPass, finish };
  }, [gl, scene, camera, size]);

  const env = useMemo(() => new THREE.PMREMGenerator(gl).fromScene(new RoomEnvironment(), 0.04).texture, [gl]);
  useEffect(() => {
    scene.environment = env;
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    gl.localClippingEnabled = true;
  }, [gl, scene, env]);

  useFrame(() => {
    // Reflets renforcés pour les métaux et le glaçage (envMap explicite)
    scene.traverse((o) => {
      const mat = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
      if (mat && !Array.isArray(mat) && mat.userData?.envBoost) {
        if (mat.envMap !== env) {
          mat.envMap = env;
          mat.needsUpdate = true;
        }
        mat.envMapIntensity = mat.userData.envBoost * 0.28 * envLevel;
      }
    });
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = exposure;
    scene.environmentIntensity = 0.28 * envLevel;
    const u = bokeh.uniforms as Record<string, { value: number }>;
    u.focus.value = focus;
    u.aperture.value = aperture * 0.001;
    u.maxblur.value = 0.012;
    bloomPass.strength = bloom * 0.55;
    finish.uniforms.uTime.value = f;
    finish.uniforms.uVignette.value = vignette;
    finish.uniforms.uFade.value = fade;
    composer.render();
  }, 1);
  return null;
};
