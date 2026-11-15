# Faixa Preta — Spec de design

Data: 2026-11-15
Status: rascunho para aprovação

Legenda: **[Decidido]** foi dito ou aceito pela autora. **[Proposta]** é sugestão minha, ainda não confirmada.

## 1. Intenção

Faixa Preta é um RPG solo e offline em que o jiu-jitsu é o centro do jogo. **[Decidido]**

A autora ainda não explicou por que quer fazer o jogo nem como imagina uma sessão típica. A experiência abaixo é, portanto, uma **[Proposta]** a ser corrigida:

- A pessoa joga como um(a) praticante que começa na faixa branca e tenta chegar à faixa preta.
- Ela anda por uma cidade e por uma academia, treina, faz sparring, aprende técnicas e compete.
- As lutas são decididas por posições e transições (guarda, montada, passagem, finalização), não por reflexo em tempo real.

## 2. Objetivos

- Rodar 100% offline, sem conta, sem servidor e sem internet. **[Decidido]**
- Ser jogado por uma pessoa só. **[Decidido]**
- Dar sensação de progressão de faixa (branca até preta). **[Proposta]**
- Ser viável para uma pessoa desenvolver sozinha, com pouca instalação. **[Decidido]**

## 3. Não objetivos

- Multiplayer, ranking online ou qualquer funcionalidade de rede. **[Decidido]**, por ser offline e solo.
- Luta animada em 3D ou em tempo real. **[Decidido]**
- Simulação fiel e completa de todas as técnicas de jiu-jitsu. **[Proposta]**

## 4. Anti-objetivos

Ainda não discutidos com a autora. Candidatos **[Proposta]**:

- Virar um jogo que depende de reflexo e deixa de lado a estratégia de posições.
- Exigir internet ou instalação pesada para jogar.

## 5. Restrições

- Plataforma: navegador, com JavaScript. **[Decidido]**
- Pouca instalação: o jogo deve abrir a partir de um `index.html` com os arquivos locais. **[Decidido]**
- Dimensão: 2D. **[Decidido]**
- Assets (tiles de cidade e interior) com licença que permita uso em jogo. Conferir a licença de cada pacote. **[Proposta]**

## 6. Abordagens consideradas

### Dimensão
- **2D (escolhida):** viável para uma pessoa só, com cenários prontos disponíveis e luta tratada como posições e menus.
- **3D (descartada):** exigiria animar dois corpos em contato, o que é difícil de fazer bem sozinha e quebra a imersão quando fica ruim.

### Estilo da luta
- **Posições por turnos em telas de luta (escolhida):** combina com a lógica do jiu-jitsu e com o jogo solo.
- **Luta animada em tempo real (descartada):** só valeria se a graça fosse ver a luta acontecendo. A autora seguiu a recomendação de não fazer isso.

### Tecnologia
- **Phaser 3 (escolhida):** framework 2D em JavaScript, usado a partir de um único arquivo local, com suporte a mapas do Tiled, cenas e salvamento no navegador. A escolha foi minha, com o motivo acima, e a autora aceitou a direção.
- **Kaplay (descartada):** mais simples, mas com menos recursos para mapas grandes.
- **HTML e DOM puros (descartada):** serviriam só para um jogo de menus e cartas, e a autora quer andar pela cidade.
- **Godot (descartada):** outra linguagem e exige instalação.

## 7. Estrutura proposta **[Proposta]**

- **Mapa:** cidade e academia navegáveis em 2D, vistos de cima. Cada lugar é uma cena do Phaser.
- **Luta:** tela própria por turnos. Cada turno o jogador escolhe uma transição ou técnica a partir da posição atual. O resultado depende de atributos e técnicas aprendidas.
- **Progressão:** atributos, técnicas e faixa evoluem com treino e sparring.
- **Salvamento:** progresso guardado em `localStorage`, funcionando offline.

## 8. Decisões técnicas

- **Phaser 3** usado a partir de um arquivo local (`phaser.min.js`), nunca por CDN, para garantir o funcionamento offline. **[Proposta]**
- Mapas feitos no **Tiled** e carregados pelo Phaser. **[Proposta]**
- Ao abrir o `index.html` direto do disco, o navegador pode bloquear o carregamento de mapas e imagens. Se acontecer, usar um servidor local simples, como a extensão Live Server do VS Code. **[Proposta]**
- Distribuição possível depois: HTML5 no itch.io, ou empacotamento com Electron ou Tauri. Fica fora do escopo inicial. **[Proposta]**

## 9. Assets

Não conheço biblioteca no GitHub com cenários prontos de academia de jiu-jitsu. Fontes a avaliar, sempre conferindo a licença:

- Kenney.nl (CC0): pacotes 2D de cidade e interiores.
- OpenGameArt.org: tilesets de cidade e interiores, com licenças variadas.
- itch.io: pacotes de pixel art urbano e de interiores, gratuitos e pagos.

A academia provavelmente precisa ser montada a partir de tiles de interior (piso, espelho, saco de pancada) ou criada à mão.

## 10. Em aberto (decisões da autora)

1. Qual é o motivo de fazer o jogo e como é uma sessão típica de jogo?
2. O que o personagem faz na academia para evoluir (treinar, sparring, aprender técnicas)?
3. Existe uma história com personagens ou o foco é só a carreira de lutador?
4. Quais técnicas e posições entram na primeira versão?
5. Qual o tom e o visual (pixel art, realista, cômico)?
6. Como se vence o jogo: chegar à faixa preta, ganhar um campeonato ou outro objetivo?

## 11. Deixado para quem for construir

- Fórmulas de combate, balanceamento e número de técnicas.
- Estrutura de arquivos do projeto.
- Escolha final dos pacotes de assets.
- Nome dos personagens, textos e diálogos.
