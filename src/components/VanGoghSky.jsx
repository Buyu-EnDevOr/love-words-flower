import { useMemo } from 'react'
import * as THREE from 'three'

/**
 * The Starry Night, painted in a fragment shader: deep blue sky, slow
 * swirling brush-stroke currents (domain-warped fbm), yellow stars with
 * concentric halos, a crescent moon and dark rolling hills. Fades in
 * behind ANA JÚLIA during the finale (uSky 0 -> 1).
 */
export default function VanGoghSky({ uniforms }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uTime: uniforms.uTime, uSky: uniforms.uSky },
        transparent: true,
        depthWrite: false,
        fog: false,
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime, uSky;
          varying vec2 vUv;

          float hash(vec2 p) {
            return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
          }
          float noise(vec2 p) {
            vec2 i = floor(p), f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
                       mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
          }
          float fbm(vec2 p) {
            float v = 0.0, a = 0.5;
            for (int i = 0; i < 5; i++) {
              v += a * noise(p);
              p = p * 2.03 + vec2(17.3, 9.1);
              a *= 0.55;
            }
            return v;
          }

          // one Van Gogh star: bright core + painted concentric halo rings
          vec3 star(vec2 uv, vec2 c, float r, float tw) {
            float d = length((uv - c) * vec2(1.9, 1.0));
            float core = smoothstep(r, r * 0.15, d);
            float rings = sin(d * 260.0 - uTime * 0.7) * 0.5 + 0.5;
            float halo = exp(-d * 26.0) * (0.55 + 0.45 * rings);
            vec3 col = vec3(1.0, 0.82, 0.35) * core * 1.6
                     + vec3(0.98, 0.75, 0.30) * halo * 0.85
                     + vec3(0.45, 0.62, 0.95) * exp(-d * 13.0) * 0.35;
            return col * tw;
          }

          void main() {
            vec2 uv = vUv;
            float t = uTime * 0.016;

            // swirling currents: domain-warped fbm, brush-stroke banding
            vec2 p = uv * vec2(3.4, 2.0);
            vec2 warp = vec2(fbm(p + t), fbm(p + vec2(5.2, 1.3) - t * 0.7));
            float flow = fbm(p + warp * 2.6 + vec2(t * 1.4, 0.0));
            float strokes = sin((flow * 14.0 + warp.x * 6.0) * 3.14159) * 0.5 + 0.5;

            vec3 deep  = vec3(0.015, 0.045, 0.16);
            vec3 mid   = vec3(0.05, 0.16, 0.45);
            vec3 light = vec3(0.30, 0.52, 0.85);
            vec3 sky = mix(deep, mid, smoothstep(0.15, 0.75, flow));
            sky = mix(sky, light, pow(strokes, 3.0) * 0.38 * smoothstep(0.3, 0.9, flow));
            sky += vec3(0.10, 0.22, 0.45) * pow(1.0 - uv.y, 2.0) * 0.6; // horizon glow
            sky *= 0.75 + 0.45 * uv.y;

            // stars (fixed constellation, gentle twinkle)
            sky += star(uv, vec2(0.12, 0.82), 0.016, 0.9 + 0.1 * sin(uTime * 1.3));
            sky += star(uv, vec2(0.28, 0.68), 0.012, 0.85 + 0.15 * sin(uTime * 1.7 + 2.0));
            sky += star(uv, vec2(0.44, 0.86), 0.014, 0.9 + 0.1 * sin(uTime * 1.1 + 4.0));
            sky += star(uv, vec2(0.58, 0.64), 0.010, 0.8 + 0.2 * sin(uTime * 2.0 + 1.0));
            sky += star(uv, vec2(0.70, 0.84), 0.013, 0.9 + 0.1 * sin(uTime * 1.5 + 3.0));
            sky += star(uv, vec2(0.20, 0.52), 0.009, 0.75 + 0.25 * sin(uTime * 1.9));
            sky += star(uv, vec2(0.82, 0.58), 0.010, 0.8 + 0.2 * sin(uTime * 1.4 + 5.0));
            sky += star(uv, vec2(0.36, 0.44), 0.008, 0.7 + 0.3 * sin(uTime * 2.2 + 2.0));
            sky += star(uv, vec2(0.64, 0.40), 0.008, 0.7 + 0.3 * sin(uTime * 1.8 + 4.0));

            // crescent moon, top right, with halo
            vec2 mc = vec2(0.885, 0.845);
            float md = length((uv - mc) * vec2(1.9, 1.0));
            float moonDisc = smoothstep(0.045, 0.040, md);
            float bite = smoothstep(0.040, 0.035, length((uv - mc - vec2(0.016, 0.008)) * vec2(1.9, 1.0)));
            float crescent = clamp(moonDisc - bite, 0.0, 1.0);
            sky += vec3(1.0, 0.85, 0.40) * crescent * 1.7;
            sky += vec3(0.98, 0.78, 0.35) * exp(-md * 20.0) * 0.55;
            sky += vec3(0.40, 0.58, 0.95) * exp(-md * 9.0) * 0.30;

            // dark rolling hills + cypress silhouette along the bottom
            float hill = 0.16 + 0.05 * sin(uv.x * 9.0 + 1.2) + 0.03 * fbm(vec2(uv.x * 6.0, 0.0));
            float hills = smoothstep(hill, hill - 0.012, uv.y);
            vec3 hillCol = mix(vec3(0.01, 0.03, 0.10), vec3(0.03, 0.08, 0.20), fbm(uv * vec2(8.0, 3.0)));
            sky = mix(sky, hillCol, hills * 0.92);
            // cypress flame on the left
            vec2 cp = (uv - vec2(0.065, 0.16)) * vec2(6.0, 1.15);
            float cypress = smoothstep(0.16, 0.02, length(cp - vec2(0.05 * sin(uv.y * 22.0), 0.0)))
                          * smoothstep(0.02, 0.10, uv.y) * smoothstep(0.62, 0.40, uv.y);
            sky = mix(sky, vec3(0.008, 0.025, 0.07), clamp(cypress, 0.0, 1.0) * 0.95);

            gl_FragColor = vec4(sky, uSky);
          }
        `,
      }),
    [uniforms]
  )

  return (
    <mesh position={[0, 11, -20]} material={material} renderOrder={-1} frustumCulled={false}>
      <planeGeometry args={[120, 64]} />
    </mesh>
  )
}
