# Faixa Preta — Spec de design

Data: 2026-11-15
Status: rascunho em evolução

Legenda: **[Decidido]** foi dito ou aceito pela autora. **[Proposta]** é sugestão minha, ainda não confirmada.

## 1. Intenção

Faixa Preta é um RPG solo e offline em que o jiu-jitsu é o centro do jogo. **[Decidido]**

A autora ainda não explicou por que quer fazer o jogo nem como imagina uma sessão típica. A experiência abaixo é uma **[Proposta]**:

- A pessoa joga como um(a) praticante que começa na faixa branca e tenta chegar à faixa preta.
- Ela anda por uma casa, uma cidade e uma academia, treina, faz sparring, aprende técnicas e compete.
- O jogo é **3D**. **[Decidido]**
- A luta deve ter a sensação dos jogos de luta clássicos, como Street Fighter e Mortal Kombat. **[Decidido]** O formato exato no 3D está em aberto (seção 11).

## 2. Objetivos

- Rodar 100% offline, sem conta, sem servidor e sem internet. **[Decidido]**
- Ser jogado por uma pessoa só. **[Decidido]**
- Ter luta animada, com peso e impacto de jogo de luta. **[Decidido]**
- Dar sensação de progressão de faixa (branca até preta). **[Proposta]**
- Ser viável para uma pessoa desenvolver sozinha, evitando ferramentas desnecessárias. **[Decidido]**

## 3. Não objetivos

- Multiplayer, ranking online ou qualquer funcionalidade de rede. **[Decidido]**
- Pixel art e jogo 2D. A autora comparou os dois protótipos e preferiu o 3D. **[Decidido]**
- Simulação fiel e completa de todas as técnicas de jiu-jitsu. **[Proposta]**

## 4. Anti-objetivos

Ainda não discutidos com a autora. Candidatos **[Proposta]**:

- Exigir internet para jogar, ou ferramentas pesadas sem necessidade.
- Deixar o jiu-jitsu virar só troca de golpes, sem a estratégia de posição que o caracteriza.
- Depender de animações de contato entre dois corpos feitas à mão em grande quantidade, o que é inviável para uma pessoa só.

## 5. Restrições

- Plataforma: navegador, com JavaScript. **[Decidido]**
- Evitar ferramentas e dependências desnecessárias. Isso não obriga o jogo a ficar em HTML puro: bundler, módulos ES ou npm entram se trouxerem benefício real. **[Decidido]**
- Dimensão: 3D. **[Decidido]**
- Assets (modelos, texturas, animações) com licença que permita uso em jogo. Conferir a licença de cada pacote. **[Proposta]**

## 6. Abordagens consideradas

### Dimensão
- **3D (escolhida):** a autora viu um teste da casa nas duas versões e preferiu o 3D. **[Decidido]**
- **2D com pixel art (descartada e removida):** o protótipo com Phaser e o pacote LimeZu foi apagado do projeto.

O custo do 3D, já discutido: modelos e animações em vez de sprites, e as cenas de contato entre dois corpos (queda, raspagem, finalização) são difíceis de animar bem sozinha.

### Motor
- **Babylon.js (escolhido):** traz física, colisão, animação de personagem e câmera prontas, e se parece com o Phaser na organização. Foi minha escolha, e a autora aceitou ao seguir com o teste. **[Proposta]**
- **Three.js (descartado):** mais popular, mas exige montar física e lógica de jogo sozinha.
- **PlayCanvas (descartado):** o fluxo gira em torno de um editor online.
- **Phaser (descartado para o jogo):** é só 2D.

### Estilo da luta no 3D (em aberto)
- **Luta lateral em tempo real, com câmera presa de lado (2.5D):** personagens 3D que se movem num plano, como em Street Fighter 4 e 5. É o que mais se aproxima do pedido original.
- **Luta com câmera livre em arena 3D:** mais liberdade e mais trabalho de controle e animação.
- **Híbrido:** parte em pé em tempo real e, depois de uma queda, uma sequência de chão por posições com animações curtas. É minha recomendação, porque preserva a estratégia de posição do jiu-jitsu.
- Efeitos que dão peso à luta e custam pouco: hitboxes, hit stop (pausa curta no impacto), tremor de câmera. **[Proposta]**

