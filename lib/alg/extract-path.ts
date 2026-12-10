import type {Path} from '../types.js';

interface ExtractedPath {
    weight: number;
    path: string[];
}

export function extractPath(
    shortestPaths: Record<string, Path>,
    source: string,
    destination: string
): ExtractedPath {
    const sourcePath = getOwnPath(shortestPaths, source);
    if (sourcePath?.predecessor !== '' || sourcePath.distance !== 0) {
        throw new Error("Invalid source vertex");
    }

    const destPath = getOwnPath(shortestPaths, destination);
    if (!destPath || !Number.isFinite(destPath.distance)) {
        throw new Error("Invalid destination vertex");
    }

    return {
        weight: destPath.distance,
        path: runExtractPath(shortestPaths, source, destination)
    };
}

function getOwnPath(shortestPaths: Record<string, Path>, key: string): Path | undefined {
    return Object.prototype.hasOwnProperty.call(shortestPaths, key) ? shortestPaths[key] : undefined;
}

function runExtractPath(
    shortestPaths: Record<string, Path>,
    source: string,
    destination: string
): string[] {
    const path: string[] = [];
    const visited = new Set<string>();
    let currentNode = destination;

    while (currentNode !== source) {
        const entry = getOwnPath(shortestPaths, currentNode);
        if (!entry || visited.has(currentNode)) {
            throw new Error("Invalid destination vertex");
        }
        visited.add(currentNode);
        path.push(currentNode);
        currentNode = entry.predecessor;
    }
    path.push(source);
    return path.reverse();
}
