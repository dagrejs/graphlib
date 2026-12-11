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
    const frames: {node: string; predecessors: string[]; next: number}[] = [];

    function enter(node: string): void {
        if (stack.has(node)) {
            throw new CycleException();
        }

        if (!visited.has(node)) {
            stack.add(node);
            visited.add(node);
            frames.push({node, predecessors: graph.predecessors(node) ?? [], next: 0});
        }
    }

    function visit(sink: string): void {
        enter(sink);
        while (frames.length > 0) {
            const frame = frames[frames.length - 1]!;
            if (frame.next < frame.predecessors.length) {
                enter(frame.predecessors[frame.next++]!);
            } else {
                frames.pop();
                stack.delete(frame.node);
                results.push(frame.node);
            }
        }
    }

    graph.sinks().forEach(visit);

    if (visited.size !== graph.nodeCount()) {
        throw new CycleException();
    }

    return results;
}
