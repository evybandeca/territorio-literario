# Território Literário — Histórico de decisões de projeto

Consolida os planos de implementação e as especificações de fase que antes viviam em `docs/superpowers/plans/` e `docs/superpowers/specs/`. Todos os itens abaixo foram executados e fazem parte do release v1.0.0 ou da linha UX v1.1.

Os arquivos originais continuam recuperáveis no histórico do git (`git log --follow -- docs/superpowers/plans/<arquivo>`). Os hashes citados são os commits em que cada documento foi adicionado.

Documentos de referência que **permanecem** em separado:

- `docs/superpowers/specs/2026-09-07-territorio-literario-portal-design.md` — especificação canônica do portal.
- `docs/superpowers/specs/2026-09-08-ux-v1-1-journey-design.md` — especificação canônica da jornada UX v1.1.
- `docs/PRODUCTION_READINESS_2026-09-07.md`, `docs/RIGHTS_AND_PROVENANCE.md`, `docs/WORK_AGENT_READER_EXPANSION.md`.

Restrição comum a todas as fases: sem novas dependências de runtime, sem coordenadas ou rotas inventadas, sem alteração do corpus, do registry, da proveniência ou da metodologia editorial, IDs consumidos pelo JavaScript preservados, e merge condicionado a CI estrutural, Chromium e Lighthouse verdes.

---

## Linha do tempo

| Data | Fase | Resultado | Commit de origem |
|---|---|---|---|
| 2026-09-07 | Shell do portal (Fase A) | Navegação global, base visual modular, Home, Biblioteca com busca/filtros | `67e7040` |
| 2026-09-07 | Production scale | `corpus-registry.js` com lazy loading, validador genérico de corpora, auditoria de evidências | `67e7040` |
| 2026-09-07 | Production QA | Gates de páginas públicas e de orçamento de performance, `404.html`, monitoramento de disponibilidade | `67e7040` |
| 2026-09-07 | Browser QA + Lighthouse | Playwright/Chromium e Lighthouse em workflow seletivo | `67e7040` |
| 2026-09-07 | Rights & Provenance | Manifest de direitos e gate de CI | `67e7040` |
| 2026-09-07 | UI/UX Fase 1 | Atlas-Museu Editorial Imersivo (camada visual transversal) | `39ed0e8` |
| 2026-09-07 | UI/UX Fase 2 | Atlas full-viewport com sidebar e dossiê de evidências | `9bf8a3e` |
| 2026-09-07 | UI/UX Fase 3 | Biblioteca como coleção e página da obra como dossiê | `d173134` |
| 2026-09-07/08 | P12 | Leitor literário integrado | `25e27dd` |
| 2026-09-08 | UI/UX Fase 5 | Polish de produção (busca global, loading, persistência de filtros) | `c878c9b` |
| 2026-09-08 | UX v1.1 / UX-01 | Navegação, Home e Biblioteca orientadas a decisão | `88ec52e` |
| 2026-09-08 | UX v1.1 / UX-02 | Página da obra como hub e leitor mobile com drawer | `e082e81` |

Os cinco primeiros planos (shell, scale, production-qa, browser-qa, rights) entraram juntos no commit `67e7040` (TL-09); a ordem acima segue as datas dos documentos e não permite atribuir cada um a um commit próprio.

---

## 1. Shell do portal

**Objetivo.** Entregar um portal completo, navegável e responsivo sem quebrar o acervo nem o deploy.
**Arquitetura.** HTML estático, CSS modular, JavaScript modular, Leaflet, Three.js, GitHub Pages. O schema legado `OBRAS[].lugares` ficou intacto.
**Decisões.**
- `css/style.css` virou agregador por `@import` de `tokens`, `base`, `components`, `pages` e `museum`. **Esses cinco arquivos não são redundantes:** removê-los quebra todas as páginas.
- Smoke test estático do portal executado no CI antes do artefato.
- Navegação global acessível (teclado e menu mobile); Home reestruturada como portal editorial, sem catálogo integral; mapa geral reduzido a prévia do Atlas; Biblioteca com busca normalizada (sem acento), filtro, ordenação e estado vazio.

## 2. Production scale

