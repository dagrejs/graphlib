import {Graph} from '../../lib';
import {bellmanFord} from '../../lib/alg';
import type {Edge} from '../../lib/types';
import {tests as shortestPathsTests} from './utils/shortest-paths-tests';

describe("alg.bellmanFord", () => {
    shortestPathsTests(bellmanFord);

    it("Works with negative weight edges on the graph", () => {
        const g = new Graph();
        g.setEdge("a", "b", -1);
        g.setEdge("a", "c", 4);
        g.setEdge("b", "c", 3);
        g.setEdge("b", "d", 2);
        g.setEdge("b", "e", 2);
        g.setEdge("d", "c", 5);
        g.setEdge("d", "b", 1);
        g.setEdge("e", "d", -3);

        expect(bellmanFord(g, "a", weightFn(g))).toEqual({
            a: {distance: 0, predecessor: ''},
            b: {distance: -1, predecessor: "a"},
            c: {distance: 2, predecessor: "b"},
            d: {distance: -2, predecessor: "e"},
            e: {distance: 1, predecessor: "b"}
        });
    });

    it("only weighs each edge once on a path in reverse node order", () => {
        const g = new Graph();
        g.setNodes(["d", "c", "b", "a"]);
        g.setPath(["a", "b", "c", "d"], -1);
        const weight = jest.fn(weightFn(g));

        expect(bellmanFord(g, "a", weight).d).toEqual({distance: -3, predecessor: "c"});
        expect(weight).toHaveBeenCalledTimes(3);
    });

    it("revisits a vertex when a later edge improves its distance", () => {
        const g = new Graph();
        g.setEdge("a", "b", 2);
        g.setEdge("a", "c", 1);
        g.setEdge("b", "d", 3);
        g.setEdge("c", "b", -1);

        expect(bellmanFord(g, "a", weightFn(g)).d).toEqual({distance: 3, predecessor: "b"});
    });

    it("keeps node order when two paths have the same cost", () => {
        const g = new Graph();
        g.setNodes(["a", "b", "c", "d"]);
        g.setPath(["a", "c", "d"]);
        g.setPath(["a", "b", "d"]);

        expect(bellmanFord(g, "a").d).toEqual({distance: 2, predecessor: "b"});
    });

    it("detects a negative self-loop only when reachable", () => {
        const g = new Graph();
        g.setEdge("a", "a", -1);
        expect(() => bellmanFord(g, "a", weightFn(g))).toThrow("negative weight cycle");

        g.setNode("b");
        expect(bellmanFord(g, "b", weightFn(g)).a?.distance).toBe(Number.POSITIVE_INFINITY);
    });

    it("Throws an error if the graph contains a negative weight cycle", () => {
        const g = new Graph();
        g.setEdge("a", "b", 1);
        g.setEdge("b", "c", 3);
        g.setEdge("c", "d", -5);
        g.setEdge("d", "e", 4);
        g.setEdge("d", "b", 1);
        g.setEdge("c", "f", 8);

        expect(() => {
            bellmanFord(g, "a", weightFn(g));
        }).toThrow();
    });
});

function weightFn(g: Graph) {
    return (e: Edge) => {
        return g.edge(e) as number;
    };
}
