import {
  MeshBuilder,
  Mesh,
  StandardMaterial,
  DynamicTexture,
  TransformNode,
  Color3,
} from '@babylonjs/core';

const cacheMateriais = new WeakMap();
const ALTURA_CABECA = 1.69;

function escurecer(hex, fator) {
  const c = Color3.FromHexString(hex);
  return new Color3(c.r * fator, c.g * fator, c.b * fator);
}

function desenharTextura(scene, hex, tipo) {
  const lado = 128;
  const textura = new DynamicTexture(`tex-${tipo}-${hex}`, { width: lado, height: lado }, scene, true);
  const ctx = textura.getContext();
  ctx.fillStyle = hex;
  ctx.fillRect(0, 0, lado, lado);

  const sombra = (a) => `rgba(0,0,0,${a})`;
  const brilho = (a) => `rgba(255,255,255,${a})`;
  if (tipo === 'tecido') {
    for (let i = -lado; i < lado * 2; i += 6) {
      ctx.strokeStyle = sombra(0.05);
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + lado, lado);
      ctx.stroke();
      ctx.strokeStyle = brilho(0.035);
      ctx.beginPath();
      ctx.moveTo(i + 3, 0);
      ctx.lineTo(i + 3 + lado, lado);
      ctx.stroke();
    }
  } else if (tipo === 'cabelo') {
    for (let x = 0; x < lado; x += 3) {
      ctx.fillStyle = (x / 3) % 2 ? sombra(0.12) : brilho(0.06);
      ctx.fillRect(x, 0, 2, lado);
    }
  } else if (tipo === 'pele') {
    for (let i = 0; i < 700; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? sombra(0.05) : brilho(0.05);
      ctx.fillRect(Math.random() * lado, Math.random() * lado, 2, 2);
    }
  }
  textura.update();
  return textura;
}

function material(scene, hex, tipo = 'liso') {
  let mapa = cacheMateriais.get(scene);
  if (!mapa) {
    mapa = new Map();
    cacheMateriais.set(scene, mapa);
  }
  const chave = `${tipo}-${hex}`;
  if (!mapa.has(chave)) {
    const m = new StandardMaterial(`pessoa-${chave}`, scene);
    if (tipo === 'liso') {
      m.diffuseColor = Color3.FromHexString(hex);
    } else {
      m.diffuseTexture = desenharTextura(scene, hex, tipo);
      m.diffuseColor = new Color3(1, 1, 1);
    }
    m.emissiveColor = escurecer(hex, 0.12);
    m.specularColor = new Color3(0.03, 0.03, 0.03);
    m.backFaceCulling = false;
    mapa.set(chave, m);
  }
  return mapa.get(chave);
}

/**
 * Cria uma pessoa 3D procedural, de pé no ponto (0,0,0), olhando para +z.
 * Retorna a raiz, as articulações para animar e a lista de malhas.
 */
