# Otimização mobile

- Menu compacto em telas até 940 px, acessível por teclado, toque e Escape. Sem JavaScript, os links permanecem disponíveis.
- Cards empilhados até 640 px, áreas de toque de 44 px, galerias adaptáveis, popups com rolagem interna e tratamento de orientação horizontal.
- CSS base reduzido; as páginas compartilham o layout e os temas existentes.
- Imagem principal com prioridade alta; imagens abaixo da dobra com carregamento sob demanda. Os JPEG originais continuam disponíveis para ampliação.
- As variantes WebP são geradas por `python tools/optimize-images.py` (requer Pillow). O gerador preserva os arquivos originais, cria tamanhos responsivos e atualiza o HTML e o manifesto das galerias. O site funciona com JPEG até que a geração seja executada.
