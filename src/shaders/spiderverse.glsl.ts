export const spiderverseFragment = /* glsl */ `
precision highp float;
uniform sampler2D uTex;
uniform float uTime;
uniform float uIntensity;   // 0 = limpo, 1 = efeito cheio
uniform vec2 uResolution;
varying vec2 vUv;

float halftone(vec2 uv, float scale) {
  vec2 p = fract(uv * scale) - 0.5;
  return smoothstep(0.35, 0.36, length(p));
}

void main() {
  vec2 uv = vUv;
  // aberracao cromatica
  float a = 0.004 * uIntensity;
  vec3 col;
  col.r = texture2D(uTex, uv + vec2(a, 0.0)).r;
  col.g = texture2D(uTex, uv).g;
  col.b = texture2D(uTex, uv - vec2(a, 0.0)).b;
  // reticula de pontos nas sombras
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  float dots = halftone(uv, uResolution.x / 6.0);
  col = mix(col, col * dots, (1.0 - lum) * 0.5 * uIntensity);
  gl_FragColor = vec4(col, 1.0);
}
`;

export const fullscreenVertex = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position, 1.0); }
`;