export function criarPessoa(scene, opcoes = {}) {
  const o = {
    sexo: 'homem',
    escala: 1,
    forca: 1,
    barriga: 0,
    cabeca: 1,
    nariz: 1,
    pele: '#e8b48a',
    cabelo: '#3b2a20',
    estiloCabelo: 'curto',
    barba: false,
    oculos: false,
    camiseta: '#3a7bd5',
    manga: 'curta',
    capuz: false,
    vestido: false,
    calca: '#34405f',
    bermuda: false,
    calcado: '#f2f2f2',
    bone: null,
    gorro: null,
    faixa: null,
    mochila: null,
    ...opcoes,
  };
  const malhas = [];
  const raiz = new TransformNode('pessoa', scene);
  const mulher = o.sexo === 'mulher';

  const tipos = new Map([
    [o.pele, 'pele'],
    [o.cabelo, 'cabelo'],
    ...[o.camiseta, o.calca, o.bone, o.gorro, o.faixa, o.mochila].filter(Boolean).map((c) => [c, 'tecido']),
  ]);
  const tipoDe = (cor) => tipos.get(cor) ?? 'liso';

  const registrar = (m, pai) => {
    m.parent = pai;
    malhas.push(m);
    return m;
  };
  const cilindro = (pai, dTopo, dBase, altura, cor, x, y, z, tess = 16) => {
    const m = MeshBuilder.CreateCylinder(
      'cil',
      { diameterTop: dTopo, diameterBottom: dBase, height: altura, tessellation: tess },
      scene,
    );
    m.position.set(x, y, z);
    m.material = material(scene, cor, tipoDe(cor));
    return registrar(m, pai);
  };
  const esfera = (pai, d, cor, x, y, z, sx = 1, sy = 1, sz = 1) => {
    const m = MeshBuilder.CreateSphere('esf', { diameter: d, segments: 16 }, scene);
    m.position.set(x, y, z);
    m.scaling.set(sx, sy, sz);
    m.material = material(scene, cor, tipoDe(cor));
    return registrar(m, pai);
  };
  const caixa = (pai, w, h, d, cor, x, y, z) => {
    const m = MeshBuilder.CreateBox('cx', { width: w, height: h, depth: d }, scene);
    m.position.set(x, y, z);
    m.material = material(scene, cor, tipoDe(cor));
    return registrar(m, pai);
  };

  const ombro = (mulher ? 0.33 : 0.4) * o.forca;
  const cintura = (mulher ? 0.26 : 0.31) * o.forca;
  const quadril = (mulher ? 0.37 : 0.34) * o.forca;
  const pernaAltura = 0.86;

  const corpo = new TransformNode('corpo', scene);
  corpo.parent = raiz;

  const torso = cilindro(corpo, ombro, mulher ? quadril : cintura + 0.02, 0.6, o.camiseta, 0, 1.2, 0, 24);
  torso.scaling.z = 0.62;
  if (o.barriga > 0) {
    esfera(corpo, 0.36 * o.forca, o.camiseta, 0, 1.06, 0.05, 1, 0.85, 0.6 + o.barriga * 0.5);
  }
  cilindro(corpo, 0.1, 0.11, 0.12, o.pele, 0, 1.55, 0);

  const cabecaNo = new TransformNode('cabeca', scene);
  cabecaNo.parent = corpo;
  cabecaNo.position.set(0, ALTURA_CABECA, 0);
  cabecaNo.scaling.setAll(o.cabeca);
  const y = (valor) => valor - ALTURA_CABECA;

  esfera(cabecaNo, 0.24, o.pele, 0, 0, 0, 1, 1.15, 1.02);
  esfera(cabecaNo, 0.04, o.pele, -0.122, y(1.69), 0, 0.5, 1, 1);
  esfera(cabecaNo, 0.04, o.pele, 0.122, y(1.69), 0, 0.5, 1, 1);
  esfera(cabecaNo, 0.03, '#1b1b1b', -0.045, y(1.7), 0.115);
  esfera(cabecaNo, 0.03, '#1b1b1b', 0.045, y(1.7), 0.115);
  caixa(cabecaNo, 0.05, 0.012, 0.01, o.cabelo, -0.045, y(1.735), 0.12);
  caixa(cabecaNo, 0.05, 0.012, 0.01, o.cabelo, 0.045, y(1.735), 0.12);
  esfera(cabecaNo, 0.035 * o.nariz, o.pele, 0, y(1.67), 0.12 + 0.005 * o.nariz, 1, 1.1, 1.3);
  caixa(cabecaNo, 0.05, 0.008, 0.01, '#9c5a4a', 0, y(1.635), 0.115);

  const cabelo = (d, slice, yy, z, inclina, cor = o.cabelo) => {
    const m = MeshBuilder.CreateSphere(
      'cabelo',
      { diameter: d, slice, segments: 16, sideOrientation: Mesh.DOUBLESIDE },
      scene,
    );
    m.position.set(0, y(yy), z);
    m.rotation.x = inclina;
    m.material = material(scene, cor, tipoDe(cor));
    return registrar(m, cabecaNo);
  };
  const estilo = o.estiloCabelo;
  if (estilo !== 'careca') {
    cabelo(estilo === 'afro' ? 0.34 : 0.265, estilo === 'afro' ? 0.75 : 0.58, 1.725, -0.02, 0.3);
  }
  if (estilo === 'comprido') caixa(cabecaNo, 0.25, 0.42, 0.07, o.cabelo, 0, y(1.52), -0.115);
  if (estilo === 'rabo') {
    esfera(cabecaNo, 0.06, o.cabelo, 0, y(1.72), -0.14);
    cilindro(cabecaNo, 0.07, 0.03, 0.34, o.cabelo, 0, y(1.52), -0.17, 10);
  }
  if (estilo === 'coque') esfera(cabecaNo, 0.12, o.cabelo, 0, y(1.84), -0.07);
  if (o.bone) {
    cabelo(0.275, 0.52, 1.73, -0.01, 0.2, o.bone);
    caixa(cabecaNo, 0.2, 0.012, 0.11, o.bone, 0, y(1.745), 0.155);
  }
  if (o.gorro) {
    cabelo(0.28, 0.6, 1.735, -0.01, 0.25, o.gorro);
    cilindro(cabecaNo, 0.27, 0.27, 0.04, o.gorro, 0, y(1.695), -0.008, 20);
    esfera(cabecaNo, 0.05, o.gorro, 0, y(1.87), -0.03);
  }
  if (o.faixa) cilindro(cabecaNo, 0.255, 0.255, 0.03, o.faixa, 0, y(1.74), -0.005, 20);
  if (o.barba) esfera(cabecaNo, 0.2, o.cabelo, 0, y(1.63), 0.035, 1, 0.55, 0.9);
  if (o.oculos) {
    [-0.045, 0.045].forEach((x) => {
      const a = MeshBuilder.CreateTorus('oculos', { diameter: 0.07, thickness: 0.008, tessellation: 20 }, scene);
      a.position.set(x, y(1.7), 0.125);
      a.rotation.x = Math.PI / 2;
      a.material = material(scene, '#222222');
      registrar(a, cabecaNo);
    });
    caixa(cabecaNo, 0.03, 0.008, 0.008, '#222222', 0, y(1.705), 0.128);
  }
  if (o.capuz) esfera(corpo, 0.22, o.camiseta, 0, 1.56, -0.1, 1.1, 0.7, 0.8);
  if (o.mochila) {
    caixa(corpo, ombro * 0.85, 0.42, 0.16, o.mochila, 0, 1.22, -0.17);
    caixa(corpo, ombro * 0.6, 0.18, 0.04, o.mochila, 0, 1.12, -0.26);
  }

  const braco = (lado) => {
    const pivo = new TransformNode(`ombro-${lado}`, scene);
    pivo.parent = raiz;
    pivo.position.set(lado * (ombro / 2 + 0.035), 1.46, 0);
    const longa = o.manga === 'longa';
    const espessura = o.forca > 1.1 ? 1.2 : o.forca < 0.9 ? 0.85 : 1;
    cilindro(pivo, 0.09 * espessura, 0.08 * espessura, 0.3, o.pele, 0, -0.15, 0, 12);
    cilindro(pivo, 0.075 * espessura, 0.06 * espessura, 0.28, longa ? o.camiseta : o.pele, 0, -0.44, 0, 12);
    esfera(pivo, 0.07, o.pele, 0, -0.6, 0);
    if (o.manga === 'curta') cilindro(pivo, 0.105 * espessura, 0.1 * espessura, 0.17, o.camiseta, 0, -0.085, 0, 12);
    if (longa) cilindro(pivo, 0.105 * espessura, 0.1 * espessura, 0.3, o.camiseta, 0, -0.15, 0, 12);
    esfera(pivo, 0.1 * espessura, o.manga === 'regata' ? o.pele : o.camiseta, 0, 0, 0);
    return pivo;
  };

  const perna = (lado) => {
    const pivo = new TransformNode(`quadril-${lado}`, scene);
    pivo.parent = raiz;
    pivo.position.set(lado * (quadril / 4 + 0.01), 0.9, 0);
    const grossura = o.forca;
    if (o.vestido) {
      cilindro(pivo, 0.12 * grossura, 0.08, pernaAltura - 0.05, o.pele, 0, -0.42, 0);
    } else if (o.bermuda) {
      cilindro(pivo, 0.17 * grossura, 0.15 * grossura, 0.42, o.calca, 0, -0.21, 0);
      cilindro(pivo, 0.13 * grossura, 0.09, 0.42, o.pele, 0, -0.63, 0);
    } else {
      cilindro(pivo, 0.17 * grossura, 0.11, pernaAltura - 0.05, o.calca, 0, -0.42, 0);
    }
    caixa(pivo, 0.11, 0.07, 0.26, o.calcado, 0, -0.865, 0.05);
    return pivo;
  };

  if (o.vestido) {
    cilindro(raiz, cintura * 1.0, 0.55 * o.forca, 0.6, o.calca, 0, 0.62, 0, 24).scaling.z = 0.75;
  } else {
    cilindro(raiz, quadril * 0.98, quadril, 0.12, o.calca, 0, 0.84, 0, 24).scaling.z = 0.62;
  }

  const articulacoes = {
    pernaE: perna(-1),
    pernaD: perna(1),
    bracoE: braco(-1),
    bracoD: braco(1),
    corpo,
  };

  raiz.scaling.setAll(o.escala);
  return { raiz, malhas, ...articulacoes };
}

/** Balança braços e pernas. `intensidade` vai de 0 (parado) a 1 (andando). */
export function animarPessoa(pessoa, fase, intensidade = 1) {
  const balanco = Math.sin(fase) * 0.7 * intensidade;
  pessoa.pernaE.rotation.x = balanco;
  pessoa.pernaD.rotation.x = -balanco;
  pessoa.bracoE.rotation.x = -balanco * 0.8;
  pessoa.bracoD.rotation.x = balanco * 0.8;
  pessoa.corpo.position.y = Math.abs(Math.sin(fase)) * 0.03 * intensidade;
}
