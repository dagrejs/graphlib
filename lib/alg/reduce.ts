import {Graph} from '../graph.js';

/*
 * A helper that preforms a pre- or post-order traversal on the input graph
 * and processes the nodes in the order they are visited. If the graph is
 * undirected then this algorithm will navigate using neighbors. If the graph
 * is directed then this algorithm will navigate using successors.
 *
 * Order must be one of "pre" or "post".
 */
export function reduce<T>(
    g: Graph,
    vs: string | string[],
    order: "pre" | "post",
    fn: (acc: T, v: string) => T,
    acc: T
): T {
    if (!Array.isArray(vs)) {
        vs = [vs];
    }

    const navigation = ((v: string) => (g.isDirected() ? g.successors(v) : g.neighbors(v)) ?? []);

    const visited = new Set<string>();
    vs.forEach(function (v) {
        if (!g.hasNode(v)) {
            throw new Error("Graph does not have node: " + v);
        }

        acc = doReduce(g, v, order === "post", visited, navigation, fn, acc);
    });
    return acc;
}

function doReduce<T>(
    g: Graph,
    v: string,
    postorder: boolean,
    visited: Set<string>,
    navigation: (v: string) => string[],
    fn: (acc: T, v: string) => T,
    acc: T
): T {
    if (!visited.has(v)) {
        visited.add(v);

        if (!postorder) {
            acc = fn(acc, v);
        }
        navigation(v).forEach(function (w) {
            acc = doReduce(g, w, postorder, visited, navigation, fn, acc);
        });
        if (postorder) {
            acc = fn(acc, v);
        }
    }
    return acc;
}
