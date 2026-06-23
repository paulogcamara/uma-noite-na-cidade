# Uma Noite na Cidade — Design / Spec

Data: 2026-06-23
Autor: Paulo Câmara
Status: aprovado (pronto para virar plano de implementação)
Tipo: experiência web imersiva (tributo ao Homem-Aranha) com função de portfólio

---

## 1. Visão e princípio condutor

Site-experiência em scroll contínuo que conta "Uma Noite na Cidade" do ponto de vista de um herói mascarado de teia, do entardecer ao amanhecer. Não é uma página de portfólio tradicional: é uma peça cinematográfica navegável cuja própria execução técnica e artística é a prova de talento. O autor aparece apenas no fecho, como assinatura discreta.

**Princípio inegociável: nenhum elemento existe sem justificativa de storytelling.** Toda decisão visual, sonora ou de interação responde a "por que isto está aqui, o que agrega à narrativa e qual sentimento entrega ao usuário". Este documento registra essas justificativas para que o plano de implementação as preserve.

### Tese narrativa

A noite atravessa três atos, e cada ato fala uma língua visual diferente porque representa uma forma diferente de enxergar o herói:

1. O Mito, como nós o imaginamos.
2. A Adrenalina, como se sente ser ele.
3. A Realidade, como ele é de verdade.

O arco do estilo conta uma meta-narrativa por cima da história: imaginar, sentir, ser real. A obra termina na primeira luz do dia, momento em que o autor assina. A passagem do scroll é a passagem do tempo e o deslocamento pela cidade.

---

## 2. Decisões travadas (do brainstorming)

| Decisão | Escolha | Justificativa de storytelling |
|---|---|---|
| Eixo narrativo | Experiência-tributo imersiva | A prova de talento é a execução; o "eu" entra discreto no fim. |
| Arco do scroll | Uma Noite na Cidade (entardecer ao amanhecer) | Fluxo contínuo, sem cortes de enredo; casa com vídeo amarrado ao scroll. |
| Estética | As três, em sequência | A percepção da noite muda; o estilo muda junto e vira narrativa. |
| Estrutura | Três Atos lineares | Coesão máxima; só nessa ordem a meta-narrativa "imagina/sente/é real" funciona. |
| Mecânica de vídeo | Veo gera, canvas roda como sequência de quadros | Scrub fluido e reversível pelo scroll, sem o engasgo de seek em `<video>`. |
| Billing Veo | Ativo | Permite movimento real gerado por IA (image-to-video). |
| Final / autor | Assinatura mínima | A experiência é a estrela; o autor é a marca d'água. |

---

## 3. Estrutura de cenas

Ordem de cima para baixo. Cada cena é um módulo isolado que carrega e descarrega seus próprios assets.

### ATO I — O MITO
Linguagem: noir / quadrinho pintado à mão. Paleta preto, vermelho e azul-tinta. Movimento quase nulo. Sentimento: lenda, contemplação, origem.

- **Cena 0 — Abertura fria.** Tela preta. Um único fio de teia desce conforme o scroll. O título surge. Silêncio. Função: estabelecer tom e convidar ao gesto de rolar.
- **Cena 1 — O telhado ao entardecer.** O herói agachado na gárgula; a cidade vermelha lá embaixo. Arte pintada com parallax sutil em camadas. Função: apresentar o protagonista como ícone imóvel, mítico.
- **Cena 2 — A lenda.** Três painéis curtos que sussurram a origem (a picada, a perda, a responsabilidade), com microtexto PT-BR sobre a arte. Função: dar peso emocional sem expor enredo longo.

### ATO II — A ADRENALINA
Linguagem: Spider-Verse. Retícula de pontos (halftone), aberração cromática, glitch, cores vibrantes, WebGL. Aqui mora o movimento real. Sentimento: euforia, velocidade, juventude.

