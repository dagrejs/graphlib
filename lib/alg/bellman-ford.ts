import {Graph} from '../graph.js';
import type {EdgeFunction, Path, WeightFunction} from '../types.js';

const DEFAULT_WEIGHT_FUNC: WeightFunction = () => 1;

export function bellmanFord(
    g: Graph,
    source: string,
    weightFn?: WeightFunction,
    edgeFn?: EdgeFunction
): Record<string, Path> {
    return runBellmanFord(
        g,
        String(source),
        weightFn || DEFAULT_WEIGHT_FUNC,
        edgeFn || function (v) {
            return g.outEdges(v) ?? [];
        }
    );
}

function runBellmanFord(
    g: Graph,
    source: string,
    weightFn: WeightFunction,
    edgeFn: EdgeFunction
): Record<string, Path> {
    const results: Record<string, Path> = Object.create(null);
    const nodes = g.nodes();
    const lastDistance: number[] = [];

    for (const v of nodes) {
        const distance = v === source ? 0 : Number.POSITIVE_INFINITY;
        results[v] = {distance, predecessor: ''};
        lastDistance.push(Number.POSITIVE_INFINITY);
    }

    // Keep node order for equal-cost paths. With fixed edges and weights,
    // outgoing edges only need another look when the distance decreases.
    for (let pass = 0; pass < nodes.length; pass++) {
        let changed = false;
        for (let i = 0; i < nodes.length; i++) {
            const v = nodes[i]!;
            const from = results[v]!;
            if (from.distance === lastDistance[i]) continue;
            lastDistance[i] = from.distance;

            edgeFn(v).forEach(edge => {
                // Keep the original edge for weight lookup, even when traversed in reverse.
                const w = edge.v === v ? edge.w : edge.v;
                const to = results[w];
                if (!to) return;
                const distance = from.distance + weightFn(edge);
                if (distance < to.distance) {
                    // An improvement on pass |V| requires a reachable negative cycle.
                    if (pass === nodes.length - 1) {
                        throw new Error("The graph contains a negative weight cycle");
                    }
                    to.distance = distance;
                    to.predecessor = v;
                    changed = true;
                }
            });
        }
        if (!changed) break;
    }

    return results;
}
