import {
  Engine,
  Scene,
  ArcRotateCamera,
  HemisphericLight,
  DirectionalLight,
  ShadowGenerator,
  MeshBuilder,
  StandardMaterial,
  Vector3,
  Matrix,
  Color3,
  Color4,
} from '@babylonjs/core';
import { criarPessoa, animarPessoa } from './personagem.js';
import { aplicarPixelado } from './pixelado.js';

const OPCOES = [
  { nome: '1 Rafael', sexo: 'homem', pele: '#e8b48a', cabelo: '#3b2a20', estiloCabelo: 'curto', camiseta: '#3a7bd5', calca: '#34405f' },
  { nome: '2 Camila', sexo: 'mulher', escala: 1.02, pele: '#d9a077', cabelo: '#1c1512', estiloCabelo: 'comprido', camiseta: '#d9404f', manga: 'regata', vestido: true, calca: '#d9404f', calcado: '#2b2b2b' },
  { nome: '3 Bruno', sexo: 'homem', escala: 1.06, forca: 1.5, barriga: 0.6, pele: '#f0c4a0', estiloCabelo: 'careca', barba: true, cabelo: '#2b2018', camiseta: '#8a8f98', bermuda: true, calca: '#1f1f24', calcado: '#2b2b2b' },
  { nome: '4 Juliana', sexo: 'mulher', escala: 0.86, pele: '#f3cdb0', cabelo: '#b5502b', estiloCabelo: 'rabo', faixa: '#ffd24a', camiseta: '#e86a9a', bermuda: true, calca: '#2d3a5a', mochila: '#e86a9a' },
  { nome: '5 Marcos', sexo: 'homem', escala: 1.14, forca: 0.82, nariz: 1.3, pele: '#7a4a2e', cabelo: '#141010', estiloCabelo: 'afro', oculos: true, camiseta: '#e9b933', calca: '#5a4632', calcado: '#3a2a1e' },
  { nome: '6 Aline', sexo: 'mulher', escala: 0.97, pele: '#6b4128', cabelo: '#161010', estiloCabelo: 'coque', camiseta: '#25406e', manga: 'curta', vestido: true, calca: '#25406e', calcado: '#e8e8e8' },
  { nome: '7 Diego', sexo: 'homem', escala: 1.04, forca: 0.8, pele: '#d9a077', cabelo: '#2b1d14', estiloCabelo: 'curto', bone: '#c0392b', oculos: true, camiseta: '#7b8089', manga: 'longa', calca: '#3e5a8a', mochila: '#1f1f24' },
  { nome: '8 Helena', sexo: 'mulher', escala: 0.9, forca: 1.1, nariz: 1.2, pele: '#efc7a8', cabelo: '#b8b8bc', estiloCabelo: 'curto', oculos: true, camiseta: '#7b4fa0', manga: 'longa', vestido: true, calca: '#a88fc4', calcado: '#5a4632' },
  { nome: '9 Tiago', sexo: 'homem', escala: 1.0, forca: 1.3, barriga: 0.3, pele: '#e8b48a', cabelo: '#6b4a2a', estiloCabelo: 'curto', gorro: '#c8602a', barba: true, camiseta: '#8a2b2b', calca: '#4b5a3a', calcado: '#3a2a1e' },
  { nome: '10 Léo', sexo: 'homem', escala: 0.68, cabeca: 1.3, forca: 0.9, pele: '#c68a62', cabelo: '#1a120d', estiloCabelo: 'curto', capuz: true, camiseta: '#2f6fbd', manga: 'longa', bermuda: true, calca: '#2b2b30', calcado: '#e8e8e8', mochila: '#e9b933' },
];

const canvas = document.getElementById('cena');
const engine = new Engine(canvas, true);
const scene = new Scene(engine);
scene.clearColor = new Color4(0.13, 0.14, 0.18, 1);

const camera = new ArcRotateCamera('camera', -Math.PI / 2, 1.25, 10.5, new Vector3(0, 0.95, 0), scene);
camera.lowerBetaLimit = 0.3;
camera.upperBetaLimit = 1.5;
camera.lowerRadiusLimit = 3;
camera.upperRadiusLimit = 20;
camera.wheelPrecision = 40;
camera.attachControl(canvas, true);
aplicarPixelado(engine, camera, { tamanho: 2 });

const ambiente = new HemisphericLight('ambiente', new Vector3(0, 1, 0), scene);
ambiente.intensity = 0.85;
ambiente.groundColor = new Color3(0.4, 0.4, 0.45);
const sol = new DirectionalLight('sol', new Vector3(-0.3, -1, 0.6), scene);
sol.position = new Vector3(4, 10, -6);
sol.intensity = 0.6;
const sombras = new ShadowGenerator(2048, sol);
sombras.usePoissonSampling = true;

const chao = MeshBuilder.CreateGround('chao', { width: 16, height: 8 }, scene);
const chaoMat = new StandardMaterial('chao-mat', scene);
chaoMat.diffuseColor = new Color3(0.22, 0.23, 0.28);
chaoMat.specularColor = new Color3(0, 0, 0);
chao.material = chaoMat;
chao.receiveShadows = true;

const pessoas = OPCOES.map((op, i) => {
  const pessoa = criarPessoa(scene, op);
  const coluna = i % 5;
  const fila = Math.floor(i / 5);
  const deslocamento = fila === 0 ? -0.6 : 0.6;
  pessoa.raiz.position.set((coluna - 2) * 2.3 + deslocamento, 0, fila === 0 ? 1.5 : -1.5);
  pessoa.raiz.rotation.y = Math.PI;
  pessoa.malhas.forEach((m) => {
    sombras.addShadowCaster(m);
    m.receiveShadows = true;
    m.metadata = { indice: i };
  });

  const rotulo = document.createElement('div');
  rotulo.className = 'rotulo';
  rotulo.textContent = op.nome;
  document.body.appendChild(rotulo);

  return { pessoa, rotulo, fase: 0, andando: false, intensidade: 0 };
});

const foco = Number(new URLSearchParams(location.search).get('foco'));
if (foco >= 1 && foco <= pessoas.length) {
  const alvo = pessoas[foco - 1].pessoa.raiz.position;
  camera.target = new Vector3(alvo.x, 1.3, alvo.z);
  camera.radius = 2.4;
  camera.beta = 1.4;
}

scene.onPointerObservable.add((info) => {
  if (info.type !== 1 || !info.pickInfo?.hit) return;
  const indice = info.pickInfo.pickedMesh?.metadata?.indice;
  if (indice !== undefined) pessoas[indice].andando = !pessoas[indice].andando;
});

scene.onBeforeRenderObservable.add(() => {
  const dt = engine.getDeltaTime() / 1000;
  const largura = engine.getRenderWidth();
  const altura = engine.getRenderHeight();
  const transformacao = scene.getTransformMatrix();
  const viewport = camera.viewport.toGlobal(largura, altura);

  pessoas.forEach((p) => {
    const alvo = p.andando ? 1 : 0;
    p.intensidade += (alvo - p.intensidade) * Math.min(1, dt * 8);
    if (p.andando) p.fase += dt * 8;
    animarPessoa(p.pessoa, p.fase, p.intensidade);

    const base = p.pessoa.raiz.position;
    const tela = Vector3.Project(new Vector3(base.x, -0.12, base.z), Matrix.Identity(), transformacao, viewport);
    const escala = engine.getHardwareScalingLevel();
    p.rotulo.style.left = `${tela.x * escala}px`;
    p.rotulo.style.top = `${tela.y * escala}px`;
  });
});

engine.runRenderLoop(() => scene.render());
window.addEventListener('resize', () => engine.resize());