### Estilo do personagem principal: dois modelos

**[Decidido]** pela autora: o jogo usa **dois modelos 3D diferentes** para o mesmo personagem principal, trocados conforme o modo de jogo:

- **Exploração** (andar por casa, cidade, academia): modelo **chibi** — traço arredondado e fofo, mas **sem** a cabeça desproporcional clássica do chibi (a autora pediu explicitamente para não exagerar a cabeça). Corpo com proporção mais normal, só com as formas suavizadas/arredondadas.
- **Luta**: modelo com **proporções humanas normais**, vestindo o kimono (gi) de jiu-jitsu — referência visual: tecido azul-marinho, gola dobrada, faixa amarrada, patches no ombro/peito, calça com cordão, descalço. Esse modelo é o que aparece golpeando e nas posições de chão, por isso precisa de membros bem legíveis (ver "Estilo da luta no 3D" acima).

Pontos ainda em aberto sobre esse modelo de luta, ver seção 11.

### Fonte dos modelos e animações
- **Personagem provisório por código (feito):** caixas e esferas, com animação de caminhada por rotação das partes. Serve para construir e testar. **[Proposta]**
- **Mixamo (grátis, exige conta):** animações de luta e agarrar, aplicadas a um personagem. Não tem finalizações de jiu-jitsu prontas. **[Proposta]**
- **Kenney e Quaternius (CC0):** modelos 3D de personagens, móveis e cidade. **[Proposta]**
- **Blender:** necessário para criar animações de chão e de contato à mão. Fica para depois.
- Não há garantia de animação de duas pessoas em contato com qualidade de estúdio. **[Proposta]**

## 7. Decisões técnicas

- Babylon.js (`@babylonjs/core`), instalado pelo npm e empacotado no projeto, nunca carregado por CDN, para garantir o funcionamento offline. **[Decidido]**
- Vite com módulos ES. Foi aprovado pela autora com a condição de facilitar o trabalho de ambientação com repositórios git e assets. **[Decidido]**
- Repositórios de assets entram como arquivos em `public/` ou `src/assets/`, ou como dependência com `npm install github:usuario/repo` quando o repositório for um pacote. Sempre conferir a licença. **[Proposta]**
- Estilo visual: mistura de 3D com iluminação e sombras reais e aparência pixelada. **[Decidido]** pela autora. Técnica: renderizar em baixa resolução, ampliar sem suavizar, reduzir as cores e aplicar trama de pontos (`src/pixelado.js`). O tamanho do pixel muda com `?pixel=N` na URL, e `?pixel=0` desliga. **[Proposta]**
- Salvamento do progresso em `localStorage`, funcionando offline. **[Proposta]**
- Distribuição possível depois: HTML5 no itch.io, ou empacotamento com Electron ou Tauri. Fora do escopo inicial.

## 8. Primeiro cenário: casa

**[Decidido]** pela autora: o primeiro cenário é o personagem dentro de casa, com roupas casuais.

**[Decidido]** pela autora: o personagem começa **pobre**, com um colchão no chão para dormir e pouca mobília. Tema central do começo do jogo, que sugere uma progressão de vida junto com a de faixa. **[Proposta]**

Cena 3D na página principal (`index.html`). O cenário usa modelos do Furniture Kit do Kenney (CC0); o personagem ainda é feito de formas simples:

