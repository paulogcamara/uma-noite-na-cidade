import { describe, it, expect } from "vitest";
import { clamp01, mapRange, frameIndexForProgress, sceneProgress } from "./math";
describe("clamp01", () => {
    it("limita ao intervalo [0,1]", () => {
        expect(clamp01(-0.5)).toBe(0);
        expect(clamp01(0.5)).toBe(0.5);
        expect(clamp01(2)).toBe(1);
    });
});
describe("mapRange", () => {
    it("remapeia linearmente", () => {
        expect(mapRange(5, 0, 10, 0, 100)).toBe(50);
        expect(mapRange(0, 0, 10, 0, 100)).toBe(0);
    });
});
describe("frameIndexForProgress", () => {
    it("mapeia progresso para indice de quadro valido", () => {
        expect(frameIndexForProgress(0, 100)).toBe(0);
        expect(frameIndexForProgress(1, 100)).toBe(99);
        expect(frameIndexForProgress(0.5, 100)).toBe(50);
    });
    it("nunca estoura os limites", () => {
        expect(frameIndexForProgress(-1, 10)).toBe(0);
        expect(frameIndexForProgress(2, 10)).toBe(9);
    });
});
describe("sceneProgress", () => {
    it("retorna 0 antes do range, 1 depois, e fracao dentro", () => {
        expect(sceneProgress(0, 100, 200)).toBe(0);
        expect(sceneProgress(150, 100, 200)).toBe(0.5);
        expect(sceneProgress(300, 100, 200)).toBe(1);
    });
});
