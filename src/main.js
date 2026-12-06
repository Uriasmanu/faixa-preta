import {
  Engine,
  Scene,
  ArcRotateCamera,
  HemisphericLight,
  DirectionalLight,
  ShadowGenerator,
  MeshBuilder,
  StandardMaterial,
  TransformNode,
  ImportMeshAsync,
  Vector3,
  Color3,
  Color4,
} from '@babylonjs/core';
import '@babylonjs/loaders/OBJ';
import { aplicarPixelado } from './pixelado.js';
import {
  LAYOUT,
  ESCALA,
  PASTA_MODELOS,
  LIMITE_X,
  LIMITE_Z,
  PORTA,
  COLCHAO,
  INICIO_JOGADOR,
} from './layout.js';

const canvas = document.getElementById('cena');
const dica = document.getElementById('dica');
const aviso = document.getElementById('aviso');
const engine = new Engine(canvas, true);
const scene = new Scene(engine);
scene.clearColor = new Color4(0.1, 0.1, 0.14, 1);

const camera = new ArcRotateCamera('camera', -Math.PI / 2, 1.0, 8, new Vector3(0, 1, 0), scene);
camera.lowerBetaLimit = 0.4;
camera.upperBetaLimit = 1.35;
camera.lowerRadiusLimit = 3.5;
camera.upperRadiusLimit = 12;
camera.wheelPrecision = 40;
camera.inputs.removeByType('ArcRotateCameraKeyboardMoveInput');
camera.attachControl(canvas, true);
aplicarPixelado(engine, camera);

const ambiente = new HemisphericLight('ambiente', new Vector3(0, 1, 0), scene);
ambiente.intensity = 0.75;
ambiente.groundColor = new Color3(0.4, 0.4, 0.45);
const sol = new DirectionalLight('sol', new Vector3(-0.4, -1, 0.5), scene);
sol.position = new Vector3(6, 12, -6);
sol.intensity = 0.65;
const sombras = new ShadowGenerator(2048, sol);
sombras.usePoissonSampling = true;

const materiais = new Map();
function material(hex) {
  if (!materiais.has(hex)) {
    const m = new StandardMaterial(`m-${hex}`, scene);
    m.diffuseColor = Color3.FromHexString(hex);
    m.specularColor = new Color3(0.05, 0.05, 0.05);
    materiais.set(hex, m);
  }
  return materiais.get(hex);
}

const obstaculos = [];

function caixa(nome, w, h, d, x, y, z, cor, pai) {
  const m = MeshBuilder.CreateBox(nome, { width: w, height: h, depth: d }, scene);
  m.position.set(x, y, z);
  m.material = material(cor);
  if (pai) m.parent = pai;
  sombras.addShadowCaster(m);
  m.receiveShadows = true;
  return m;
}

function esfera(nome, diametro, x, y, z, cor, pai) {
  const m = MeshBuilder.CreateSphere(nome, { diameter: diametro, segments: 12 }, scene);
  m.position.set(x, y, z);
  m.material = material(cor);
  if (pai) m.parent = pai;
  sombras.addShadowCaster(m);
  return m;
}

function criarColchao() {
  caixa('colchao', 1.0, 0.16, 2.0, COLCHAO.x, 0.08, COLCHAO.z, '#d8d2c4');
  caixa('cobertor', 1.04, 0.06, 1.3, COLCHAO.x, 0.19, COLCHAO.z - 0.35, '#6f7f94');
  caixa('travesseiro', 0.7, 0.12, 0.4, COLCHAO.x, 0.22, COLCHAO.z + 0.6, '#efece4');
}

async function colocar(item) {
  const resultado = await ImportMeshAsync(`${PASTA_MODELOS}/${item.modelo}.obj`, scene);
  const malhas = resultado.meshes.filter((m) => m.getTotalVertices() > 0);

  const min = new Vector3(Infinity, Infinity, Infinity);
  const max = new Vector3(-Infinity, -Infinity, -Infinity);
  malhas.forEach((m) => {
    m.computeWorldMatrix(true);
    const limitesMalha = m.getBoundingInfo().boundingBox;
    min.minimizeInPlace(limitesMalha.minimumWorld);
    max.maximizeInPlace(limitesMalha.maximumWorld);
  });

  const interno = new TransformNode(`${item.modelo}-interno`, scene);
  interno.scaling.setAll(ESCALA);
  interno.position.set(-((min.x + max.x) / 2) * ESCALA, -min.y * ESCALA, -((min.z + max.z) / 2) * ESCALA);
  resultado.meshes.forEach((m) => {
    if (!m.parent) m.parent = interno;
  });

  const raiz = new TransformNode(item.modelo, scene);
  interno.parent = raiz;
  raiz.position.set(item.x, item.y ?? 0, item.z);
  raiz.rotation.y = ((item.giro ?? 0) * Math.PI) / 180;

  malhas.forEach((m) => {
    sombras.addShadowCaster(m);
    m.receiveShadows = true;
    if (m.material?.specularColor) m.material.specularColor = new Color3(0.08, 0.08, 0.08);
  });

  if (item.bloqueia) {
    raiz.computeWorldMatrix(true);
    const limites = raiz.getHierarchyBoundingVectors(true);
    obstaculos.push({ x0: limites.min.x, x1: limites.max.x, z0: limites.min.z, z1: limites.max.z });
  }
}