**Objetivo.** Eliminar o custo marginal crescente de novas obras.
**Decisões.**
- `js/corpus-registry.js` declara os arquivos de cada obra e expõe loaders baseados em Promise, idempotentes, que injetam scripts em ordem.
- **Os arquivos `*-canonical.js`, `*-tl0xx.js`, `*-tl1xx.js` e `*-v1.js` são camadas aplicadas em sequência sobre o arquivo base, não duplicatas.** O registry carrega, por exemplo, `os-sertoes.js` → `os-sertoes-canonical.js` → `os-sertoes-tl072.js` → `os-sertoes-v1.js`. Remover uma camada altera o corpus publicado.
- A página da obra carrega só o corpus do `id` da URL; páginas agregadoras carregam todos. A falha de um corpus não derruba a navegação pública.
- `window.CORPUS_PROFUNDO` permanece o objeto canônico; compatibilidade com `OBRAS[].lugares` mantida.
- `scripts/validate-corpora.mjs` substituiu gates específicos por um validador genérico (versão, status, cobertura, IDs, `place_id`, enums, evidência, rotas).
- `scripts/audit-evidence-links.mjs` exige HTTPS, URL parseável e hosts permitidos, sem depender de dezenas de requests externos por commit.

## 3. Production QA

**Decisões.**
- CI sem dependências além de Node.js; auditoria de HTML e assets direto do repositório.
- `audit-public-pages.mjs`: `lang`, viewport, description, `h1`, `main`, footer, links internos e assets locais; exige `404.html`.
- `audit-performance-budget.mjs`: limita JS/CSS próprios e impede o retorno de tags diretas de corpora nas páginas genéricas.
- Disponibilidade externa em workflow agendado separado (`uptime.yml`), para o CI de PR não depender de terceiros.

## 4. Browser QA + Lighthouse

**Decisões.**
- Workflow separado (Playwright 1.63.0, Lighthouse 13.4.1) que só roda quando shell, HTML, CSS, JS de aplicação ou o próprio QA mudam; PRs puramente editoriais de corpus usam o CI leve.
- Cobertura: Home, obra individual, Atlas, mobile, teclado, erros de JS, lazy loading (a página de *O Cortiço* não baixa outros corpora; o Atlas carrega todos os registrados).
- Limiares iniciais de Lighthouse: performance ≥ 0,70; accessibility ≥ 0,85; best-practices ≥ 0,85; SEO ≥ 0,90. O baseline atual é muito superior (ver UX-01).

## 5. Rights & Provenance

**Decisões.**
- `data/rights-provenance.json` cobre as 12 obras fundadoras: base legal, política Wikisource, autores, datas, fontes e status.
- `scripts/validate-rights-provenance.mjs` cruza o `CORPUS_REGISTRY` com o manifest e com `corpus.edicao`; recalcula a entrada em domínio público pelo Art. 41 da Lei 9.610/1998; bloqueia publicação com edição pendente.
- Postura: controle editorial/operacional, **não parecer jurídico**. Edições, traduções, aparato crítico, imagens e transcrições digitais podem ter direitos próprios e são tratados separadamente (ver `docs/RIGHTS_AND_PROVENANCE.md`).

## 6. UI/UX Fase 1 — Atlas-Museu Editorial Imersivo

**Princípio.** Documento histórico autêntico em interface contemporânea de museu digital; a tecnologia aparece pela interação e clareza, sem estética SaaS/futurista.
**Decisões.**
- Mantidos Literata + Source Sans 3 e a paleta Verde Mata Profunda, Terracota, Marfim, Azul Atlântico e Ouro.
- Novos tokens de superfície (`--papel-claro`, `--papel-profundo`, `--vidro`, `--sombra-suave`, `--sombra-profunda`, `--max-w-wide`) e escala tipográfica com `clamp()`.
- Header museológico; Home narrativa (hero/globo, três portas editoriais numeradas, coleção de obras com capas abstratas só em CSS, prévia do Atlas em moldura de cartoteca).
- Sem capas históricas inventadas e sem imagens externas; `prefers-reduced-motion` respeitado; responsividade de 360 a 430 px.

## 7. UI/UX Fase 2 — Atlas Experience

**Objetivo.** Transformar o Atlas em mesa cartográfica imersiva, com fluxo lugar → obra → ocorrência auditada.
**Decisões.**
- Desktop: viewport sob o header, sidebar de 380 px e mapa dominante. Mobile: bottom sheet rolável.
- Mapa e lista sincronizados por `selectedId`; dossiê com classificação, certeza, geocodificação, obras e ocorrências auditadas com links de evidência; Escape e botão retornam ao modo explorar.
- `js/lugares.js` passou a expor `mencoes` (obra, unidade/capítulo, função, certeza, evidência) por lugar.
- Leaflet e markercluster mantidos; nenhuma coordenada nova, nenhuma fusão automática de lugares; `aria-pressed` nos botões de lugar e `aria-live` nos resultados.

## 8. UI/UX Fase 3 — Biblioteca e página da obra

