import {Graph} from '../lib';
import type {Edge} from '../lib/types';

describe("Graph", () => {
    let g: Graph;

    beforeEach(() => {
        g = new Graph();
    });

    describe("initial state", () => {
        it("has no nodes", () => {
            expect(g.nodeCount()).toBe(0);
        });

        it("has no edges", () => {
            expect(g.edgeCount()).toBe(0);
        });

        it("has no attributes", () => {
            expect(g.graph()).toBeUndefined();
        });

        it("defaults to a simple directed graph", () => {
            expect(g.isDirected()).toBe(true);
            expect(g.isCompound()).toBe(false);
            expect(g.isMultigraph()).toBe(false);
        });

        it("can be set to undirected", () => {
            const g = new Graph({directed: false});
            expect(g.isDirected()).toBe(false);
            expect(g.isCompound()).toBe(false);
            expect(g.isMultigraph()).toBe(false);
        });

        it("can be set to a compound graph", () => {
            const g = new Graph({compound: true});
            expect(g.isDirected()).toBe(true);
            expect(g.isCompound()).toBe(true);
            expect(g.isMultigraph()).toBe(false);
        });

        it("can be set to a mulitgraph", () => {
            const g = new Graph({multigraph: true});
            expect(g.isDirected()).toBe(true);
            expect(g.isCompound()).toBe(false);
            expect(g.isMultigraph()).toBe(true);
        });
    });

    describe("setGraph", () => {
        it("can be used to get and set properties for the graph", () => {
            g.setGraph("foo");
            expect(g.graph()).toBe("foo");
        });

        it("is chainable", () => {
            expect(g.setGraph("foo")).toBe(g);
        });
    });

    describe("nodes", () => {
        it("is empty if there are no nodes in the graph", () => {
            expect(g.nodes()).toEqual([]);
        });

        it("returns the ids of nodes in the graph", () => {
            g.setNode("a");
            g.setNode("b");
            expect(g.nodes().sort()).toEqual(["a", "b"]);
        });
    });

    describe("sources", () => {
        it("returns nodes in the graph that have no in-edges", () => {
            g.setPath(["a", "b", "c"]);
            g.setNode("d");
            expect(g.sources().sort()).toEqual(["a", "d"]);
        });

        it("returns only isolated nodes for an undirected graph", () => {
            for (const path of [["a", "b", "c"], ["z", "b", "a"]]) {
                const ug = new Graph({directed: false});
                ug.setPath(path).setEdge("loop", "loop").setNode("isolated");
                expect(ug.sources()).toEqual(["isolated"]);
            }
        });
    });

    describe("sinks", () => {
        it("returns nodes in the graph that have no out-edges", () => {
            g.setPath(["a", "b", "c"]);
            g.setNode("d");
            expect(g.sinks().sort()).toEqual(["c", "d"]);
        });

        it("returns only isolated nodes for an undirected graph", () => {
            for (const path of [["a", "b", "c"], ["z", "b", "a"]]) {
                const ug = new Graph({directed: false});
                ug.setPath(path).setEdge("loop", "loop").setNode("isolated");
                expect(ug.sinks()).toEqual(["isolated"]);
            }
        });
    });

    describe("filterNodes", () => {
        it("returns an identical graph when the filter selects everything", () => {
            g.setGraph("graph label");
            g.setNode("a", 123);
            g.setPath(["a", "b", "c"]);
            g.setEdge("a", "c", 456);
            const g2 = g.filterNodes(() => true);
            expect(g2.nodes().sort()).toEqual(["a", "b", "c"]);
            expect(g2.successors("a")?.sort()).toEqual(["b", "c"]);
            expect(g2.successors("b")?.sort()).toEqual(["c"]);
            expect(g2.node("a")).toEqual(123);
            expect(g2.edge("a", "c")).toEqual(456);
            expect(g2.graph()).toEqual("graph label");
        });

        it("returns an empty graph when the filter selects nothing", () => {
            g.setPath(["a", "b", "c"]);
            const g2 = g.filterNodes(() => false);
            expect(g2.nodes()).toEqual([]);
            expect(g2.edges()).toEqual([]);
        });

        it("only includes nodes for which the filter returns true", () => {
            g.setNodes(["a", "b"]);
            const g2 = g.filterNodes((v) => v === "a");
            expect(g2.nodes()).toEqual(["a"]);
        });

        it("removes edges that are connected to removed nodes", () => {
            g.setEdge("a", "b");
            const g2 = g.filterNodes((v) => v === "a");
            expect(g2.nodes().sort()).toEqual(["a"]);
            expect(g2.edges()).toEqual([]);
        });

        it("preserves the directed option", () => {
            g = new Graph({directed: true});
            expect(g.filterNodes(() => true).isDirected()).toBe(true);

            g = new Graph({directed: false});
            expect(g.filterNodes(() => true).isDirected()).toBe(false);
        });

        it("preserves the multigraph option", () => {
            g = new Graph({multigraph: true});
            expect(g.filterNodes(() => true).isMultigraph()).toBe(true);

            g = new Graph({multigraph: false});
            expect(g.filterNodes(() => true).isMultigraph()).toBe(false);
        });

        it("preserves the compound option", () => {
            g = new Graph({compound: true});
            expect(g.filterNodes(() => true).isCompound()).toBe(true);

            g = new Graph({compound: false});
            expect(g.filterNodes(() => true).isCompound()).toBe(false);
        });

        it("includes subgraphs", () => {
            g = new Graph({compound: true});
            g.setParent("a", "parent");

            const g2 = g.filterNodes(() => true);
            expect(g2.parent("a")).toEqual("parent");
        });

        it("includes multi-level subgraphs", () => {
            g = new Graph({compound: true});
            g.setParent("a", "parent");
            g.setParent("parent", "root");

            const g2 = g.filterNodes(() => true);
            expect(g2.parent("a")).toEqual("parent");
            expect(g2.parent("parent")).toEqual("root");
        });

        it("promotes a node to a higher subgraph if its parent is not included", () => {
            g = new Graph({compound: true});
            g.setParent("a", "parent");
            g.setParent("parent", "root");

            const g2 = g.filterNodes((v) => v !== "parent");
            expect(g2.parent("a")).toEqual("root");
        });

        it("promotes a node without recreating a filtered-out empty-string parent", () => {
            g = new Graph({compound: true});
            g.setParent("", "root").setParent("child", "");

            const g2 = g.filterNodes((v) => v !== "");
            expect(g2.nodes().sort()).toEqual(["child", "root"]);
            expect(g2.parent("child")).toBe("root");
            expect(g2.children("root")).toEqual(["child"]);

            const g3 = new Graph({compound: true}).setParent("child", "").filterNodes((v) => v !== "");
            expect(g3.nodes()).toEqual(["child"]);
            expect(g3.parent("child")).toBeUndefined();
            expect(g3.children()).toEqual(["child"]);
        });

        it("retains an empty-string parent when it passes the filter", () => {
            g = new Graph({compound: true});
            g.setParent("child", "");

            const g2 = g.filterNodes(() => true);
            expect(g2.parent("child")).toBe("");
            expect(g2.children("")).toEqual(["child"]);
        });

        it("preserves default node and edge labels for later additions", () => {
            const nodeLabel = jest.fn((v: string) => `node-${v}`);
            const edgeLabel = jest.fn((v: string, w: string) => `edge-${v}-${w}`);
            g.setDefaultNodeLabel(nodeLabel);
            g.setDefaultEdgeLabel(edgeLabel);
            g.setEdge("a", "b", "existing");
            nodeLabel.mockClear();
            edgeLabel.mockClear();

            const g2 = g.filterNodes(() => true);
            expect(nodeLabel).not.toHaveBeenCalled();
            expect(edgeLabel).not.toHaveBeenCalled();
            expect(g2.edge("a", "b")).toBe("existing");

            g2.setNode("c");
            g2.setEdge("b", "c");
            expect(g2.node("c")).toBe("node-c");
            expect(g2.edge("b", "c")).toBe("edge-b-c");
        });

        it("preserves empty-string edge names distinct from unnamed edges", () => {
            for (const directed of [true, false]) {
                const mg = new Graph({directed, multigraph: true});
                mg.setEdge("a", "b", 7).setEdge("a", "b", 2, "");

                const copy = mg.filterNodes(() => true);
                expect(copy.edgeCount()).toBe(2);
                expect(copy.edge("a", "b", "")).toBe(2);
                expect(copy.edge("a", "b")).toBe(7);
            }
        });
    });

    describe("setNodes", () => {
        it("creates multiple nodes", () => {
            g.setNodes(["a", "b", "c"]);
            expect(g.hasNode("a")).toBe(true);
            expect(g.hasNode("b")).toBe(true);
            expect(g.hasNode("c")).toBe(true);
        });

        it("can set a value for all of the nodes", () => {
            g.setNodes(["a", "b", "c"], "foo");
            expect(g.node("a")).toBe("foo");
            expect(g.node("b")).toBe("foo");
            expect(g.node("c")).toBe("foo");
        });

        it("is chainable", () => {
            expect(g.setNodes(["a", "b", "c"])).toBe(g);
        });

        it("clears existing node labels when undefined is explicitly passed", () => {
            g.setNodes(["a", "b"], "old");
            expect(g.setNodes(["a", "b"], undefined)).toBe(g);
            expect(g.node("a")).toBeUndefined();
            expect(g.node("b")).toBeUndefined();
        });

        it("does not call a node default factory when undefined is explicitly passed", () => {
            const factory = jest.fn(() => "default");
            g.setDefaultNodeLabel(factory);
            g.setNodes(["a", "b"], undefined);
            expect(g.nodes()).toEqual(["a", "b"]);
            expect(g.node("a")).toBeUndefined();
            expect(g.node("b")).toBeUndefined();
            expect(factory).not.toHaveBeenCalled();
        });

        it("preserves existing labels and uses defaults when the label is omitted", () => {
            g.setDefaultNodeLabel((v) => `default-${v}`).setNode("a", "old");
            g.setNodes(["a", "b"]);
            expect(g.node("a")).toBe("old");
            expect(g.node("b")).toBe("default-b");
        });
    });

    describe("setNode", () => {
        it("creates the node if it isn't part of the graph", () => {
            g.setNode("a");
            expect(g.hasNode("a")).toBe(true);
            expect(g.node("a")).toBeUndefined();
            expect(g.nodeCount()).toBe(1);
        });

        it("can set a value for the node", () => {
            g.setNode("a", "foo");
            expect(g.node("a")).toBe("foo");
        });

        it("does not change the node's value with a 1-arg invocation", () => {
            g.setNode("a", "foo");
            g.setNode("a");
            expect(g.node("a")).toBe("foo");
        });

        it("can remove the node's value by passing undefined", () => {
            g.setNode("a", undefined);
            expect(g.node("a")).toBeUndefined();
        });

        it("is idempotent", () => {
            g.setNode("a", "foo");
            g.setNode("a", "foo");
            expect(g.node("a")).toBe("foo");
            expect(g.nodeCount()).toBe(1);
        });

        it("uses the stringified form of the id", () => {
            g.setNode(String(1));
            expect(g.hasNode(String(1))).toBe(true);
            expect(g.hasNode("1")).toBe(true);
            expect(g.nodes()).toEqual(["1"]);
        });

        it("is chainable", () => {
            expect(g.setNode("a")).toBe(g);
        });
    });

    describe("setNodeDefaults", () => {
        it("sets a default label for new nodes", () => {
            g.setDefaultNodeLabel("foo");
            g.setNode("a");
            expect(g.node("a")).toBe("foo");
        });

        it("does not change existing nodes", () => {
            g.setNode("a");
            g.setDefaultNodeLabel("foo");
            expect(g.node("a")).toBeUndefined();
        });

        it("is not used if an explicit value is set", () => {
            g.setDefaultNodeLabel("foo");
            g.setNode("a", "bar");
            expect(g.node("a")).toBe("bar");
        });

        it("can take a function", () => {
            g.setDefaultNodeLabel(() => "foo");
            g.setNode("a");
            expect(g.node("a")).toBe("foo");
        });

        it("can take a function that takes the node's name", () => {
            g.setDefaultNodeLabel((v: string) => v + "-foo");
            g.setNode("a");
            expect(g.node("a")).toBe("a-foo");
        });

        it("is chainable", () => {
            expect(g.setDefaultNodeLabel("foo")).toBe(g);
        });
    });

    describe("node", () => {
        it("returns undefined if the node isn't part of the graph", () => {
            expect(g.node("a")).toBeUndefined();
        });

        it("returns the value of the node if it is part of the graph", () => {
            g.setNode("a", "foo");
            expect(g.node("a")).toBe("foo");
        });
    });

    describe("removeNode", () => {
        it("does nothing if the node is not in the graph", () => {
            expect(g.nodeCount()).toBe(0);
            g.removeNode("a");
            expect(g.hasNode("a")).toBe(false);
            expect(g.nodeCount()).toBe(0);
        });

        it("removes the node if it is in the graph", () => {
            g.setNode("a");
            g.removeNode("a");
            expect(g.hasNode("a")).toBe(false);
            expect(g.nodeCount()).toBe(0);
        });

        it("is idempotent", () => {
            g.setNode("a");
            g.removeNode("a");
            g.removeNode("a");
            expect(g.hasNode("a")).toBe(false);
            expect(g.nodeCount()).toBe(0);
        });

        it("removes edges incident on the node", () => {
            g.setEdge("a", "b");
            g.setEdge("b", "c");
            g.removeNode("b");
            expect(g.edgeCount()).toBe(0);
        });

        it("removes incident edges with empty-string names", () => {
            for (const directed of [true, false]) {
                const mg = new Graph({directed, multigraph: true});
                mg.setEdge("a", "b", 2, "");
                mg.removeNode("a");
                expect(mg.edges()).toEqual([]);
                expect(mg.edgeCount()).toBe(0);
                expect(mg.nodeEdges("b")).toEqual([]);
            }
        });

        it("removes parent / child relationships for the node", () => {
            const g = new Graph({compound: true});
            g.setParent("c", "b");
            g.setParent("b", "a");
            g.removeNode("b");
            expect(g.parent("b")).toBeUndefined();
            expect(g.children("b")).toEqual([]);
            expect(g.children("a")).not.toContain("b");
            expect(g.parent("c")).toBeUndefined();
        });

        it("is chainable", () => {
            expect(g.removeNode("a")).toBe(g);
        });
    });

    describe("setParent", () => {
        beforeEach(() => {
            g = new Graph({compound: true});
        });

        it("throws if the graph is not compound", () => {
            expect(() => {
                new Graph().setParent("a", "parent");
            }).toThrow();
        });

        it("creates the parent if it does not exist", () => {
            g.setNode("a");
            g.setParent("a", "parent");
            expect(g.hasNode("parent")).toBe(true);
            expect(g.parent("a")).toBe("parent");
        });

        it("creates the child if it does not exist", () => {
            g.setNode("parent");
            g.setParent("a", "parent");
            expect(g.hasNode("a")).toBe(true);
            expect(g.parent("a")).toBe("parent");
        });

        it("has the parent as undefined if it has never been invoked", () => {
            g.setNode("a");
            expect(g.parent("a")).toBeUndefined();
        });

        it("moves the node from the previous parent", () => {
            g.setParent("a", "parent");
            g.setParent("a", "parent2");
            expect(g.parent("a")).toBe("parent2");
            expect(g.children("parent")).toEqual([]);
            expect(g.children("parent2")).toEqual(["a"]);
        });

        it("removes the parent if the parent is undefined", () => {
            g.setParent("a", "parent");
            g.setParent("a", undefined);
            expect(g.parent("a")).toBeUndefined();
            expect(g.children().sort()).toEqual(["a", "parent"]);
        });

        it("removes the parent if no parent was specified", () => {
            g.setParent("a", "parent");
            g.setParent("a");
            expect(g.parent("a")).toBeUndefined();
            expect(g.children().sort()).toEqual(["a", "parent"]);
        });

        it("is idempotent to remove a parent", () => {
            g.setParent("a", "parent");
            g.setParent("a");
            g.setParent("a");
            expect(g.parent("a")).toBeUndefined();
            expect(g.children().sort()).toEqual(["a", "parent"]);
        });

        it("uses the stringified form of the id", () => {
            g.setParent(String(2), String(1));
            g.setParent(String(3), String(2));
            expect(g.parent(String(2))).toBe("1");
            expect(g.parent("2")).toBe("1");
            expect(g.parent(String(3))).toBe("2");
        });

        it("preserves the tree invariant", () => {
            g.setParent("c", "b");
            g.setParent("b", "a");
            expect(() => {
                g.setParent("a", "c");
            }).toThrow();
        });

        it("preserves the tree invariant for non-string ids", () => {
            const one = 1 as unknown as string;
            const two = 2 as unknown as string;
            expect(() => g.setParent(one, one)).toThrow();
            g.setParent(one, two);
            expect(() => g.setParent(two, one)).toThrow();
            expect(g.parent("1")).toBe("2");
            expect(g.parent("2")).toBeUndefined();
        });

        it("is chainable", () => {
            expect(g.setParent("a", "parent")).toBe(g);
        });
    });

    describe("parent", () => {
        beforeEach(() => {
            g = new Graph({compound: true});
        });

        it("returns undefined if the graph is not compound", () => {
            expect(new Graph({compound: false}).parent("a")).toBeUndefined();
        });

        it("returns undefined if the node is not in the graph", () => {
            expect(g.parent("a")).toBeUndefined();
        });

        it("defaults to undefined for new nodes", () => {
            g.setNode("a");
            expect(g.parent("a")).toBeUndefined();
        });

        it("returns the current parent assignment", () => {
            g.setNode("a");
            g.setNode("parent");
            g.setParent("a", "parent");
            expect(g.parent("a")).toBe("parent");
        });
    });

    describe("children", () => {
        beforeEach(() => {
            g = new Graph({compound: true});
        });

        it("returns undefined if the node is not in the graph", () => {
            expect(g.children("a")).toEqual([]);
        });

        it("defaults to en empty list for new nodes", () => {
            g.setNode("a");
            expect(g.children("a")).toEqual([]);
        });

        it("returns undefined for a non-compound graph without the node", () => {
            const g = new Graph();
            expect(g.children("a")).toEqual([]);
        });

        it("returns an empty list for a non-compound graph with the node", () => {
            const g = new Graph();
            g.setNode("a");
            expect(g.children("a")).toEqual([]);
        });

        it("returns all nodes for the root of a non-compound graph", () => {
            const g = new Graph();
            g.setNode("a");
            g.setNode("b");
            expect(g.children().sort()).toEqual(["a", "b"]);
        });

        it("returns children for the node", () => {
            g.setParent("a", "parent");
            g.setParent("b", "parent");
            expect(g.children("parent")?.sort()).toEqual(["a", "b"]);
        });

        it("returns all nodes without a parent when the parent is not set", () => {
            g.setNode("a");
            g.setNode("b");
            g.setNode("c");
            g.setNode("parent");
            g.setParent("a", "parent");
            expect(g.children().sort()).toEqual(["b", "c", "parent"]);
            expect(g.children(undefined)?.sort()).toEqual(["b", "c", "parent"]);
        });
    });

    describe("predecessors", () => {
        it("returns undefined for a node that is not in the graph", () => {
            expect(g.predecessors("a")).toBeUndefined();
        });

        it("returns the predecessors of a node", () => {
            g.setEdge("a", "b");
            g.setEdge("b", "c");
            g.setEdge("a", "a");
            expect(g.predecessors("a")?.sort()).toEqual(["a"]);
            expect(g.predecessors("b")?.sort()).toEqual(["a"]);
            expect(g.predecessors("c")?.sort()).toEqual(["b"]);
        });
    });

    describe("successors", () => {
        it("returns undefined for a node that is not in the graph", () => {
            expect(g.successors("a")).toBeUndefined();
        });

        it("returns the successors of a node", () => {
            g.setEdge("a", "b");
            g.setEdge("b", "c");
            g.setEdge("a", "a");
            expect(g.successors("a")?.sort()).toEqual(["a", "b"]);
            expect(g.successors("b")?.sort()).toEqual(["c"]);
            expect(g.successors("c")?.sort()).toEqual([]);
        });
    });

    describe("neighbors", () => {
        it("returns undefined for a node that is not in the graph", () => {
            expect(g.neighbors("a")).toBeUndefined();
        });

        it("returns the neighbors of a node", () => {
            g.setEdge("a", "b");
            g.setEdge("b", "c");
            g.setEdge("a", "a");
            expect(g.neighbors("a")?.sort()).toEqual(["a", "b"]);
            expect(g.neighbors("b")?.sort()).toEqual(["a", "c"]);
            expect(g.neighbors("c")?.sort()).toEqual(["b"]);
        });
    });

    describe("isLeaf", () => {
        it("returns false for connected node in undirected graph", () => {
            g = new Graph({directed: false});
            g.setNode("a");
            g.setNode("b");
            g.setEdge("a", "b");
            expect(g.isLeaf("b")).toBe(false);
        });
        it("returns true for an unconnected node in undirected graph", () => {
            g = new Graph({directed: false});
            g.setNode("a");
            expect(g.isLeaf("a")).toBe(true);
        });
        it("returns true for unconnected node in directed graph", () => {
            g.setNode("a");
            expect(g.isLeaf("a")).toBe(true);
        });
        it("returns false for predecessor node in directed graph", () => {
            g.setNode("a");
            g.setNode("b");
            g.setEdge("a", "b");
            expect(g.isLeaf("a")).toBe(false);
        });
        it("returns true for successor node in directed graph", () => {
            g.setNode("a");
            g.setNode("b");
            g.setEdge("a", "b");
            expect(g.isLeaf("b")).toBe(true);
        });
    });

    describe("edges", () => {
        it("is empty if there are no edges in the graph", () => {
            expect(g.edges()).toEqual([]);
        });

        it("returns the keys for edges in the graph", () => {
            g.setEdge("a", "b");
            g.setEdge("b", "c");
            expect(g.edges().sort(sortEdges)).toEqual([
                {v: "a", w: "b"},
                {v: "b", w: "c"}
            ]);
        });
    });

    describe("setPath", () => {
        it("creates a path of mutiple edges", () => {
            g.setPath(["a", "b", "c"]);
            expect(g.hasEdge("a", "b")).toBe(true);
            expect(g.hasEdge("b", "c")).toBe(true);
        });

        it("can set a value for all of the edges", () => {
            g.setPath(["a", "b", "c"], "foo");
            expect(g.edge("a", "b")).toBe("foo");
            expect(g.edge("b", "c")).toBe("foo");
        });

        it("is chainable", () => {
            expect(g.setPath(["a", "b", "c"])).toBe(g);
        });

        it("treats an empty path as a no-op without calling label factories", () => {
            const nodeLabel = jest.fn(() => "node");
            const edgeLabel = jest.fn(() => "edge");
            g.setDefaultNodeLabel(nodeLabel).setDefaultEdgeLabel(edgeLabel);

            expect(g.setPath([])).toBe(g);
            expect(g.nodes()).toEqual([]);
            expect(g.edges()).toEqual([]);
            expect(nodeLabel).not.toHaveBeenCalled();
            expect(edgeLabel).not.toHaveBeenCalled();
        });

        it("leaves an existing graph unchanged for an empty path with a label", () => {
            g.setEdge("a", "b", "original");

            expect(g.setPath([], "replacement")).toBe(g);
            expect(g.nodes()).toEqual(["a", "b"]);
            expect(g.edges()).toEqual([{v: "a", w: "b"}]);
            expect(g.edge("a", "b")).toBe("original");
        });

        it("adds no nodes or edges for a singleton path", () => {
            expect(g.setPath(["a"])).toBe(g);
            expect(g.nodeCount()).toBe(0);
            expect(g.edgeCount()).toBe(0);
        });

        it("clears existing edge labels when undefined is explicitly passed", () => {
            g.setPath(["a", "b", "c"], "old");
            expect(g.setPath(["a", "b", "c"], undefined)).toBe(g);
            expect(g.edge("a", "b")).toBeUndefined();
            expect(g.edge("b", "c")).toBeUndefined();
        });

        it("does not call an edge default factory when undefined is explicitly passed", () => {
            const factory = jest.fn(() => "default");
            g.setDefaultEdgeLabel(factory);
            g.setPath(["a", "b", "c"], undefined);
            expect(g.edgeCount()).toBe(2);
            expect(g.edge("a", "b")).toBeUndefined();
            expect(g.edge("b", "c")).toBeUndefined();
            expect(factory).not.toHaveBeenCalled();
        });

        it("preserves existing labels and uses defaults when the label is omitted", () => {
            g.setDefaultEdgeLabel("default").setEdge("a", "b", "old");
            g.setPath(["a", "b", "c"]);
            expect(g.edge("a", "b")).toBe("old");
            expect(g.edge("b", "c")).toBe("default");
        });
    });

    describe("setEdge", () => {
        it("creates the edge if it isn't part of the graph", () => {
            g.setNode("a");
            g.setNode("b");
            g.setEdge("a", "b");
            expect(g.edge("a", "b")).toBeUndefined();
            expect(g.hasEdge("a", "b")).toBe(true);
            expect(g.hasEdge({v: "a", w: "b"})).toBe(true);
            expect(g.edgeCount()).toBe(1);
        });

        it("creates the nodes for the edge if they are not part of the graph", () => {
            g.setEdge("a", "b");
            expect(g.hasNode("a")).toBe(true);
            expect(g.hasNode("b")).toBe(true);
            expect(g.nodeCount()).toBe(2);
        });

        it("creates a multi-edge if if it isn't part of the graph", () => {
            const g = new Graph({multigraph: true});
            g.setEdge("a", "b", undefined, "name");
            expect(g.hasEdge("a", "b")).toBe(false);
            expect(g.hasEdge("a", "b", "name")).toBe(true);
        });

        it("throws if a multi-edge is used with a non-multigraph", () => {
            expect(() => {
                g.setEdge("a", "b", undefined, "name");
            }).toThrow();
        });

        it("changes the value for an edge if it is already in the graph", () => {
            g.setEdge("a", "b", "foo");
            g.setEdge("a", "b", "bar");
            expect(g.edge("a", "b")).toBe("bar");
        });

        it("deletes the value for the edge if the value arg is undefined", () => {
            g.setEdge("a", "b", "foo");
            g.setEdge("a", "b", undefined);
            expect(g.edge("a", "b")).toBeUndefined();
            expect(g.hasEdge("a", "b")).toBe(true);
        });

        it("changes the value for a multi-edge if it is already in the graph", () => {
            const g = new Graph({multigraph: true});
            g.setEdge("a", "b", "value", "name");
            g.setEdge("a", "b", undefined, "name");
            expect(g.edge("a", "b", "name")).toBeUndefined();
            expect(g.hasEdge("a", "b", "name")).toBe(true);
        });

        it("can take an edge object as the first parameter", () => {
            g.setEdge({v: "a", w: "b"}, "value");
            expect(g.edge("a", "b")).toBe("value");
        });

        it("can take an multi-edge object as the first parameter", () => {
            const g = new Graph({multigraph: true});
            g.setEdge({v: "a", w: "b", name: "name"}, "value");
            expect(g.edge("a", "b", "name")).toBe("value");
        });

        it("uses the stringified form of the id #1", () => {
            g.setEdge(String(1), String(2), "foo");
            expect(g.edges()).toEqual([{v: "1", w: "2"}]);
            expect(g.edge("1", "2")).toBe("foo");
            expect(g.edge(String(1), String(2))).toBe("foo");
            expect(g.edgeAsObj(String(1), String(2))).toEqual({label: "foo"});
        });

        it("uses the stringified form of the id #2", () => {
            g = new Graph({multigraph: true});
            g.setEdge(String(1), String(2), "foo", undefined);
            expect(g.edges()).toEqual([{v: "1", w: "2"}]);
            expect(g.edge("1", "2")).toBe("foo");
            expect(g.edge(String(1), String(2))).toBe("foo");
            expect(g.edgeAsObj(String(1), String(2))).toEqual({label: "foo"});
        });

        it("uses the stringified form of the id with a name", () => {
            g = new Graph({multigraph: true});
            g.setEdge(String(1), String(2), "foo", String(3));
            expect(g.edge("1", "2", "3")).toBe("foo");
            expect(g.edge(String(1), String(2), String(3))).toBe("foo");
            expect(g.edgeAsObj(String(1), String(2), String(3))).toEqual({label: "foo"});
            expect(g.edges()).toEqual([{v: "1", w: "2", name: "3"}]);
        });

        it("treats edges in opposite directions as distinct in a digraph", () => {
            g.setEdge("a", "b");
            expect(g.hasEdge("a", "b")).toBe(true);
            expect(g.hasEdge("b", "a")).toBe(false);
        });

        it("handles undirected graph edges", () => {
            const g = new Graph({directed: false});
            g.setEdge("a", "b", "foo");
            expect(g.edge("a", "b")).toBe("foo");
            expect(g.edge("b", "a")).toBe("foo");
        });

        it("handles undirected edges where id has different order than Stringified id", () => {
            const g = new Graph({directed: false});
            g.setEdge(String(9), String(10), "foo");
            expect(g.hasEdge("9", "10")).toBe(true);
            expect(g.hasEdge(String(9), String(10))).toBe(true);
            expect(g.hasEdge("10", "9")).toBe(true);
            expect(g.hasEdge(String(10), String(9))).toBe(true);
            expect(g.edge("9", "10")).toEqual("foo");
            expect(g.edge(String(9), String(10))).toEqual("foo");
        });

        it("is chainable", () => {
            expect(g.setEdge("a", "b")).toBe(g);
        });

        it("preserves empty-string edge names distinct from unnamed edges", () => {
            for (const directed of [true, false]) {
                const mg = new Graph({directed, multigraph: true});
                mg.setEdge("a", "b", 7).setEdge("a", "b", 2, "");

                const named = mg.edges().find((edge) => edge.name === "");
                expect(named).toEqual({v: "a", w: "b", name: ""});
                expect(mg.edge(named!)).toBe(2);
                expect(mg.edge("a", "b")).toBe(7);
                expect(mg.edgeCount()).toBe(2);
            }
        });
    });

    describe("setDefaultEdgeLabel", () => {
        it("sets a default label for new edges", () => {
            g.setDefaultEdgeLabel("foo");
            g.setEdge("a", "b");
            expect(g.edge("a", "b")).toBe("foo");
        });

        it("does not change existing edges", () => {
            g.setEdge("a", "b");
            g.setDefaultEdgeLabel("foo");
            expect(g.edge("a", "b")).toBeUndefined();
        });

        it("is not used if an explicit value is set", () => {
            g.setDefaultEdgeLabel("foo");
            g.setEdge("a", "b", "bar");
            expect(g.edge("a", "b")).toBe("bar");
        });

        it("can take a function", () => {
            g.setDefaultEdgeLabel(() => "foo");
            g.setEdge("a", "b");
            expect(g.edge("a", "b")).toBe("foo");
        });

        it("can take a function that takes the edge's endpoints and name", () => {
            const g = new Graph({multigraph: true});
            g.setDefaultEdgeLabel((v: string, w: string, name?: string) => {
                return v + "-" + w + "-" + name + "-foo";
            });
            g.setEdge({v: "a", w: "b", name: "name"});
            expect(g.edge("a", "b", "name")).toBe("a-b-name-foo");
        });

        it("does not set a default value for a multi-edge that already exists", () => {
            const g = new Graph({multigraph: true});
            g.setEdge("a", "b", "old", "name");
            g.setDefaultEdgeLabel(() => "should not set this");
            g.setEdge({v: "a", w: "b", name: "name"});
            expect(g.edge("a", "b", "name")).toBe("old");
        });

        it("is chainable", () => {
            expect(g.setDefaultEdgeLabel("foo")).toBe(g);
        });
    });

    describe("edge", () => {
        it("returns undefined if the edge isn't part of the graph", () => {
            expect(g.edge("a", "b")).toBeUndefined();
            expect(g.edge({v: "a", w: "b"})).toBeUndefined();
            expect(g.edge("a", "b", "foo")).toBeUndefined();
        });

        it("returns the value of the edge if it is part of the graph", () => {
            g.setEdge("a", "b", {foo: "bar"});
            expect(g.edge("a", "b")).toEqual({foo: "bar"});
            expect(g.edgeAsObj("a", "b")).toEqual({foo: "bar"});
            expect(g.edge({v: "a", w: "b"})).toEqual({foo: "bar"});
            expect(g.edgeAsObj({v: "a", w: "b"})).toEqual({foo: "bar"});
            expect(g.edge("b", "a")).toBeUndefined();
            expect(g.edgeAsObj("b", "a")).toEqual({label: undefined});
        });

        it("returns the value of a multi-edge if it is part of the graph", () => {
            const g = new Graph({multigraph: true});
            g.setEdge("a", "b", {bar: "baz"}, "foo");
            expect(g.edge("a", "b", "foo")).toEqual({bar: "baz"});
            expect(g.edgeAsObj("a", "b", "foo")).toEqual({bar: "baz"});
            expect(g.edge("a", "b")).toBeUndefined();
            expect(g.edgeAsObj("a", "b")).toEqual({label: undefined});
        });

        it("returns an edge in either direction in an undirected graph", () => {
            const g = new Graph({directed: false});
            g.setEdge("a", "b", {foo: "bar"});
            expect(g.edge("a", "b")).toEqual({foo: "bar"});
            expect(g.edgeAsObj("a", "b")).toEqual({foo: "bar"});
            expect(g.edge("b", "a")).toEqual({foo: "bar"});
            expect(g.edgeAsObj("b", "a")).toEqual({foo: "bar"});
        });
    });

    describe("removeEdge", () => {
        it("has no effect if the edge is not in the graph", () => {
            g.removeEdge("a", "b");
            expect(g.hasEdge("a", "b")).toBe(false);
            expect(g.edgeCount()).toBe(0);
        });

        it("can remove an edge by edgeObj", () => {
            const g = new Graph({multigraph: true});
            g.setEdge({v: "a", w: "b", name: "foo"});
            g.removeEdge({v: "a", w: "b", name: "foo"});
            expect(g.hasEdge("a", "b", "foo")).toBe(false);
            expect(g.edgeCount()).toBe(0);
        });

        it("can remove an edge by separate ids", () => {
            const g = new Graph({multigraph: true});
            g.setEdge({v: "a", w: "b", name: "foo"});
            g.removeEdge("a", "b", "foo");
            expect(g.hasEdge("a", "b", "foo")).toBe(false);
            expect(g.edgeCount()).toBe(0);
        });

        it("correctly removes neighbors", () => {
            g.setEdge("a", "b");
            g.removeEdge("a", "b");
            expect(g.successors("a")).toEqual([]);
            expect(g.neighbors("a")).toEqual([]);
            expect(g.predecessors("b")).toEqual([]);
            expect(g.neighbors("b")).toEqual([]);
        });

        it("correctly decrements neighbor counts", () => {
            const g = new Graph({multigraph: true});
            g.setEdge("a", "b");
            g.setEdge({v: "a", w: "b", name: "foo"});
            g.removeEdge("a", "b");
            expect(g.hasEdge("a", "b", "foo"));
            expect(g.successors("a")).toEqual(["b"]);
            expect(g.neighbors("a")).toEqual(["b"]);
            expect(g.predecessors("b")).toEqual(["a"]);
            expect(g.neighbors("b")).toEqual(["a"]);
        });

        it("works with undirected graphs", () => {
            const g = new Graph({directed: false});
            g.setEdge("h", "g");
            g.removeEdge("g", "h");
            expect(g.neighbors("g")).toEqual([]);
            expect(g.neighbors("h")).toEqual([]);
        });

        it("removes an empty-string named edge by descriptor without removing its unnamed sibling", () => {
            for (const directed of [true, false]) {
                const mg = new Graph({directed, multigraph: true});
                mg.setEdge("a", "b", 7).setEdge("a", "b", 2, "");
                const named = mg.edges().find((edge) => edge.name === "");

                expect(named).toBeDefined();
                mg.removeEdge(named!);
                expect(mg.hasEdge("a", "b", "")).toBe(false);
                expect(mg.edge("a", "b")).toBe(7);
                expect(mg.edgeCount()).toBe(1);
            }
        });

        it("is chainable", () => {
            g.setEdge("a", "b");
            expect(g.removeEdge("a", "b")).toBe(g);
        });
    });

    describe("inEdges", () => {
        it("returns undefined for a node that is not in the graph", () => {
            expect(g.inEdges("a")).toBeUndefined();
        });

        it("returns the edges that point at the specified node", () => {
            g.setEdge("a", "b");
            g.setEdge("b", "c");
            expect(g.inEdges("a")).toEqual([]);
            expect(g.inEdges("b")).toEqual([{v: "a", w: "b"}]);
            expect(g.inEdges("c")).toEqual([{v: "b", w: "c"}]);
        });

        it("works for multigraphs", () => {
            const g = new Graph({multigraph: true});
            g.setEdge("a", "b");
            g.setEdge("a", "b", undefined, "bar");
            g.setEdge("a", "b", undefined, "foo");
            expect(g.inEdges("a")).toEqual([]);
            expect(g.inEdges("b")?.sort(sortEdges)).toEqual([
                {v: "a", w: "b", name: "bar"},
                {v: "a", w: "b", name: "foo"},
                {v: "a", w: "b"}
            ]);
        });

        it("can return only edges from a specified node", () => {
            const g = new Graph({multigraph: true});
            g.setEdge("a", "b");
            g.setEdge("a", "b", undefined, "foo");
            g.setEdge("a", "c");
            g.setEdge("b", "c");
            g.setEdge("z", "a");
            g.setEdge("z", "b");
            expect(g.inEdges("a", "b")).toEqual([]);
            expect(g.inEdges("b", "a")?.sort(sortEdges)).toEqual([
                {v: "a", w: "b", name: "foo"},
                {v: "a", w: "b"}
            ]);
        });

        it("can filter by an empty-string node id", () => {
            for (const directed of [true, false]) {
                const graph = new Graph({directed});
                graph.setEdge("", "a", "target").setEdge("b", "a", "other");
                expect(graph.inEdges("a", "")?.map((edge) => graph.edge(edge))).toEqual(["target"]);
                expect(graph.inEdges("a")).toHaveLength(2);
            }
        });
    });

    describe("outEdges", () => {
        it("returns undefined for a node that is not in the graph", () => {
            expect(g.outEdges("a")).toBeUndefined();
        });

        it("returns all edges that this node points at", () => {
            g.setEdge("a", "b");
            g.setEdge("b", "c");
            expect(g.outEdges("a")).toEqual([{v: "a", w: "b"}]);
            expect(g.outEdges("b")).toEqual([{v: "b", w: "c"}]);
            expect(g.outEdges("c")).toEqual([]);
        });

        it("works for multigraphs", () => {
            const g = new Graph({multigraph: true});
            g.setEdge("a", "b");
            g.setEdge("a", "b", undefined, "bar");
            g.setEdge("a", "b", undefined, "foo");
            expect(g.outEdges("a")?.sort(sortEdges)).toEqual([
                {v: "a", w: "b", name: "bar"},
                {v: "a", w: "b", name: "foo"},
                {v: "a", w: "b"}
            ]);
            expect(g.outEdges("b")).toEqual([]);
        });

        it("can return only edges to a specified node", () => {
            const g = new Graph({multigraph: true});
            g.setEdge("a", "b");
            g.setEdge("a", "b", undefined, "foo");
            g.setEdge("a", "c");
            g.setEdge("b", "c");
            g.setEdge("z", "a");
            g.setEdge("z", "b");
            expect(g.outEdges("a", "b")?.sort(sortEdges)).toEqual([
                {v: "a", w: "b", name: "foo"},
                {v: "a", w: "b"}
            ]);
            expect(g.outEdges("b", "a")).toEqual([]);
        });

        it("can filter by an empty-string node id and treats null as unfiltered", () => {
            for (const directed of [true, false]) {
                const graph = new Graph({directed});
                graph.setEdge("a", "", "target").setEdge("a", "b", "other");
                expect(graph.outEdges("a", "")?.map((edge) => graph.edge(edge))).toEqual(["target"]);
                expect(graph.outEdges("a")).toHaveLength(2);
                expect(graph.outEdges("a", null as unknown as string)).toHaveLength(2);
            }
        });
    });

    describe("nodeEdges", () => {
        it("returns undefined for a node that is not in the graph", () => {
            expect(g.nodeEdges("a")).toBeUndefined();
        });

        it("returns all edges that this node points at", () => {
            g.setEdge("a", "b");
            g.setEdge("b", "c");
            expect(g.nodeEdges("a")).toEqual([{v: "a", w: "b"}]);
            expect(g.nodeEdges("b")?.sort(sortEdges)).toEqual([{v: "a", w: "b"}, {v: "b", w: "c"}]);
            expect(g.nodeEdges("c")).toEqual([{v: "b", w: "c"}]);
        });

        it("works for multigraphs", () => {
            const g = new Graph({multigraph: true});
            g.setEdge("a", "b");
            g.setEdge({v: "a", w: "b", name: "bar"});
            g.setEdge({v: "a", w: "b", name: "foo"});
            expect(g.nodeEdges("a")?.sort(sortEdges)).toEqual([
                {v: "a", w: "b", name: "bar"},
                {v: "a", w: "b", name: "foo"},
                {v: "a", w: "b"}
            ]);
            expect(g.nodeEdges("b")?.sort(sortEdges)).toEqual([
                {v: "a", w: "b", name: "bar"},
                {v: "a", w: "b", name: "foo"},
                {v: "a", w: "b"}
            ]);
        });

        it("can return only edges between specific nodes", () => {
            const g = new Graph({multigraph: true});
            g.setEdge("a", "b");
            g.setEdge({v: "a", w: "b", name: "foo"});
            g.setEdge("a", "c");
            g.setEdge("b", "c");
            g.setEdge("z", "a");
            g.setEdge("z", "b");
            expect(g.nodeEdges("a", "b")?.sort(sortEdges)).toEqual([
                {v: "a", w: "b", name: "foo"},
                {v: "a", w: "b"}
            ]);
            expect(g.nodeEdges("b", "a")?.sort(sortEdges)).toEqual([
                {v: "a", w: "b", name: "foo"},
                {v: "a", w: "b"}
            ]);
        });

        it("can filter by an empty-string node id", () => {
            for (const directed of [true, false]) {
                const graph = new Graph({directed});
                graph.setEdge("a", "", "target").setEdge("b", "a", "other");
                expect(graph.nodeEdges("a", "")?.map((edge) => graph.edge(edge))).toEqual(["target"]);
                expect(graph.nodeEdges("a")).toHaveLength(2);
                expect(graph.nodeEdges("b", "")).toEqual([]);
            }
        });
    });

    describe("prototype property node ids", () => {
        const protoIds = ["toString", "constructor", "hasOwnProperty", "__proto__"];

        it("treats prototype property names as absent on an empty graph", () => {
            const cg = new Graph({compound: true});
            for (const id of protoIds) {
                expect(g.hasNode(id)).toBe(false);
                expect(g.node(id)).toBeUndefined();
                expect(g.predecessors(id)).toBeUndefined();
                expect(g.successors(id)).toBeUndefined();
                expect(g.neighbors(id)).toBeUndefined();
                expect(g.inEdges(id)).toBeUndefined();
                expect(g.outEdges(id)).toBeUndefined();
                expect(g.nodeEdges(id)).toBeUndefined();
                expect(cg.parent(id)).toBeUndefined();
            }
        });

        it("does not pollute Object.prototype when adding edges between prototype property names", () => {
            const originalCall = Object.prototype.toString.call;
            let currentCall: unknown;
            try {
                g.setNode("toString");
                g.setNode("call");
                g.setEdge("toString", "call");
                currentCall = Object.prototype.toString.call;
            } finally {
                Object.prototype.toString.call = originalCall;
            }

            expect(currentCall).toBe(originalCall);
            expect(Object.prototype.toString.call([])).toBe("[object Array]");
            expect(g.hasEdge("toString", "call")).toBe(true);
            expect(g.successors("toString")).toEqual(["call"]);
            expect(g.predecessors("call")).toEqual(["toString"]);
        });

        it("tracks multigraph edge counts and removal for prototype property node ids", () => {
            const mg = new Graph({multigraph: true});
            mg.setEdge("toString", "constructor", "first", "e1");
            mg.setEdge("toString", "constructor", "second", "e2");
            mg.removeEdge("toString", "constructor", "e1");

            expect(mg.successors("toString")).toEqual(["constructor"]);
            expect(mg.predecessors("constructor")).toEqual(["toString"]);
            expect(mg.edgeCount()).toBe(1);

            mg.removeEdge("toString", "constructor", "e2");
            expect(mg.successors("toString")).toEqual([]);
            expect(mg.predecessors("constructor")).toEqual([]);
            expect(mg.edgeCount()).toBe(0);
        });

        it("supports __proto__ as a node id with object labels and edges", () => {
            g.setNode("__proto__", {label: "proto"});
            g.setEdge("__proto__", "a");
            g.setEdge("b", "__proto__");

            expect(g.hasNode("__proto__")).toBe(true);
            expect(g.node("__proto__")).toEqual({label: "proto"});
            expect(g.nodes().sort()).toEqual(["__proto__", "a", "b"]);
            expect(g.nodeCount()).toBe(3);
            expect(g.successors("__proto__")).toEqual(["a"]);
            expect(g.predecessors("__proto__")).toEqual(["b"]);
            expect(g.predecessors("a")).toEqual(["__proto__"]);
            expect(g.successors("b")).toEqual(["__proto__"]);

            g.removeNode("__proto__");
            expect(g.hasNode("__proto__")).toBe(false);
            expect(g.nodeCount()).toBe(2);
            expect(g.edgeCount()).toBe(0);
            expect(g.predecessors("a")).toEqual([]);
            expect(g.successors("b")).toEqual([]);
        });

        it("supports prototype property node ids in compound graphs and filterNodes", () => {
            const cg = new Graph({compound: true});
            cg.setParent("toString", "__proto__");
            cg.setParent("constructor", "toString");
            cg.setEdge("toString", "constructor");

            expect(cg.parent("toString")).toBe("__proto__");
            expect(cg.parent("constructor")).toBe("toString");
            expect(cg.children("__proto__")).toEqual(["toString"]);

            const filtered = cg.filterNodes((v) => v !== "toString");
            expect(filtered.nodes().sort()).toEqual(["__proto__", "constructor"]);
            expect(filtered.parent("constructor")).toBe("__proto__");
            expect(filtered.edgeCount()).toBe(0);
        });
    });
});

function sortEdges(a: Edge, b: Edge): number {
    // Sort by name first (named edges come before unnamed)
    if (a.name && !b.name) {
        return -1;
    }
    if (!a.name && b.name) {
        return 1;
    }
    if (a.name && b.name) {
        const nameOrder = a.name.localeCompare(b.name);
        if (nameOrder !== 0) {
            return nameOrder;
        }
    }

    // Then sort by v
    const order = a.v.localeCompare(b.v);
    if (order !== 0) {
        return order;
    }

    // Finally sort by w
    return a.w.localeCompare(b.w);
}
