import {Graph} from '../../lib';
import {components} from '../../lib/alg';

describe("alg.components", () => {
    it("returns an empty list for an empty graph", () => {
        expect(components(new Graph({directed: false}))).toHaveLength(0);
    });

    it("returns singleton lists for unconnected nodes", () => {
        const g = new Graph({directed: false});
        g.setNode("a");
        g.setNode("b");

        const result = components(g).sort((a, b) => a[0]!.localeCompare(b[0]!));
        expect(result).toEqual([["a"], ["b"]]);
    });

    it("returns a list of nodes in a component", () => {
        const g = new Graph({directed: false});
        g.setEdge("a", "b");
        g.setEdge("b", "c");

        const result = components(g).map(xs => xs.sort());
        expect(result).toEqual([["a", "b", "c"]]);
    });

    it("returns nodes connected by a neighbor relationship in a digraph", () => {
        const g = new Graph();
        g.setPath(["a", "b", "c", "a"]);
        g.setEdge("d", "c");
        g.setEdge("e", "f");

        const result = components(g).map(xs => xs.sort()).sort((a, b) => a[0]!.localeCompare(b[0]!));
        expect(result).toEqual([["a", "b", "c", "d"], ["e", "f"]]);
    });

    it("handles prototype property node ids", () => {
        const g = new Graph({directed: false});
        g.setEdge("toString", "constructor");
        g.setNode("__proto__");

        const result = components(g).map(xs => xs.sort()).sort((a, b) => a[0]!.localeCompare(b[0]!));
        expect(result).toEqual([["__proto__"], ["constructor", "toString"]]);
    });

    it("traverses deep graphs without overflowing the stack", () => {
        const nodes = Array.from({length: 20000}, (_, i) => `node-${i}`);

        for (const directed of [true, false]) {
            const g = new Graph({directed}).setPath(nodes);
            g.setNode("alone");
            expect(components(g).map(xs => xs.length)).toEqual([nodes.length, 1]);
        }
    });

    it("visits successors before predecessors, in depth-first order", () => {
        const g = new Graph();
        g.setPath(["a", "b", "c"]);
        g.setPath(["a", "d", "c"]);
        g.setPath(["e", "a"]);
        g.setPath(["f", "b"]);
        expect(components(g)).toEqual([["a", "b", "c", "d", "f", "e"]]);
    });
});
