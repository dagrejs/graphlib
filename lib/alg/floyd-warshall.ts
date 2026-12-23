import {Graph} from '../graph.js';
import type {EdgeFunction, Path, WeightFunction} from '../types.js';

const DEFAULT_WEIGHT_FUNC: WeightFunction = () => 1;

/**
 * This function is an implementation of the Floyd-Warshall algorithm, which finds the
 * shortest path from each node to every other reachable node in the graph. It is similar
 * to alg.dijkstraAll, but it handles negative edge weights and is more efficient for some types
 * of graphs. This function returns a map of source -> { target -> { distance, predecessor }.
 * The distance property holds the sum of the weights from source to target along the shortest
 * path of Number.POSITIVE_INFINITY if there is no path from source. The predecessor property
 * can be used to walk the individual elements of the path from source to target in reverse
 * order.
 * Complexity: O(|V|^3).
 *
 * @param graph - graph where to search paths.
 * @param weightFn - function which takes edge e and returns the weight of it. If no weightFn
 * is supplied then each edge is assumed to have a weight of 1. This function throws an
 * Error if any of the traversed edges have a negative edge weight.
 * @param edgeFn - function which takes a node v and returns the ids of all edges incident to it
 * for the purposes of shortest path traversal. By default this function uses the graph.outEdges.
 * @returns shortest paths map.
 */
export function floydWarshall(
    graph: Graph,
    weightFn?: WeightFunction,
    edgeFn?: EdgeFunction
): Record<string, Record<string, Path>> {
    return runFloydWarshall(graph,
        weightFn || DEFAULT_WEIGHT_FUNC,
        edgeFn || function (v) {
            return graph.outEdges(v) ?? [];
        });
}

function runFloydWarshall(
    graph: Graph,
    weightFn: WeightFunction,
    edgeFn: EdgeFunction
): Record<string, Record<string, Path>> {
    const results: Record<string, Record<string, Path>> = Object.create(null);
    const nodes = graph.nodes();

    nodes.forEach(function (v) {
        const rowV: Record<string, Path> = Object.create(null);
        results[v] = rowV;
        rowV[v] = {distance: 0, predecessor: ''};
        nodes.forEach(function (w) {
            if (v !== w) {
                rowV[w] = {distance: Number.POSITIVE_INFINITY, predecessor: ''};
            }
        });
        edgeFn(v).forEach(function (edge) {
            const w = edge.v === v ? edge.w : edge.v;
            const d = weightFn(edge);
            const vw = rowV[w];
            if (!vw || d < vw.distance) {
                rowV[w] = {distance: d, predecessor: v};
            }
        });
    });

    nodes.forEach(function (k) {
        const rowK = results[k];
        if (!rowK) return;
        nodes.forEach(function (i) {
            const rowI = results[i];
            if (!rowI) return;
            const ik = rowI[k];
            // No path through k can improve this row until i can reach k.
            if (!ik || ik.distance === Number.POSITIVE_INFINITY) return;
            nodes.forEach(function (j) {
                const kj = rowK[j];
                const ij = rowI[j];
                if (kj && ij) {
                    const altDistance = ik.distance + kj.distance;
                    if (altDistance < ij.distance) {
                        ij.distance = altDistance;
                        ij.predecessor = kj.predecessor;
                    }
                }
            });
        });
    });

    return results;
}
