export const ESCALA = 0.2;
export const PASTA_MODELOS = 'assets/kenney-furniture';

export const LIMITE_X = 2.6;
export const LIMITE_Z = 2.6;
export const PORTA = { x: 2, z: 2.3 };
export const COLCHAO = { x: -2.4, z: 1.95 };
export const INICIO_JOGADOR = { x: 0, z: -1.6 };

const piso = [];
for (let x = -2; x <= 2; x += 2) {
  for (let z = -2; z <= 2; z += 2) piso.push({ modelo: 'floorFull', x, z, y: -0.1 });
}

const paredeFundo = [
  { modelo: 'wallWindow', x: -2, z: 3.05 },
  { modelo: 'wall', x: 0, z: 3.05 },
  { modelo: 'wallDoorway', x: 2, z: 3.05 },
];

const paredeEsquerda = [-2, 0, 2].map((z) => ({ modelo: 'wall', x: -3.05, z, giro: -90 }));
const paredeDireita = [-2, 0, 2].map((z) => ({ modelo: 'wall', x: 3.05, z, giro: 90 }));

const cozinhaPequena = [
  { modelo: 'kitchenFridgeSmall', x: -2.65, z: -2.5, giro: -90, bloqueia: true },
  { modelo: 'kitchenSink', x: -2.55, z: -1.65, giro: -90, bloqueia: true },
  { modelo: 'kitchenStove', x: -2.55, z: -0.8, giro: -90, bloqueia: true },
];

const quarto = [
  { modelo: 'cardboardBoxClosed', x: -1.5, z: 2.7, bloqueia: true },
  { modelo: 'lampRoundTable', x: -1.5, z: 2.7, y: 0.56 },
];

const sala = [
  { modelo: 'cardboardBoxOpen', x: 0, z: 2.75, bloqueia: true },
  { modelo: 'televisionVintage', x: 0, z: 2.75, y: 0.56 },
  { modelo: 'table', x: 2.0, z: -0.4, bloqueia: true },
  { modelo: 'chair', x: 0.85, z: -0.4, giro: -90, bloqueia: true },
  { modelo: 'trashcan', x: 2.7, z: -2.6, bloqueia: true },
];

export const LAYOUT = [
  ...piso,
  ...paredeFundo,
  ...paredeEsquerda,
  ...paredeDireita,
  ...cozinhaPequena,
  ...quarto,
  ...sala,
];
