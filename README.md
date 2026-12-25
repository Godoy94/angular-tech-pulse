# Pulso Tech

Feed de notícias de engenharia e tecnologia construído em **Angular 22** consumindo a **Hacker News Algolia API** pública (sem chave), com abas temáticas, busca com debounce, filtros de ordenação e pontuação, leitor de discussões em modal com árvore de comentários aninhados renderizada com segurança (sem `innerHTML`) e favoritos salvos no navegador.

![Tela principal do Pulso Tech](docs/screenshot.png)

## Funcionalidades

- **Feed por categoria**: abas **Destaques**, **Recentes**, **Ask HN** e **Show HN**.
- **Busca com debounce**: pesquisa em tempo real na API Algolia do Hacker News (350 ms).
- **Ordenação e pontuação mínima**: ordene por padrão da API, mais pontos, mais comentários ou mais recentes, e filtre por pontuação mínima (50+, 100+, 250+ pontos).
- **Leitor de discussões seguro**: modal com detalhes do artigo e árvore recursiva de comentários aninhados (expansíveis/recolhíveis), com remoção de tags HTML e decodificação segura de entidades — **sem uso de `innerHTML`**.
- **Artigos salvos**: favoritos persistidos em `localStorage` com filtro local e acesso direto ao leitor de comentários.
- **Estados de interface**: loading, tratamento de erros com **Tentar novamente** e estados vazios informativos.

## API Pública Utilizada

- **Hacker News Algolia API** (pública e sem necessidade de chave):
  - `GET https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=30`
  - `GET https://hn.algolia.com/api/v1/search_by_date?tags=story&query={termo}&hitsPerPage=30`
  - `GET https://hn.algolia.com/api/v1/items/{id}`

## Stack

- **Angular 22.3.4** (Standalone Components, Signals, `@if`/`@for`, `HttpClient`, Lazy Routes)
- **TypeScript 6** (modo estrito)
- **Vitest 5** + **jsdom** (`@angular/build:unit-test`, com `HttpTestingController` nos testes)
- **ESLint** com `angular-eslint`
- **GitHub Actions** (CI em Node 22 com lint, testes e build)

## Estrutura do Projeto

```text
src/app/
├── components/
│   ├── comment-tree/        # Árvore recursiva de comentários (texto sanitizado sem innerHTML)
│   └── story-modal/         # Modal leitor de artigo e discussão
├── models/
│   └── hn.models.ts         # Interfaces HN Algolia, sanitizador de texto e tempo relativo
├── pages/
│   ├── feed-page/           # Feed principal, abas, busca debounce e filtros
│   └── bookmarks-page/      # Lista de artigos salvos em localStorage
└── services/
    ├── hn-api.service.ts    # Integração com a Hacker News Algolia API
    └── bookmarks.service.ts # Persistência reativa com Signals e localStorage
```

## Como Executar

```bash
# Instalar dependências
npm install

# Executar em modo desenvolvimento
npm start

# Rodar lint
npm run lint

# Rodar testes unitários e de componente
npm test

# Gerar build de produção
npm run build
```