function criarJogador() {
  const raiz = new TransformNode('jogador', scene);
  const pele = '#e8b48a';

  const perna = (lado) => {
    const quadril = new TransformNode(`quadril-${lado}`, scene);
    quadril.parent = raiz;
    quadril.position.set(lado * 0.15, 0.9, 0);
    caixa(`perna-${lado}`, 0.24, 0.78, 0.26, 0, -0.39, 0, '#34405f', quadril);
    caixa(`tenis-${lado}`, 0.26, 0.12, 0.36, 0, -0.84, 0.05, '#f2f2f2', quadril);
    return quadril;
  };
  const braco = (lado) => {
    const ombro = new TransformNode(`ombro-${lado}`, scene);
    ombro.parent = raiz;
    ombro.position.set(lado * 0.42, 1.45, 0);
    caixa(`manga-${lado}`, 0.2, 0.28, 0.22, 0, -0.14, 0, '#3a7bd5', ombro);
    caixa(`braco-${lado}`, 0.17, 0.4, 0.2, 0, -0.48, 0, pele, ombro);
    return ombro;
  };

  const pernaE = perna(-1);
  const pernaD = perna(1);
  const bracoE = braco(-1);
  const bracoD = braco(1);

  const corpo = new TransformNode('corpo', scene);
  corpo.parent = raiz;
  caixa('torso', 0.62, 0.72, 0.36, 0, 1.12, 0, '#3a7bd5', corpo);
  esfera('cabeca', 0.44, 0, 1.72, 0, pele, corpo);
  caixa('cabelo', 0.42, 0.16, 0.44, 0, 1.9, -0.01, '#3b2a20', corpo);
  caixa('cabelo-tras', 0.42, 0.3, 0.12, 0, 1.78, -0.18, '#3b2a20', corpo);
  esfera('olho-e', 0.06, -0.09, 1.74, 0.2, '#222222', corpo);
  esfera('olho-d', 0.06, 0.09, 1.74, 0.2, '#222222', corpo);

  raiz.position.set(INICIO_JOGADOR.x, 0, INICIO_JOGADOR.z);
  return { raiz, corpo, pernaE, pernaD, bracoE, bracoD };
}

criarColchao();
const jogador = criarJogador();
Promise.all(LAYOUT.map(colocar)).catch((erro) => console.error('Falha ao carregar modelo', erro));

const teclas = new Set();
window.addEventListener('keydown', (e) => {
  teclas.add(e.code);
  if (e.code === 'KeyE' && perto) mostrarAviso();
});
window.addEventListener('keyup', (e) => teclas.delete(e.code));

let perto = false;
let fase = 0;
let giro = 0;
let timerAviso = 0;

function mostrarAviso() {
  aviso.style.display = 'block';
  clearTimeout(timerAviso);
  timerAviso = setTimeout(() => (aviso.style.display = 'none'), 2000);
}

function livre(x, z) {
  const r = 0.3;
  if (Math.abs(x) > LIMITE_X || Math.abs(z) > LIMITE_Z) return false;
  return !obstaculos.some((o) => x > o.x0 - r && x < o.x1 + r && z > o.z0 - r && z < o.z1 + r);
}

const VELOCIDADE = 3.2;

scene.onBeforeRenderObservable.add(() => {
  const dt = engine.getDeltaTime() / 1000;
  const frente = camera.getForwardRay().direction;
  const f = new Vector3(frente.x, 0, frente.z).normalize();
  const d = new Vector3(f.z, 0, -f.x);

  let ix = 0;
  let iz = 0;
  if (teclas.has('KeyW') || teclas.has('ArrowUp')) iz += 1;
  if (teclas.has('KeyS') || teclas.has('ArrowDown')) iz -= 1;
  if (teclas.has('KeyD') || teclas.has('ArrowRight')) ix += 1;
  if (teclas.has('KeyA') || teclas.has('ArrowLeft')) ix -= 1;

  const movendo = ix !== 0 || iz !== 0;
  if (movendo) {
    const dir = f.scale(iz).add(d.scale(ix)).normalize();
    const p = jogador.raiz.position;
    const nx = p.x + dir.x * VELOCIDADE * dt;
    const nz = p.z + dir.z * VELOCIDADE * dt;
    if (livre(nx, p.z)) p.x = nx;
    if (livre(p.x, nz)) p.z = nz;

    const alvo = Math.atan2(dir.x, dir.z);
    let delta = alvo - giro;
    while (delta > Math.PI) delta -= 2 * Math.PI;
    while (delta < -Math.PI) delta += 2 * Math.PI;
    giro += delta * Math.min(1, dt * 14);
    jogador.raiz.rotation.y = giro;
    fase += dt * 10;
  } else {
    fase *= 0.8;
  }

  const balanco = movendo ? Math.sin(fase) * 0.7 : 0;
  jogador.pernaE.rotation.x = balanco;
  jogador.pernaD.rotation.x = -balanco;
  jogador.bracoE.rotation.x = -balanco * 0.8;
  jogador.bracoD.rotation.x = balanco * 0.8;
  jogador.corpo.position.y = movendo ? Math.abs(Math.sin(fase)) * 0.05 : 0;

  const p = jogador.raiz.position;
  camera.target = Vector3.Lerp(camera.target, new Vector3(p.x, 1, p.z), Math.min(1, dt * 6));

  perto = Math.hypot(p.x - PORTA.x, p.z - PORTA.z) < 1.2;
  dica.style.display = perto ? 'block' : 'none';
});

engine.runRenderLoop(() => scene.render());
window.addEventListener('resize', () => engine.resize());
