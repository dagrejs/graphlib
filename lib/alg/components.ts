import {Graph} from '../graph.js';

/**
 * Finds all connected components in a graph and returns an array of these components.
 * Each component is itself an array that contains the ids of nodes in the component.
 * Complexity: O(|V|).
 *
 * @param graph - graph to find components in.
 * @returns array of nodes list representing components
 */
export function components(graph: Graph): string[][] {
    const visited = new Set<string>();
    const cmpts: string[][] = [];
    let cmpt: string[];

    function dfs(root: string): void {
        const stack = [root];
        while (stack.length > 0) {
            const v = stack.pop()!;
            if (visited.has(v)) continue;
            visited.add(v);
            cmpt.push(v);
            // The last node pushed is visited first, so push in reverse order.
            graph.predecessors(v)?.reverse().forEach(w => stack.push(w));
            graph.successors(v)?.reverse().forEach(w => stack.push(w));
        }
    }

    graph.nodes().forEach(function (v) {
        cmpt = [];
        dfs(v);
        if (cmpt.length) {
            cmpts.push(cmpt);
        }
    });

    return cmpts;
}
