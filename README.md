# AnimeEvolution

Jogo de duelos automáticos com seis lutadores originais inspirados em anime. O poder de cada lutador aumenta conforme a batalha avança.

**[Jogar no GitHub Pages](https://iuribrns.github.io/AnimeEvolution/)**

## Como jogar

1. Escolha o lado **Lutador 1** ou **Lutador 2** e selecione um retrato. Você também pode montar o duelo pela aba **Elenco**.
2. Escolha um campo e selecione **Iniciar batalha**. Durante o duelo, você pode pausar, reiniciar ou acelerar em até **3×**.
3. Ataques, dano recebido, defesas e esquivas carregam a evolução. Aos **34%** e aos **77%**, o lutador muda de forma, recupera 6 pontos de vida e passa a causar mais dano.
4. O duelo termina quando um lutador perde toda a vida ou quando o cronômetro chega a **1:12**. No limite de tempo, vence quem tem mais vida. Vidas iguais dão empate.

O **Elenco** mostra os atributos, as formas e o especial de cada lutador. A aba **Histórico** guarda até 20 resultados neste navegador.

## Organização do projeto

```text
assets/
  habilidades/   Golpes especiais e efeitos associados a cada lutador
  personagens/   Dados do elenco e uma pasta de retratos por lutador
  cenarios/      Dados e imagens das arenas
  interface/     Ícone, fontes e licenças das fontes
jogo/
  index.html     Tela principal da arena
  src/           Interface, motor de batalha e animação
  test/          Testes do motor
  e2e/           Testes no navegador
```

O `index.html` da raiz abre `jogo/` e preserva os links para Arena, Elenco e Histórico.

## Rodar localmente

Com Python 3 instalado, execute na pasta do repositório.

```sh
python3 -m http.server 3000
```

Abra [localhost:3000](http://localhost:3000). O jogo funciona em navegadores modernos, inclusive no celular, e usa JavaScript, Canvas e Web Audio. O projeto não requer instalação de dependências.

Para executar os testes do motor de batalha, use Node.js 20 ou superior.

```sh
npm test
```

## Interface e produção de arte

- **Figma e design system.** Os tokens de cor, fontes, espaçamento e raios ficam em `jogo/tokens.css`. Para implementar uma tela do Figma, envie o link do frame ao Codex. Use os tokens e componentes existentes, compare o resultado no desktop e no celular e salve no projeto os arquivos de arte usados pela interface.
- **Sprites e ilustrações.** A skill [anime-evolution-art](.agents/skills/anime-evolution-art/SKILL.md) tem orientações para preparar sequências de quadros, retratos, capas e cenários.
- **Blender.** Com o Blender disponível no terminal, renderize o quadro 1 de uma cena para PNG. O prefixo em `-o` define onde o Blender grava o quadro numerado.

```sh
npm run art:blender -- "/caminho/arena.blend" -o "/caminho/render/arena-" -F PNG -f 1
```

### Testes no navegador

O Playwright roda os fluxos da arena em Chromium com tamanhos de desktop e celular. Com Node.js 20 ou superior e Python 3 instalados, execute na pasta do repositório.

```sh
npm ci
npx playwright install chromium
npm run test:e2e
```

Se já houver um Chromium compatível, defina `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` com o caminho do executável ao rodar o teste.
