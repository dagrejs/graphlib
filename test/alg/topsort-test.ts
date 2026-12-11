import {Graph} from '../../lib';
import {CycleException, topsort} from '../../lib/alg';

describe("alg.topsort", () => {
    it("returns an empty array for an empty graph", () => {
        expect(topsort(new Graph())).toHaveLength(0);
    });

    it("sorts nodes such that earlier nodes have directed edges to later nodes", () => {
        const g = new Graph();
        g.setPath(["b", "c", "a"]);
        expect(topsort(g)).toEqual(["b", "c", "a"]);
    });

    it("works for a diamond", () => {
        const g = new Graph();
        g.setPath(["a", "b", "d"]);
        g.setPath(["a", "c", "d"]);

        const result = topsort(g);
        expect(result.indexOf("a")).toBe(0);
        expect(result.indexOf("b")).toBeLessThan(result.indexOf("d"));
        expect(result.indexOf("c")).toBeLessThan(result.indexOf("d"));
        expect(result.indexOf("d")).toBe(3);
    });

    it("throws CycleException if there is a cycle #1", () => {
        const g = new Graph();
        g.setPath(["b", "c", "a", "b"]);
        expect(() => {
            topsort(g);
        }).toThrow(CycleException);
    });

    it("throws CycleException if there is a cycle #2", () => {
        const g = new Graph();
        g.setPath(["b", "c", "a", "b"]);
        g.setEdge("b", "d");
        expect(() => {
            topsort(g);
        }).toThrow(CycleException);
    });

    it("throws CycleException if there is a cycle #3", () => {
        const g = new Graph();
        g.setPath(["b", "c", "a", "b"]);
        g.setNode("d");
        expect(() => {
            topsort(g);
        }).toThrow(CycleException);
    });

    it("handles prototype property node ids", () => {
        const g = new Graph();
        g.setPath(["toString", "constructor", "__proto__"]);
        expect(topsort(g)).toEqual(["toString", "constructor", "__proto__"]);
    });

    it("traverses deep graphs without overflowing the stack", () => {
        const nodes = Array.from({length: 20000}, (_, i) => `node-${i}`);
        const g = new Graph().setPath(nodes);
        expect(topsort(g)).toEqual(nodes);

        g.setEdge("node-10000", "node-0");
        expect(() => {
            topsort(g);
        }).toThrow(CycleException);
    });
});
