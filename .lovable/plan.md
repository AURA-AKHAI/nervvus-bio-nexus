# Otimização de Performance da Hero Section

## Objetivo
Reduzir o tempo de carregamento e o LCP (Largest Contentful Paint) da Hero Section com pré-carregamento de recursos críticos, formatos de imagem modernos e carregamento progressivo de elementos.

## Diagnóstico (confirmado no código)

| Recurso | Estado atual | Problema |
|---|---|---|
| `hero-neural.jpg` | JPEG 1920×1280 (~100KB), import único | Sem AVIF/WebP, sem srcset responsivo, sem preload, sem `fetchpriority` |
| Foto do fundador | PNG 969KB via CDN, `eager` + `fetchPriority="high"` | Abaixo da dobra, mas compete em banda/prioridade com o hero |
| `LeadModal` + `LeadForm` | Import estático (~28KB fonte) | Código de formulário/agendamento no bundle inicial sem uso imediato |
| Conteúdo do hero | Renderiza tudo de uma vez | Sem entrada progressiva; imagem aparece "secando" de cima para baixo em conexões lentas |

## Mudanças

### 1. Imagem do hero — formatos modernos e responsivos
- Instalar `vite-imagetools` (roda no build, não afeta o runtime).
- Gerar variantes: `w=768;1280;1920` × `avif;webp;jpg` (fallback).
- Substituir o `<img>` por `<picture>` com `srcset`/`sizes` — celulares baixam ~30–60KB em AVIF em vez de 100KB JPEG.

### 2. Pré-carregamento do recurso crítico (LCP)
- No `head()` da rota `src/routes/index.tsx`: `<link rel="preload" as="image" imagesrcset="..." type="image/avif" fetchpriority="high">` apontando para o srcset AVIF — o navegador inicia o download no parse do HTML, antes do JS/CSS.
- No `<img>` do hero: `fetchpriority="high"` + `decoding="async"` (width/height já existem — sem CLS).

### 3. Carregamento progressivo da imagem (blur-up)
- Gerar placeholder minúsculo (`w=24`, WebP, inline como data URI < 4KB).
- Hero renderiza o placeholder borrado instantaneamente; a imagem real faz fade-in suave ao concluir o load (`onLoad` + transição de opacidade CSS).

### 4. Entrada progressiva do conteúdo do hero
- Animação CSS pura de entrada (fade + blur + translateY) escalonada: selo → H1 → subtítulo → CTAs (delays ~100–250ms).
- Respeita `prefers-reduced-motion` (desativa animações para quem prefere).

### 5. Correção da foto do fundador (libera banda para o hero)
- Reverter para `loading="lazy"` + `fetchpriority="low"` (está abaixo da dobra).
- Recomprimir o PNG de 969KB para WebP (~<150KB) e subir como novo asset CDN — resolve a lentidão de abertura da foto sem sacrificar o hero.

### 6. Code-splitting do modal de aplicação
- `React.lazy` + `Suspense` para `LeadModal`/`LeadForm`: o código de formulário e agendamento só baixa quando o usuário clica num CTA.

## Arquivos alterados
- `package.json` / `vite.config.ts` — plugin imagetools
- `src/routes/index.tsx` — `<picture>` do hero, preload no `head()`, lazy do modal, fundador lazy
- `src/styles.css` — keyframes de entrada do hero + `prefers-reduced-motion`
- `src/assets/founder-geovane.webp.asset.json` — novo asset comprimido (PNG antigo removido)

## Verificação
- Build de produção sem erros.
- Playwright: conferir aba Network (hero carrega em AVIF/WebP com prioridade alta; fundador só baixa após scroll; chunk do modal só baixa ao abrir), medir `performance.getEntriesByType('largest-contentful-paint')` e screenshots do hero antes/depois.
