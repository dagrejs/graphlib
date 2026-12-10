import {Graph} from '../graph.js';
import {PriorityQueue} from '../data/priority-queue.js';
import type {Edge, WeightFunction} from '../types.js';

/**
 * Prim's algorithm takes a connected undirected graph and generates a minimum spanning tree. This
 * function returns the minimum spanning tree as an undirected graph. This algorithm is derived
 * from the description in "Introduction to Algorithms", Third Edition, Cormen, et al., Pg 634.
 * Complexity: O(|E| * log |V|);
 *
 * @param graph - graph to generate a minimum spanning tree of.
 * @param weightFn - function which takes edge e and returns the weight of it. It throws an Error if
 * the graph is not connected.
 * @returns minimum spanning tree of graph.
 */
export function prim(graph: Graph, weightFn: WeightFunction): Graph {
    const result = new Graph({directed: false});
    const parents = new Map<string, string>();
    const pq = new PriorityQueue();
    let v: string;

    function updateNeighbors(edge: Edge): void {
        const w = edge.v === v ? edge.w : edge.v;
        const pri = pq.priority(w);
        if (pri !== undefined) {
            const edgeWeight = weightFn(edge);
            if (edgeWeight < pri) {
                parents.set(w, v);
                pq.decrease(w, edgeWeight);
            }
        }
    }

    if (graph.nodeCount() === 0) {
        return result;
    }

    graph.nodes().forEach(function (v) {
        pq.add(v, Number.POSITIVE_INFINITY);
        result.setNode(v);
    });

    // Start from an arbitrary node
    const firstNode = graph.nodes()[0];
    if (firstNode !== undefined) {
        pq.decrease(firstNode, 0);
    }

    let init = false;
    while (pq.size() > 0) {
        v = pq.removeMin();
        if (parents.has(v)) {
            result.setEdge(v, parents.get(v)!);
        } else if (init) {
            throw new Error("Input graph is not connected: " + graph);
        } else {
            init = true;
        }

        graph.nodeEdges(v)?.forEach(updateNeighbors);
    }

    return result;
}
