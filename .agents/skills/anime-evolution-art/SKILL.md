---
name: anime-evolution-art
description: Cria e revisa sprites 2D, folhas de animação, retratos, capas e cenários para o AnimeEvolution. Use ao gerar, atualizar ou importar arte de lutadores, formas despertas, arenas e divulgação do jogo.
---

# Arte do AnimeEvolution

Leia `assets/personagens/elenco.js` para confirmar personagem, formas, elemento e cor. Use os retratos existentes em `assets/personagens/` como referência visual quando o pedido envolver um lutador do elenco. Os tokens compartilhados da interface ficam em `jogo/tokens.css`.

## Brief de produção

Defina o uso da imagem, o personagem ou local, as referências, o formato, o ângulo de câmera, a paleta e a entrega esperada antes de gerar. Use contornos nítidos, sombreado em células e uma cor de energia por personagem. Preserve rosto, roupa e silhueta entre as formas. Separe texto, indicadores de vida e efeitos de combate da arte quando eles precisarem ser atualizados pelo jogo.

- **Sprite em combate.** Se a animação ainda não tiver uma grade definida, comece com quadros de 256 × 256, em PNG com transparência. Use corpo inteiro, câmera fixa, escala constante, pés na mesma linha e espaço para braços, cabelo ou roupas em movimento. Especifique a ordem dos quadros e a ação de cada um. Faça cada ação em uma sequência curta com a mesma referência e registre a duração dos quadros no código que reproduz a animação.
- **Retrato ou forma desperta.** O jogo usa WebP quadrado de 480 × 480. Mantenha os olhos na mesma altura entre formas e proteja o rosto tanto no corte circular quanto no painel vertical. Na pasta `assets/personagens/<id>/`, use `base.webp` para a forma base e `desperta.webp` para a forma final. Confira o ID em `assets/personagens/elenco.js`.
- **Cenário.** Entregue uma arte em 3:2, no padrão atual de 1440 × 960, com o chão e os elementos principais legíveis quando cortados para uma área mais larga. Mantenha espaço e contraste atrás dos combatentes e dos textos transitórios. Confira centro, topo e rodapé em celular e desktop.
- **Capa.** Defina primeiro o destino, como capa horizontal ou card de seleção. Gere o fundo e os personagens com espaço para o título e mantenha os elementos principais em uma área que sobreviva ao recorte. Insira o texto na composição final para preservar a ortografia e a tipografia.

## Implementação e revisão

1. Use o gerador de imagens disponível para os quadros e ilustrações. Ao editar a arte existente, forneça o retrato ou a sequência anterior como referência. Use Blender para câmera, iluminação e fundos renderizados quando o projeto já tiver uma cena.
2. Inspecione os quadros lado a lado. Confirme dimensões, transparência quando exigida, alinhamento, identidade, bordas e sequência. Para folhas de animação, confira a reprodução em loop e a leitura da pose em tamanho real.
3. Mantenha rascunhos fora de `assets/`. Importe os arquivos aprovados, conecte-os ao ponto de uso e execute `npm run test:e2e`. Abra a arena e confira os recortes e as formas do lutador afetado nos dois tamanhos de tela.
