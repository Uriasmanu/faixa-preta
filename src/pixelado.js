import { Effect, PostProcess } from '@babylonjs/core';

const FRAGMENTO = `
precision highp float;
varying vec2 vUV;
uniform sampler2D textureSampler;
uniform float niveis;

float b2(vec2 p) {
  p = mod(p, 2.0);
  if (p.x < 1.0 && p.y < 1.0) return 0.0;
  if (p.x >= 1.0 && p.y < 1.0) return 2.0;
  if (p.x < 1.0 && p.y >= 1.0) return 3.0;
  return 1.0;
}

float bayer4(vec2 p) {
  p = floor(p);
  return (4.0 * b2(p) + b2(floor(p / 2.0))) / 16.0;
}

void main() {
  vec4 cor = texture2D(textureSampler, vUV);
  float tom = bayer4(gl_FragCoord.xy) - 0.5;
  cor.rgb = floor(cor.rgb * niveis + 0.5 + tom * 0.6) / niveis;
  gl_FragColor = cor;
}
`;

/**
 * Dá aparência pixelada: renderiza em baixa resolução, reduz as cores e aplica trama.
 * O parâmetro `?pixel=N` na URL troca o tamanho do pixel; `?pixel=0` desliga.
 */
export function aplicarPixelado(engine, camera, { tamanho = 3, cores = 16 } = {}) {
  const param = new URLSearchParams(location.search).get('pixel');
  const n = param === null ? tamanho : Number(param);
  if (!n) return;

  engine.setHardwareScalingLevel(n);
  Effect.ShadersStore.posterizarFragmentShader = FRAGMENTO;
  const efeito = new PostProcess('posterizar', 'posterizar', ['niveis'], null, 1, camera);
  efeito.onApply = (e) => e.setFloat('niveis', cores);
}
