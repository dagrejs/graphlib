import {Graph} from '../../lib';
import {tarjan} from '../../lib/alg';

describe("alg.tarjan", () => {
    it("returns an empty array for an empty graph", () => {
        expect(tarjan(new Graph())).toEqual([]);
    });

    it("returns singletons for nodes not in a strongly connected component", () => {
        const g = new Graph();
        g.setPath(["a", "b", "c"]);
        g.setEdge("d", "c");
        expect(sort(tarjan(g))).toEqual([["a"], ["b"], ["c"], ["d"]]);
    });

    it("returns a single component for a cycle of 1 edge", () => {
        const g = new Graph();
        g.setPath(["a", "b", "a"]);
        expect(sort(tarjan(g))).toEqual([["a", "b"]]);
    });

    it("returns a single component for a triangle", () => {
        const g = new Graph();
        g.setPath(["a", "b", "c", "a"]);
        expect(sort(tarjan(g))).toEqual([["a", "b", "c"]]);
    });

    it("can find multiple components", () => {
        const g = new Graph();
        g.setPath(["a", "b", "a"]);
        g.setPath(["c", "d", "e", "c"]);
        g.setNode("f");
        expect(sort(tarjan(g))).toEqual([["a", "b"], ["c", "d", "e"], ["f"]]);
    });

    it("handles prototype property node ids", () => {
        const g = new Graph();
        g.setPath(["toString", "__proto__", "toString"]);
        g.setNode("constructor");
        expect(sort(tarjan(g))).toEqual([["__proto__", "toString"], ["constructor"]]);
    });

    it("traverses deep graphs without overflowing the stack", () => {
        const nodes = Array.from({length: 20000}, (_, i) => `node-${i}`);
        const reversed = [...nodes].reverse();
        const g = new Graph().setPath(nodes);
        expect(tarjan(g)).toEqual(reversed.map(v => [v]));

        g.setEdge("node-19999", "node-0");
        expect(tarjan(g)).toEqual([reversed]);
    });

    it("preserves component order across cycles, shared descendants, and multiple roots", () => {
        const g = new Graph();
        g.setPath(["a", "b", "c", "b"]);
        g.setPath(["a", "d", "e", "d"]);
        g.setEdge("c", "e");
        g.setPath(["f", "a"]);
        expect(tarjan(g)).toEqual([["d", "e"], ["c", "b"], ["a"], ["f"]]);
    });
});

// A helper that sorts components and their contents
function sort(cmpts: string[][]): string[][] {
    return cmpts.map(cmpt => cmpt.sort()).sort((a, b) => a[0]!.localeCompare(b[0]!));
}
