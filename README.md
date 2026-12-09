# AnimeEvolution

Jogo de duelos automáticos com seis lutadores originais inspirados em anime. O poder de cada lutador aumenta conforme a batalha avança.

## Como jogar

1. Escolha o lado **Lutador 1** ou **Lutador 2** e selecione um retrato. Você também pode montar o duelo pela aba **Elenco**.
2. Escolha um campo e selecione **Iniciar batalha**. Durante o duelo, você pode pausar, reiniciar ou acelerar em até **3×**.
3. Ataques, dano recebido, defesas e esquivas carregam a evolução. Aos **34%** e aos **77%**, o lutador muda de forma, recupera 6 pontos de vida e passa a causar mais dano.
4. O duelo termina quando um lutador perde toda a vida ou quando o cronômetro chega a **1:12**. No limite de tempo, vence quem tem mais vida. Vidas iguais dão empate.

O **Elenco** mostra os atributos, as formas e o especial de cada lutador. A aba **Histórico** guarda até 20 resultados neste navegador.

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
