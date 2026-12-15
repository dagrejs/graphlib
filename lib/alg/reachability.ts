import {Graph} from '../graph.js';
import {reduce} from './reduce.js';

function reachable(graph: Graph, source: string, direction: "predecessors" | "successors"): string[] {
    return reduce(graph, source, "pre", (result, node) => {
        if (node !== source) {
            result.push(node);
        }
        return result;
    }, [] as string[], direction);
}

/**
 * Returns the other nodes that can reach source along directed edges.
 * On an undirected graph, returns the rest of the connected component.
 * Follows edges, not the parent hierarchy of compound graphs.
 */
export function ancestors(graph: Graph, source: string): string[] {
    return reachable(graph, source, "predecessors");
}

/**
 * Returns the other nodes reachable from source along directed edges.
 * On an undirected graph, returns the rest of the connected component.
 * Follows edges, not the child hierarchy of compound graphs.
 */
export function descendants(graph: Graph, source: string): string[] {
    return reachable(graph, source, "successors");
}
