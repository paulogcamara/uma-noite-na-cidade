import { describe, it, expect } from "vitest";
import { computeRanges } from "./sceneManager";
describe("computeRanges", () => {
    it("acumula alturas em pixels a partir das alturas em vh", () => {
        const ranges = computeRanges([{ id: "a", vh: 1 }, { id: "b", vh: 2 }], 1000);
        expect(ranges).toEqual([
            { id: "a", start: 0, end: 1000 },
            { id: "b", start: 1000, end: 3000 },
        ]);
    });
});
