import {Graph} from '../graph.js';

export class CycleException extends Error {
    constructor(message?: string) {
        super(message);
        this.name = "CycleException";
    }
}

/**
 * Given a graph this function applies topological sorting to it.
 * If the graph has a cycle it is impossible to generate such a list and CycleException is thrown.
 * Complexity: O(|V| + |E|).
 *
 * @param graph - graph to apply topological sorting to.
 * @returns an array of nodes such that for each edge u -> v, u appears before v in the array.
 */
export function topsort(graph: Graph): string[] {
    const visited = new Set<string>();
    const stack = new Set<string>();
    const results: string[] = [];

    function visit(node: string): void {
        if (stack.has(node)) {
            throw new CycleException();
        }

        if (!visited.has(node)) {
            stack.add(node);
            visited.add(node);
            graph.predecessors(node)?.forEach(visit);
            stack.delete(node);
            results.push(node);
        }
    }

    graph.sinks().forEach(visit);

    if (visited.size !== graph.nodeCount()) {
        throw new CycleException();
    }

    return results;
}