- Cômodo único de 6 x 6 m, com quarto, sala e cozinha integrados. A autora achou o tamanho anterior (12 x 10 m) espaçoso demais para quem tem pouco. **[Decidido]**
- Colchão no chão com cobertor e travesseiro, feito de formas simples. **[Decidido]**
- Pouca mobília: caixa de papelão como criado-mudo com abajur, TV antiga sobre outra caixa, mesa com uma cadeira e uma cozinha mínima (geladeira pequena, pia, fogão e lixeira). **[Proposta]**
- Paredes e piso montados com as peças modulares do kit, com uma janela e uma porta. **[Proposta]**
- A disposição dos móveis fica em `src/layout.js`, com posição e giro de cada modelo. **[Proposta]**
- Câmera em terceira pessoa, que gira com o mouse e dá zoom com a roda. A parede da frente é aberta para a câmera ver o cômodo. **[Proposta]**
- Porta na parede do fundo. Perto dela aparece "[E] Sair de casa", e por enquanto o jogo avisa que a cidade ainda não existe. **[Proposta]**
- Personagem: camiseta azul, calça escura e tênis branco, com passo e balanço dos braços. **[Proposta]**
- Controles: setas ou WASD para andar, E para interagir. **[Proposta]**
- Móveis com colisão e sombras. **[Proposta]**

## 9. Estrutura do projeto

```
index.html                         página do jogo
package.json
vite.config.js
src/main.js                        cena, personagem, câmera e controles
src/layout.js                      lista de modelos e posições da casa
public/assets/kenney-furniture/    modelos OBJ do Kenney (CC0)
docs/superpowers/specs/
```

Como rodar: `npm install` uma vez e depois `npm run dev`, que mostra o endereço local. `npm run build` gera a versão final em `dist/`.

## 10. Assets

Não conheço biblioteca no GitHub com cenários prontos de academia de jiu-jitsu. Fontes a avaliar para o 3D, sempre conferindo a licença:

- Kenney.nl (CC0): modelos 3D de personagens, móveis e cidade.
- Quaternius (CC0): modelos 3D de personagens e ambientes.
- Mixamo: animações de personagem, grátis, com conta.

**Em uso no 3D [Decidido]:** Furniture Kit do Kenney, licença CC0 (uso comercial permitido, crédito opcional). São 120 modelos em OBJ, com cores simples e sem texturas. Os modelos usados ficam em `public/assets/kenney-furniture/`, na escala 0,2 (uma peça de parede de 10 unidades vira 2 m).

**Baixado e ainda não usado:** Furniture Pack do Quaternius (CC0), com 23 modelos em OBJ, FBX e Blend. Pode complementar peças que faltam no kit do Kenney, como um guarda-roupa de verdade.

O pixel art foi descartado: o LimeZu, os lutadores 2D e o Phaser foram removidos do projeto.

## 11. Em aberto (decisões da autora)

1. Qual é o motivo de fazer o jogo e como é uma sessão típica?
2. Qual o formato da luta no 3D: lateral em 2.5D, câmera livre ou híbrido com chão por posições?
3. O que o personagem faz na academia para evoluir (treinar, sparring, aprender técnicas)?
4. Existe uma história com personagens ou o foco é a carreira de lutador?
5. Quais técnicas entram na primeira versão?
6. Qual o tamanho do pixel e quantas cores: bem grosso (retrô forte) ou fino (quase realista)?
7. Como se vence o jogo: chegar à faixa preta, ganhar um campeonato ou outro objetivo?
8. ~~Qual personagem 3D de verdade usar no lugar do modelo de caixas~~ — respondido: dois modelos próprios, modelados no Blender (ver seção 6, "Estilo do personagem principal").
9. ~~O personagem principal é homem ou mulher?~~ — respondido: mulher, pele morena, igual à referência do gi. (Substitui a descrição anterior de "jovem moreno".)
10. ~~Cor da faixa do modelo de luta~~ — respondido: preta, igual à referência, mesmo o jogo progredindo de faixa branca até preta (a cor da faixa no jogo deve ser trocável depois, para refletir a progressão).
11. ~~Patches/logos do gi~~ — respondido: gi liso, sem patches nem logos.
12. Como é a transição visual entre o modelo chibi (exploração) e o modelo de luta (combate) — troca instantânea ao entrar na luta, ou alguma animação/corte de cena?

## 12. Deixado para quem for construir

- Fórmulas de combate, balanceamento e número de técnicas.
- Escolha final dos modelos e das animações.
- Nome dos personagens, textos e diálogos.
