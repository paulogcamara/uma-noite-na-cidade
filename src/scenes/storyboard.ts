import type { Scene } from "../core/types";
import { StaticParallaxScene } from "./StaticParallaxScene";
import { FrameSequenceScene } from "./FrameSequenceScene";
import { SignatureScene } from "./SignatureScene";

/**
 * A ordem narrativa da noite, de cima para baixo.
 * Ato I (Mito, noir estatico) -> Ato II (Adrenalina, Spider-Verse/WebGL) -> Ato III (Realidade, cine).
 * Cada decisao de cena tem justificativa no spec (docs/specs).
 */
export const storyboard: Scene[] = [
  // ATO I - O MITO
  new StaticParallaxScene({
    id: "act1-intro", act: "act1", vh: 1.5,
    caption: "Uma noite na cidade.",
    layers: [{ src: "/media/act1/intro.png", depth: 0.3 }],
  }),
  new StaticParallaxScene({
    id: "act1-rooftop", act: "act1", vh: 2,
    caption: "Entardecer. Ele observa a cidade respirar.",
    layers: [{ src: "/media/act1/rooftop.png", depth: 0.6 }],
  }),
  new StaticParallaxScene({
    id: "act1-legend1", act: "act1", vh: 1.6,
    caption: "Tudo começa com uma picada.",
    layers: [{ src: "/media/act1/legend1.png", depth: 0.5 }],
  }),
  new StaticParallaxScene({
    id: "act1-legend2", act: "act1", vh: 1.6,
    caption: "E com uma perda que não se desfaz.",
    layers: [{ src: "/media/act1/legend2.png", depth: 0.5 }],
  }),
  new StaticParallaxScene({
    id: "act1-legend3", act: "act1", vh: 1.6,
    caption: "Do luto, nasce a escolha.",
    layers: [{ src: "/media/act1/legend3.png", depth: 0.5 }],
  }),

  // ATO II - A ADRENALINA (WebGL Spider-Verse)
  new FrameSequenceScene({
    id: "act2-leap", act: "act2", vh: 3, webgl: true,
    manifestUrl: "/media/act2/leap/manifest.json",
    caption: "Então ele salta.",
  }),
  new FrameSequenceScene({
    id: "act2-swing", act: "act2", vh: 4, webgl: true,
    manifestUrl: "/media/act2/swing/manifest.json",
    caption: "E a cidade vira velocidade.",
  }),
  new FrameSequenceScene({
    id: "act2-city", act: "act2", vh: 3, webgl: true,
    manifestUrl: "/media/act2/city/manifest.json",
    caption: "Cada esquina, um chamado.",
  }),

  // ATO III - A REALIDADE (cinematografico)
  new FrameSequenceScene({
    id: "act3-rescue", act: "act3", vh: 4,
    manifestUrl: "/media/act3/rescue/manifest.json",
    caption: "Quando o peso é real, ele aparece.",
  }),
  new FrameSequenceScene({
    id: "act3-dawn", act: "act3", vh: 4,
    manifestUrl: "/media/act3/dawn/manifest.json",
    caption: "E a noite entrega a manhã.",
  }),
  new SignatureScene(),
];
