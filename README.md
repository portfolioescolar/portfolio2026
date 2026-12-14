# Portfólio dos Cursos Técnicos – 2026

**E.E. Fernando Pessoa — São Paulo/SP**

Portfólio institucional das atividades, dos projetos e das experiências dos estudantes dos cursos técnicos em Administração e Desenvolvimento de Sistemas, integrados ao Ensino Médio. A iniciativa valoriza o protagonismo estudantil, a aprendizagem prática, as competências profissionais e a aproximação com o mundo do trabalho.

**Site publicado:** https://portfolioescolar.github.io/portfolio2026/

## Páginas e conteúdo

| Página | Conteúdo | Fotografias nas galerias |
| --- | --- | ---: |
| [Início](https://portfolioescolar.github.io/portfolio2026/) | Apresentação, destaques, informações sobre os cursos e reconhecimento da Maratona Tech | — |
| [Administração](https://portfolioescolar.github.io/portfolio2026/adm.html) | Trabalhos de Conclusão de Curso (14); Culminância — Conexão Empresarial: da Ideia à Logística (8 fotos e 2 vídeos) | 22 |
| [Desenvolvimento de Sistemas](https://portfolioescolar.github.io/portfolio2026/ds.html) | Trabalhos de Conclusão de Curso (18); Culminância — ExpoDev Systems (12); Maratona Tech (14); Gamificação (14) | 58 |
| [Visitas técnicas](https://portfolioescolar.github.io/portfolio2026/portfolio.html) | Feira do Empreendedor — Sebrae (7); Expo CIEE (8); FIAP Open Day (18) | 33 |
| [Sobre](https://portfolioescolar.github.io/portfolio2026/sobre.html) | Apresentação institucional da escola, equipe gestora, cursos técnicos, equipes docentes e referências oficiais | — |

Total em 14/12/2026: **113 fotografias distintas**, além de dois vídeos da culminância de Administração e do logotipo da escola. Banners e cards reutilizam fotografias das galerias.

## Recursos

- Página institucional com informações oficiais da escola e apresentação da equipe gestora e das equipes dos cursos técnicos.

- Layout responsivo, menu retrátil em telas menores e temas claro e escuro, com padrão tipográfico e editorial compartilhado entre as páginas.
- Galerias de visitas abertas pelos cards e ampliação de fotografias com navegação, teclado e gestos.
- Janela de apresentação das disciplinas dos cursos, catálogo de projetos com seis cards e links diretos para as seções, e reconhecimento dos estudantes finalistas da Maratona Tech.
- Carregamento sob demanda das fotografias das galerias e prioridade para os banners.
- Vídeos da culminância de Administração com reprodução no navegador e carregamento sob demanda.
- Exibição integral das fotos de Gamificação, preservando seu enquadramento.

## Tecnologias

HTML5, CSS3 e JavaScript, sem frameworks, banco de dados, autenticação ou dependências de produção. Publicação estática pelo GitHub Pages. A preferência de tema é guardada no navegador; o aviso de reconhecimento utiliza armazenamento de sessão.

## Organização do repositório

```text
portfolio2026/
├── index.html              # Página inicial
├── adm.html                # Administração
├── ds.html                 # Desenvolvimento de Sistemas
├── portfolio.html          # Visitas técnicas
├── sobre.html              # Escola, cursos e equipes
├── styles.css              # Estilos fundamentais
├── layout-2026.css         # Layout, temas e responsividade
├── script.js               # Navegação, galerias, tema e interações
├── image-variants.js       # Manifesto de variantes responsivas
├── img/
│   ├── logo_fp_png.png
│   ├── adm/
│   │   ├── tcc/
│   │   └── culminancia/   # Fotografias e vídeos
│   ├── ds/
│   │   ├── tcc/
│   │   ├── culminancia/
│   │   ├── maratona/
│   │   └── premios/        # Gamificação
│   └── visitas/
│       ├── sebrae/
│       ├── ciee/
│       └── fiap/
├── docs/                   # Identidade visual e otimização mobile
├── tools/                  # Gerador de imagens e testes de navegador
├── .github/workflows/       # Automação de otimização e auditoria
├── .vscode/settings.json   # Configuração do Live Server
├── .nojekyll               # Publicação estática no GitHub Pages
├── package.json            # Comando do servidor de desenvolvimento
└── server.js               # Servidor HTTP local com recarregamento
```

## Executar localmente

Com Git e uma versão recente do Node.js instalados:

```bash
git clone https://github.com/portfolioescolar/portfolio2026.git
cd portfolio2026
npm run dev
```

Abra o endereço informado pelo terminal (normalmente http://127.0.0.1:5500/index.html). Não é necessário executar `npm install`. Também é possível usar o Live Server do VS Code ou `python -m http.server 8000`.

Para atualizar uma cópia local existente:

```bash
git pull origin main
```

## Atualizar conteúdo e fotografias

1. Adicione as fotografias na pasta correspondente em `img/`.
2. Atualize a galeria em `adm.html` ou `ds.html`; para visitas técnicas, atualize a lista correspondente em `script.js`.
3. Atualize o contador de registros da seção, os textos alternativos e, se necessário, a capa do card ou banner.
4. Confira as referências, a exibição em telas pequenas e o funcionamento da ampliação antes de publicar.
5. Envie as alterações para a branch `main`.

Evite arquivos temporários, fotografias idênticas e dados pessoais desnecessários. Publique imagens dos estudantes conforme as autorizações e as orientações institucionais aplicáveis.

## Manutenção e qualidade

- [Identidade visual](docs/IDENTIDADE_VISUAL.md): paleta institucional, temas e diretrizes de layout.
- [Otimização mobile](docs/OTIMIZACAO_MOBILE.md): geração opcional de variantes WebP, testes com Playwright e auditoria Lighthouse.

Os JPEGs originais permanecem disponíveis para ampliação. O manifesto de variantes está vazio na revisão atual; o site funciona com as imagens originais. As ferramentas de manutenção e o workflow foram preservados para uso futuro e não são necessários para acessar o site publicado.

## Publicação

O site é servido pelo GitHub Pages a partir do conteúdo estático do repositório. As atualizações da branch `main` devem ser verificadas no ambiente publicado após a implantação.

---

© 2026 E.E. Fernando Pessoa — Educação Profissional | Protagonismo Estudantil | Mundo do Trabalho.
