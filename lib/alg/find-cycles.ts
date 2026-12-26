import {Graph} from '../graph.js';
import {tarjan, tarjanUndirected} from './tarjan.js';

export type CycleNodeIds = string[];

/**
 * Groups nodes that belong to cycles. In directed graphs, each group is a strongly
 * connected component containing a cycle. In undirected graphs, the groups are the
 * connected components that contain a cycle after all bridges are removed.
 * In either case, a single node forms a group only if it has a self-loop.
 *
 * Cycles that share a node appear in the same group. Consecutive node IDs in a
 * group need not be adjacent in the graph.
 *
 * Use alg.isAcyclic if you only need to know if a cycle exists.
 * Complexity: O(|V| + |E|).
 *
 * @param graph - graph where to search cycles.
 * @returns an array of groups, each containing the node IDs in one component.
 */
export function findCycles(graph: Graph): CycleNodeIds[] {
    let components: string[][];
    if (graph.isDirected()) {
        components = tarjan(graph);
    } else {
        components = tarjanUndirected(graph);
    }

    return components.filter(function (cmpt) {
        const firstNode = cmpt[0];
        if (!firstNode) return false;
        return cmpt.length > 1
            || (cmpt.length === 1 && (graph.outEdges(firstNode, firstNode) ?? []).length > 0);
    });
}
