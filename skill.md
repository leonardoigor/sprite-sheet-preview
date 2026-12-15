# Skill — Gerar rig 2D (JSON) para o SpriteLab Rig

## Objetivo

Gerar **um único arquivo JSON** que descreve um **esqueleto 2D** (rig) com animações
**walk**, **run** e **jump**. Esse JSON é carregado no `rig.html`, que renderiza cada
frame como um esqueleto colorido **sobre fundo preto** e exporta um **spritesheet**.
O spritesheet é enviado ao "sprintely", que usa o esqueleto como referência de pose
para gerar a animação final com a imagem do personagem.

O objetivo do esqueleto é puramente **estrutural/posicional**: cada membro tem
tamanho, cor e posição bem definidos, para o modelo entender a pose em cada frame.

## Regras rígidas (não negociáveis)

- Célula de cada frame: **512 × 512** (`size.w = 512`, `size.h = 512`).
- Fundo **preto**: `background = "#000000"`.
- **Marcador amarelo (⊘)** fixo, idêntico em todos os frames:
  `marker = { "x": 441, "y": 67, "r": 20, "width": 6, "color": "#ffff40" }`.
- **Anel** (elipse cinza) no quadril: `ring = { "joint": "pelvis", "rx": 30, "ry": 20, "color": "#969696", "width": 5 }`.
- **Indicador de direção**: quadrado vermelho + triângulo branco, ancorado na coluna:
  `facing = { "joint": "spine", "size": 26, "angle": 0 }`.
- **Cores** devem seguir a paleta abaixo (mesmas do exemplo) — o modelo usa a cor para
  identificar cada membro.
- Nomes das juntas e a estrutura de ossos devem ser os do **esqueleto padrão** (abaixo).
- Origem `(0,0)` = canto **superior esquerdo**; **X** para a direita, **Y** para baixo.

## Paleta obrigatória

| Papel | Hex |
|---|---|
| Marcador (⊘) | `#ffff40` |
| Anel / quadril | `#969696` |
| Triângulo (direção) | `#d7d7d7` |
| Direção (quadrado) | `#ff0000` |
| Torso / quadril | `#d7d7d7` |
| Coluna | `#00ff55` |
| Pescoço / Cabeça (junta) | `#ff00ff` |
| Ombro | `#ffaa00` |
| Cotovelo | `#ff5500` |
| Mão | `#00ffff` |
| Quadril (junta) | `#55ff00` |
| Joelho | `#00aaff` |
| Pé | `#0000ff` |

> Use exatamente estes hex. Não invente cores novas para membros já mapeados.

## Esqueleto padrão

**Ordem vertical** (Y cresce para baixo): `head` (topo) → `neck` → `spine` → `pelvis` →
pernas → `foot` (base). Braços saem de `spine` via `shoulder*`.

### Juntas (`joints`)

Mapa `nome -> { x, y, color }`. Raio padrão das juntas = 7px (opcional: `r`).

```
pelvis   {x:256, y:308, color:"#d7d7d7"}
spine    {x:256, y:238, color:"#d7d7d7"}
neck     {x:256, y:192, color:"#ff00ff"}
head     {x:256, y:150, color:"#ff00ff"}
shoulderL{x:212, y:228, color:"#ffaa00"}   shoulderR{x:300, y:228, color:"#ffaa00"}
elbowL   {x:190, y:282, color:"#ff5500"}   elbowR   {x:322, y:282, color:"#ff5500"}
handL    {x:176, y:336, color:"#00ffff"}   handR    {x:336, y:336, color:"#00ffff"}
hipL     {x:230, y:312, color:"#55ff00"}   hipR     {x:282, y:312, color:"#55ff00"}
kneeL    {x:226, y:388, color:"#00aaff"}   kneeR    {x:286, y:388, color:"#00aaff"}
footL    {x:222, y:462, color:"#0000ff"}   footR    {x:290, y:462, color:"#0000ff"}
```

### Ossos (`bones`)

Lista de `{ a, b, color, width }`. `a`/`b` são nomes de juntas. `width` em px.

```
{spine,pelvis,#00ff55,10}   {neck,spine,#55ff00,10}   {head,neck,#00ffc8,10}
{spine,shoulderL,#00ff55,8} {spine,shoulderR,#00ff55,8}
{shoulderL,elbowL,#ffaa00,8}{elbowL,handL,#ff5500,8}
{shoulderR,elbowR,#ffaa00,8}{elbowR,handR,#ff5500,8}
{pelvis,hipL,#00ff55,8}     {pelvis,hipR,#00ff55,8}
{hipL,kneeL,#00aaff,9}      {kneeL,footL,#0000ff,9}
{hipR,kneeR,#00aaff,9}      {kneeR,footR,#0000ff,9}
```

## Animações

Cada animação é:

```json
"<nome>": { "fps": 8, "loop": true, "length": 6, "keys": [ { "t": 0, "pose": { } } ] }
```