- **Cena 3 — O salto.** Ele mergulha do prédio; o scroll vira queda livre e a realidade se fragmenta em halftone. Primeira sequência de quadros (Veo) amarrada ao scroll. Função: a virada de energia; o corte do mito para a vivência.
- **Cena 4 — O grande balanço.** Travessia de Manhattan, peça central da obra. Frame-sequence fluido mais shaders WebGL de velocidade e luz por cima. Função: o pico absoluto da experiência e o maior showcase técnico.
- **Cena 5 — A cidade viva.** Neon, ritmo, energia urbana em camadas Spider-Verse. Função: respiro mantendo a alta energia antes da queda de tom do Ato III.

### ATO III — A REALIDADE
Linguagem: cinematográfico fotorrealista. Chuva, neon, reflexo no asfalto, profundidade de campo. Sentimento: peso, humanidade, calma.

- **Cena 6 — O resgate.** O peso fica real; Manhattan fotorrealista à noite, tensão. Frame-sequence cine. Função: aterrar a fantasia em consequência real.
- **Cena 7 — O amanhecer.** A cidade se torna real, calma, primeira luz; a máscara como silhueta. Função: catarse e resolução.
- **Cena 8 — A assinatura.** Nome do autor, uma frase de manifesto, links discretos (GitHub, LinkedIn) na estética cine. Marca d'água, não página de portfólio. Função: revelar o artesão por trás da noite, sem quebrar a experiência.

---

## 4. Mecânica central: scroll-vídeo por sequência de quadros

O vídeo é gerado por IA, mas roda como uma sequência de imagens desenhada no `<canvas>`, com o quadro escolhido pela posição do scroll (a mesma técnica das páginas de produto da Apple). Isso garante fluidez nos dois sentidos, sem o travamento típico de dar seek em `currentTime` de uma tag `<video>`.

Decisão deliberada: **nem toda cena é vídeo.** Frame-sequence é caro em peso e produção, então o scrub de quadros fica reservado aos momentos de movimento real (Cenas 3, 4 e 6). O Ato I é quase todo imagem estática com parallax, o que é narrativamente correto (o mito é quieto) e mantém a abertura leve.

Componentes da mecânica:
- Scroll suave global via Lenis, com um valor de progresso normalizado (0 a 1) por cena.
- Um controlador de cena que mapeia progresso para índice de quadro e dispara o desenho no canvas.
- Pré-carregamento dos quadros da cena atual e da próxima; descarte dos quadros das cenas já passadas.

---

## 5. Pipeline de produção de mídia (IA)

Scripts existentes em `C:\Users\paulo.camara\Desktop\DAS\scripts\media`. Executar com a key configurada em `.env`.

1. **Keyframes:** `gen_image_gemini.py --raw-style` gera o frame inicial e o final de cada cena de movimento, na estética do ato correspondente. O flag `--raw-style` desliga o estilo corporativo dark+azul da DAS, liberando a paleta de cada ato.
2. **Movimento:** `gen_video_gemini.py --image <frame_inicial>` gera o clipe entre os frames via Veo 3.1 (image-to-video).
3. **Extração:** ffmpeg converte o clipe em sequência de quadros WebP otimizados, na taxa efetiva escolhida para o scrub.
4. **Consumo:** os quadros viram o conjunto que o canvas lê em runtime.

As imagens estáticas do Ato I saem direto do Nano Banana, sem passar pelo Veo. Antes de produzir em volume, rodar um clipe-teste curto do Veo para confirmar o billing na prática.

Tratamento de marca (decisão atualizada em 2026-06-23, após teste real): o gerador de imagem (Nano Banana) libera o Aranha literal, mas o gerador de vídeo (Veo) BARRA personagem de terceiros por guardrail ("third-party content"). Teste comprovou que o Veo gera lindamente um herói-aranha ORIGINAL. Decisão travada: usar um herói mascarado original (inspirado no Aranha) em TODOS os atos, para coerência total e 100% de gerabilidade em vídeo. É também o correto para portfólio público.

