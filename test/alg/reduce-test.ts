import {Graph} from '../../lib';
import {postorder, preorder} from '../../lib/alg';
import {reduce} from '../../lib/alg/reduce';

describe("alg.reduce", () => {
    it("returns the initial accumulator value when the graph is empty",
        () => {
            const g = new Graph();

            expect(reduce(g, [], "pre", (a: number, _) => {
                return a;
            }, 0)).toEqual(0);
        }
    );

    it("applies the accumulator function to all nodes in the graph", () => {
        const g = new Graph({directed: false});
        g.setPath(["1", "2", "3", "5", "7"]);
        g.setPath(["2", "5", "11", "13"]);

        expect(reduce(g, "2", "pre", (a, b) => {
            return Number(a) + Number(b);
        }, 0)).toEqual(42);
    });

    it("traverses the graph in pre order", () => {
        const g = new Graph({directed: false});
        g.setPath(["1", "2", "3", "5", "7"]);
        g.setPath(["2", "5", "11", "13"]);

        expect(reduce(g, "2", "pre", (a, b) => {
            return a + b + "-";
        }, "")).toEqual("2-1-3-5-11-13-7-");
    });

    it("traverses the graph in post order", () => {
        const g = new Graph({directed: false});
        g.setPath(["1", "2", "3", "5", "7"]);
        g.setPath(["2", "5", "11", "13"]);

        expect(reduce(g, "2", "post", (a, b) => {
            return a + b + "-";
        }, "")).toEqual("1-13-11-7-5-3-2-");
    });

    it("handles prototype property node ids", () => {
        const g = new Graph();
        g.setPath(["toString", "constructor", "__proto__"]);

        expect(reduce(g, "toString", "pre", (acc: string[], v) => {
            acc.push(v);
            return acc;
        }, [])).toEqual(["toString", "constructor", "__proto__"]);
    });

    it("traverses deep directed and undirected paths without overflowing the stack", () => {
        const nodes = Array.from({length: 20000}, (_, i) => `node-${i}`);
        const reversed = [...nodes].reverse();

        for (const directed of [true, false]) {
            const graph = new Graph({directed}).setPath(nodes);
            expect(preorder(graph, [nodes[0]!, nodes[10000]!])).toEqual(nodes);
            expect(postorder(graph, [nodes[0]!, nodes[10000]!])).toEqual(reversed);
        }

        const graph = new Graph().setPath(nodes);
        expect(reduce(graph, nodes[0]!, "post", (count) => count + 1, 0)).toBe(nodes.length);
    });

    it("preserves traversal order across cycles, shared descendants, and multiple roots", () => {
        const graph = new Graph()
            .setPath(["a", "b", "d"])
            .setEdge("a", "c")
            .setEdge("c", "d")
            .setEdge("d", "a")
            .setNode("isolated");

        expect(preorder(graph, ["a", "c", "isolated"])).toEqual(["a", "b", "d", "c", "isolated"]);
        expect(postorder(graph, ["a", "c", "isolated"])).toEqual(["d", "b", "c", "a", "isolated"]);
    });
});
