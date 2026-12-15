import {Graph} from '../../lib';
import {ancestors, descendants} from '../../lib/alg';

describe("alg.ancestors and alg.descendants", () => {
    it("distinguishes incoming and outgoing paths through cycles and diamonds", () => {
        const g = new Graph();
        g.setPath(["a", "b", "c", "d", "b"]);
        g.setPath(["b", "e", "d", "f"]);
        g.setNode("isolated");
        expect(ancestors(g, "b").sort()).toEqual(["a", "c", "d", "e"]);
        expect(descendants(g, "b").sort()).toEqual(["c", "d", "e", "f"]);
        expect(ancestors(g, "isolated")).toEqual([]);
        expect(descendants(g, "isolated")).toEqual([]);
    });

    it("visits parallel edges once and ignores compound containment", () => {
        const g = new Graph({multigraph: true, compound: true});
        g.setParent("child", "parent");
        g.setEdge("child", "child");
        g.setEdge("child", "target", {}, "first");
        g.setEdge("child", "target", {}, "second");
        expect(ancestors(g, "target")).toEqual(["child"]);
        expect(descendants(g, "child")).toEqual(["target"]);
        expect(ancestors(g, "child")).toEqual([]);
        expect(descendants(g, "parent")).toEqual([]);
    });

    it("follows undirected edges in either direction", () => {
        const g = new Graph({directed: false});
        g.setPath(["a", "b", "c"]);
        g.setNode("d");
        expect(ancestors(g, "b").sort()).toEqual(["a", "c"]);
        expect(descendants(g, "b").sort()).toEqual(["a", "c"]);
    });

    it("rejects unknown nodes consistently with preorder", () => {
        for (const query of [ancestors, descendants]) {
            expect(() => query(new Graph(), "missing")).toThrow("Graph does not have node: missing");
        }
    });

    it("traverses deep paths in both directions without recursion", () => {
        const nodes = Array.from({length: 20000}, (_, i) => String(i));
        const g = new Graph().setPath(nodes);
        expect(descendants(g, "0")).toEqual(nodes.slice(1));
        expect(ancestors(g, "19999")).toEqual(nodes.slice(0, -1).reverse());
    });
});