**Âncora visual do herói (repetir em todo prompt):** "a lean acrobatic masked vigilante in a sleek crimson-red and deep-navy-blue skin-tight suit, smooth dark visor mask with no visible eyes, subtle angular panel lines, no emblem". Gatilhos PROIBIDOS nos prompts (tripam o guardrail): "Spider-Man", "Spider-Verse", "web-slinger", "web". Para balanço, usar "thin grapple cable", não "teia".

---

## 6. Stack e arquitetura de código

- **Build:** Vite + TypeScript.
- **3D / shaders:** Three.js (Ato II, efeitos WebGL de retícula, aberração cromática, velocidade).
- **Scroll:** Lenis para scroll suave; progresso por cena calculado a partir do scroll global.
- **Canvas frame-sequence:** módulo próprio, sem dependência pesada.
- **Deploy:** GitHub Pages (mesmo padrão de particle-genesis, violao-3d).
- **Idioma do conteúdo:** PT-BR em todo microtexto.

Organização modular: um controlador de scroll central e cada cena como módulo isolado, com interface clara de entrada e saída (montar, atualizar por progresso, desmontar e liberar assets). Arquivos focados e pequenos, seguindo o padrão do projeto Frontend 3D do autor.

Estrutura de pastas prevista (a detalhar no plano):

```
uma-noite-na-cidade/
  docs/specs/
  public/media/           quadros e imagens gerados, por ato/cena
  src/
    core/                 controlador de scroll, gerenciador de cenas, loader de frames
    scenes/               um módulo por cena (ato-1-*, ato-2-*, ato-3-*)
    shaders/              GLSL do Ato II
    styles/
    main.ts
  scripts/                automação de extração de frames (ffmpeg) e organização de mídia
  index.html
```

---

## 7. Performance (risco tratado de propósito)

Sequências de quadros pesam, e o site é extenso. Mitigações já assumidas no design:

- Frame-sequence apenas nas três cenas-chave; o resto é imagem estática com parallax e WebGL.
- WebP/AVIF agressivo; taxa de quadros efetiva reduzida (o scrub não precisa de 24 fps para parecer fluido quando amarrado ao scroll).
- Resolução e contagem de quadros menores no mobile.
- Carregamento por ato: só baixar os assets do Ato II ao se aproximar dele; nunca baixar a noite inteira de uma vez.
- Tela de loading cinematográfica na abertura, coerente com o tom do Ato I.

Meta de experiência: abertura rápida, transições sem engasgo, e nunca segurar o usuário esperando download no meio da noite.

---

## 8. Critérios de sucesso

- O scroll controla o movimento de forma fluida e reversível nas cenas de vídeo.
- As três estéticas são reconhecíveis e a transição entre atos é percebida como intencional, não aleatória.
- Cada cena tem sua justificativa de storytelling preservada na execução.
- Mídia gerada por IA em volume, com fallback claro caso o Veo falhe em alguma cena (cair para sequência de stills do Nano Banana naquela cena).
- Carrega rápido e funciona em desktop e mobile.
- O fecho revela o autor sem quebrar a imersão.

---

## 9. Fora de escopo (YAGNI)

- Página de portfólio extensa, blog ou CMS. O fecho é assinatura mínima.
- Backend, autenticação, banco de dados. É site estático.
- Áudio narrado ou trilha complexa nesta primeira versão (pode ser considerado depois; não bloqueia o lançamento).
- Internacionalização. Conteúdo só em PT-BR nesta versão.

---

## 10. Riscos e questões em aberto

- **Veo em volume:** confirmar billing com clipe-teste antes de produzir todas as cenas. Definir orçamento de gerações.
- **Coerência de personagem entre cenas e estéticas:** o herói precisa parecer o mesmo apesar das três linguagens. Estratégia: prompts com âncoras visuais consistentes (traje, proporções) e curadoria manual dos melhores frames.
- **Peso total de mídia no mobile:** validar o orçamento de bytes por ato com testes reais.
- **Last-frame conditioning do Veo:** confirmar se a versão da API aceita condicionar pelo frame final além do inicial; se não, gerar o movimento só pelo frame inicial e selecionar o melhor resultado.