- `length`: nº total de frames da animação.
- `keys`: keyframes **esparsos**. `t` = índice do frame (0-based).
- `pose`: mapa `junta -> [x, y]`. **Juntas ausentes herdam** a pose do keyframe anterior
  (e a pose de repouso no início). Assim você só precisa mover o que muda.
- Interpolação é **linear** entre keyframes. Com `loop: true`, o último key volta ao
  primeiro no fim da duração.
- `facingAngle` (opcional, graus): gira o **indicador de direção** (quadrado vermelho +
  triângulo) daquela animação. Útil no modo top-down. Default `0` (aponta para baixo).

### Guia de poses

**walk** — `fps: 8`, `loop: true`, `length: 6`. Ciclo de passo: pernas opostas, braços
contra-balanceando. Mínimo 2 keyframes (t=0 e t=3); o loop fecha o retorno.

**run** — `fps: 12`, `loop: true`, `length: 6`. Torso inclinado para frente (X da coluna
deslocado, Y menor), passada mais ampla, braços dobrados à frente.

**jump** — `fps: 10`, `loop: false`, `length: 6`. Sequência: repouso → agachar (t=1) →
impulso/esticar no ar (t=2) → ápice (t=3) → queda (t=4) → aterrissar (t=5).

## Formato completo (esqueleto do arquivo)

```json
{
  "version": 1,
  "name": "hero",
  "size": { "w": 512, "h": 512 },
  "background": "#000000",
  "marker": { "x": 441, "y": 67, "r": 20, "width": 6, "color": "#ffff40" },
  "root": "pelvis",
  "ring":  { "joint": "pelvis", "rx": 30, "ry": 20, "color": "#969696", "width": 5 },
  "facing":{ "joint": "spine", "size": 26, "angle": 0 },
  "joints": { "<nome>": { "x": 0, "y": 0, "color": "#ffffff" } },
  "bones":  [ { "a": "<junta>", "b": "<junta>", "color": "#ffffff", "width": 9 } ],
  "animations": {
    "walk": { "fps": 8,  "loop": true,  "length": 6, "keys": [ { "t": 0, "pose": {} } ] },
    "run":  { "fps": 12, "loop": true,  "length": 6, "keys": [ { "t": 0, "pose": {} } ] },
    "jump": { "fps": 10, "loop": false, "length": 6, "keys": [ { "t": 0, "pose": {} } ] }
  },
  "sheetCols": 3
}
```

## Modo top-down (5 direções)

Para jogos top-down, o esqueleto é montado **visto de cima** e cada animação é uma
**direção**. Nomeie como `<ataque>_<direção>` (ex.: `punch1_down`).

### Direções

Autorize **5 direções** (lado direito + centro) e **espelhe** as outras 3 no jogo:

| Autorar | Ângulo (graus) | Espelhado (código) |
|---|---|---|
| `down` | 0 | — (simétrico) |
| `down-right` | −45 | `down-left` |
| `right` | −90 | `left` |
| `up-right` | −135 | `up-left` |
| `up` | −180 | — |

O ângulo gira todos os pontos em torno do centro do corpo (frente = "down" = sul = +Y).
Grave o mesmo ângulo em `facingAngle` na animação para o indicador de direção apontar certo.

### Pose base top-down (frente = "down" = sul)

Mapa `junta -> [x, y]` da guarda, dentro da célula 512×512 (centro do corpo ≈ 256,280):

```
pelvis [256,300]  spine [256,244]  neck [256,208]  head [256,168]
shoulderL [222,236]  shoulderR [290,236]
elbowL [214,272]  handL [238,296]  elbowR [298,272]  handR [274,296]
hipL [238,306]  hipR [274,306]  kneeL [234,358]  kneeR [278,358]
footL [230,410]  footR [282,410]
```

Cada keyframe deve ter a **pose completa** (todas as juntas), já rotacionada — não deixe
juntas herdarem a pose de repouso, pois ela está na orientação "down" e ficaria errada
nas demais direções.

### Combo de soco (exemplo)

4 ataques × 5 direções = **20 animações**, cada uma com `length: 12`, `loop: false`
(veja `punch_combo_topdown.json`):

- `punch1` — jab (mão da frente, reto para frente).
- `punch2` — cross (mão de trás + rotação do tronco).
- `punch3` — hook (gancho horizontal).
- `punch4` — uppercut (mão de trás subindo).

## Como validar

1. Abra `rig.html` no navegador → **Importar JSON** (ou cole em "JSON atual (editável)" e
   clique **Aplicar JSON**).
2. Verifique: fundo preto, membros nas cores certas, marcador amarelo ⊘ no topo-direito,
   anel no quadril, indicador de direção na coluna.
3. Use **▶ Reproduzir** em cada aba (walk/run/jump) para conferir o movimento.
4. **Exportar spritesheet (anim atual)** → confira `512` por célula e a composição do grid.

## Observações

- Mantenha todos os nomes de juntas/ossos e cores exatamente como especificado; o
  "sprintely" depende dessa consistência.
- Se precisar de mais fluidez, aumente `length` e adicione mais `keys` (ex.: t=1,2,4,5).
- Um único JSON por personagem; use `"name"` para nomear o personagem.
