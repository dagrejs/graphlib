import {Graph} from '../graph.js';
import type {Edge} from '../types.js';

interface VisitedEntry {
    onStack: boolean;
    lowlink: number;
    index: number;
}

interface Neighbor {
    w: string;
    edge?: Edge;
}

interface Frame {
    v: string;
    entry: VisitedEntry;
    neighbors: Neighbor[];
    next: number;
}

type NeighborFunction = (v: string, parentEdge?: Edge) => Neighbor[];

/**
 * This function is an implementation of Tarjan's algorithm which finds all strongly connected
 * components in the directed graph g. Each strongly connected component is composed of nodes that
 * can reach all other nodes in the component via directed edges. A strongly connected component
 * can consist of a single node if that node cannot both reach and be reached by any other
 * specific node in the graph. Components of more than one node are guaranteed to have at least
 * one cycle.
 * Complexity: O(|V| + |E|).
 *
 * @param graph - graph to find all strongly connected components of.
 * @returns an array of components. Each component is itself an array that contains
 * the ids of all nodes in the component.
 */
export function tarjan(graph: Graph): string[][] {
    return tarjanCore(graph, v => (graph.successors(v) ?? []).map(w => ({w})));
}

export function tarjanUndirected(graph: Graph): string[][] {
    return tarjanCore(graph, (v, parentEdge) => (graph.nodeEdges(v) ?? [])
        .filter(edge => edge !== parentEdge)
        .map(edge => ({w: edge.v === v ? edge.w : edge.v, edge})));
}

function tarjanCore(graph: Graph, neighborFn: NeighborFunction): string[][] {
    let index = 0;
    const stack: string[] = [];
    const visited = new Map<string, VisitedEntry>(); // node id -> { onStack, lowlink, index }
    const results: string[][] = [];
    const frames: Frame[] = [];

    function enter(v: string, parentEdge?: Edge): void {
        const entry: VisitedEntry = {
            onStack: true,
            lowlink: index,
            index: index++
        };
        visited.set(v, entry);
        stack.push(v);
        frames.push({v, entry, neighbors: neighborFn(v, parentEdge), next: 0});
    }

    function leave({v, entry}: Frame): void {
        const parent = frames[frames.length - 1];
        if (parent) {
            parent.entry.lowlink = Math.min(parent.entry.lowlink, entry.lowlink);
        }

        if (entry.lowlink === entry.index) {
            const cmpt: string[] = [];
            let w: string;
            do {
                w = stack.pop()!;
                const wEntry = visited.get(w);
                if (wEntry) {
                    wEntry.onStack = false;
                }
                cmpt.push(w);
            } while (v !== w);
            results.push(cmpt);
        }
    }

    function dfs(root: string): void {
        enter(root);
        while (frames.length > 0) {
            const frame = frames[frames.length - 1]!;
            if (frame.next < frame.neighbors.length) {
                const {w, edge} = frame.neighbors[frame.next++]!;
                const wEntry = visited.get(w);
                if (!wEntry) {
                    enter(w, edge);
                } else if (wEntry.onStack) {
                    frame.entry.lowlink = Math.min(frame.entry.lowlink, wEntry.index);
                }
            } else {
                frames.pop();
                leave(frame);
            }
        }
    }

    graph.nodes().forEach(function (v) {
        if (!visited.has(v)) {
            dfs(v);
        }
    });

    return results;
}
