import type { Scene } from "../core/types";
import { asset } from "../core/asset";
import { StaticParallaxScene } from "./StaticParallaxScene";
import { FrameSequenceScene } from "./FrameSequenceScene";
import { SignatureScene } from "./SignatureScene";

/**
 * A ordem narrativa da noite, de cima para baixo.
 * Ato I (Mito, noir estatico) -> Ato II (Adrenalina, Spider-Verse/WebGL) -> Ato III (Realidade, cine).
 * O texto vive na camada de interface (Narrator), nunca dentro do video.
 */
export const storyboard: Scene[] = [
  // ATO I - O MITO
  new StaticParallaxScene({
    id: "act1-intro", act: "act1", vh: 1.5,
    narration: { title: "Uma noite na cidade", body: "Entre o anoitecer e o primeiro raio de sol." },
    layers: [{ src: asset("media/act1/intro.png"), depth: 0.3 }],
  }),
  new StaticParallaxScene({
    id: "act1-rooftop", act: "act1", vh: 2,
    narration: { kicker: "O Mito", title: "O vigia", body: "Antes de cair na cidade, ele a observa do alto, imóvel como a lenda que o precede." },
    layers: [{ src: asset("media/act1/rooftop.png"), depth: 0.6 }],
  }),
  new StaticParallaxScene({
    id: "act1-legend1", act: "act1", vh: 1.6,
    narration: { title: "A picada", body: "Uma aranha. Um acidente. O instante que parte a vida em antes e depois." },
    layers: [{ src: asset("media/act1/legend1.png"), depth: 0.5 }],
  }),
  new StaticParallaxScene({
    id: "act1-legend2", act: "act1", vh: 1.6,
    narration: { title: "A perda", body: "Todo poder cobra um preço. O dele foi aprender, tarde demais, o peso da responsabilidade." },
    layers: [{ src: asset("media/act1/legend2.png"), depth: 0.5 }],
  }),
  new StaticParallaxScene({
    id: "act1-legend3", act: "act1", vh: 1.6,
    narration: { title: "A escolha", body: "Do luto nasce a decisão: enquanto houver noite, alguém precisa velar por ela." },
    layers: [{ src: asset("media/act1/legend3.png"), depth: 0.5 }],
  }),

  // ATO II - A ADRENALINA (WebGL Spider-Verse)
  new FrameSequenceScene({
    id: "act2-leap", act: "act2", vh: 3, webgl: true,
    narration: { kicker: "A Adrenalina", title: "O salto", body: "Ele se joga. A cidade deixa de ser cenário e vira velocidade." },
    manifestUrl: asset("media/act2/leap/manifest.json"),
  }),
  new FrameSequenceScene({
    id: "act2-swing", act: "act2", vh: 4, webgl: true,
    narration: { title: "O balanço", body: "De prédio em prédio, o medo da queda vira a alegria do voo." },
    manifestUrl: asset("media/act2/swing/manifest.json"),
  }),
  new FrameSequenceScene({
    id: "act2-city", act: "act2", vh: 3, webgl: true,
    narration: { title: "A cidade viva", body: "Cada esquina acende um chamado. Ele responde a todos." },
    manifestUrl: asset("media/act2/city/manifest.json"),
  }),

  // ATO III - A REALIDADE (cinematografico)
  new FrameSequenceScene({
    id: "act3-rescue", act: "act3", vh: 4,
    narration: { kicker: "A Realidade", title: "O resgate", body: "Sob a chuva, a fantasia encontra a consequência. Uma vida em suas mãos." },
    manifestUrl: asset("media/act3/rescue/manifest.json"),
  }),
  new FrameSequenceScene({
    id: "act3-dawn", act: "act3", vh: 4,
    narration: { title: "O amanhecer", body: "A cidade desperta sem saber quem a guardou. E está tudo bem." },
    manifestUrl: asset("media/act3/dawn/manifest.json"),
  }),
  new SignatureScene(),
];