**Decisões.**
- Biblioteca como coleção: livro como objeto tipográfico, trilho de movimentos com filtros rápidos, destaque de título, autor, ano, movimento, densidade territorial e maturidade do corpus; busca, ordenação e autor via query string preservados.
- Página da obra como dossiê museológico: abertura com objeto-livro, síntese editorial e ficha rápida antes das camadas analíticas, métricas do corpus no topo, subnavegação e lazy loading preservados.
- Camada CSS dedicada: `css/library-work-experience.css`.

## 9. P12 — Leitor literário integrado

**Objetivo.** Manter o visitante no portal conectando texto, obra, autor e Atlas sem perder proveniência.
**Arquitetura.**
- `leitura.html` é o shell único; `js/reader-registry.js` (`READER_REGISTRY`) declara quais obras têm leitura local, edição-fonte, origem pública, versão esperada e arquivo gerado.
- `scripts/vendor-reader-content.mjs` baixa e valida a edição pública no build/QA e grava o texto em `reader-content/` dentro do artefato publicado. **O build falha se a fonte não casar com os marcadores editoriais/versionais esperados.** Nenhum conteúdo remoto é usado em runtime.
- `js/leitura.js` carrega somente o arquivo local e separa capítulos por marcadores conhecidos. O corpus cartográfico continua independente, ligado ao leitor por `obra.id` e número de capítulo.

**Piloto.** *Memórias Póstumas de Brás Cubas* (Machado de Assis), edição histórica Typographia Nacional, 1881; fonte digital Project Gutenberg #54829, atualização declarada em 23/10/2024.
**Experiência.** Índice, anterior/próximo, URL `?obra=<id>&capitulo=<n>`, fonte ajustável, largura confortável, persistência do último capítulo, busca no texto, link contextual ao Atlas quando há ocorrências, seção de fonte e proveniência.
**SEO e acessibilidade.** Canonical preservando `obra` e `capitulo`, JSON-LD `Book`/`Chapter`, `aria-live`, foco no título do capítulo, operação completa por teclado.
**Integração.** Com entrada no registry, o CTA principal da obra vira **Ler esta obra** (`leitura.html?obra=<id>`); a fonte externa permanece em *Edição-base*. Somente obras aprovadas como domínio público entram.
**Expansão.** A fila de obras seguintes é controlada por `docs/WORK_AGENT_READER_EXPANSION.md` e `scripts/reader-work-queue.mjs`.

## 10. UI/UX Fase 5 — Polish de produção

**Arquitetura.** Camada transversal `css/production-polish.css` + `js/production-polish.js`, carregada por `js/navigation.js`.
**Decisões.**
- Busca global acessível (`<dialog>` com focus trap) por botão, `/` e Cmd/Ctrl+K; live region; transições e navegação contextual.
- Estado de loading: `page-bootstrap` marca `data-loading` e emite `tl:page-ready`; skeleton só em regiões dinâmicas existentes.
- Persistência local de filtros (Biblioteca, Atlas, Autores, Linha do Tempo); query string explícita tem precedência; "limpar filtros" limpa também a persistência.

## 11. UX v1.1 — UX-01 (navegação, Home e Biblioteca)

**Objetivo.** Reduzir o tempo de decisão e destacar a leitura hospedada, sem regressão de performance ou acessibilidade.
**Decisões.**
- Gate automatizado `scripts/validate-ux01.mjs`, primeiro em RED no CI, depois implementação (TDD).
- Hierarquia do hero; "Continuar lendo" resolvido a partir do estado local já existente, sem nova dependência; estado ativo e menu mobile melhorados.
- Biblioteca com controle mobile de filtros, cards bifocais sem link aninhado, sinais de decisão e estado sem resultados com ação de recuperação.
- **Baseline registrado após o UX-01:** Lighthouse 99/100/100/100; FCP 0,8 s; LCP 0,8 s; TBT 0 ms; CLS 0,011.

## 12. UX v1.1 — UX-02 (hub da obra e leitor mobile)

**Decisões.**
- Gate `scripts/validate-ux02.mjs`, primeiro em RED.
- Página da obra como hub: com leitor disponível, ler é a ação primária e o Atlas a secundária; com progresso salvo, o CTA vira **Continuar leitura** apontando ao capítulo salvo; sem leitor, o Atlas ganha peso primário e o texto externo vira secundário. O resumo territorial precede o dossiê extenso.
- Leitor: sidebar no desktop; no mobile, botão **Capítulos** abre drawer com backdrop, Escape fecha e devolve o foco ao gatilho, e escolher um capítulo fecha o drawer. A barra mostra "Capítulo N de total" e usa a posição do capítulo no array reconhecido, **não** estimativa por pixels ou texto.
- Alias legado de Policarpo preservado. Critério de aceite: nenhuma regressão significativa em relação ao baseline do UX-01.
