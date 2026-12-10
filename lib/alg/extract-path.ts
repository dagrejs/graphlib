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
    if (getOwnPath(shortestPaths, source)?.predecessor !== '') {
        throw new Error("Invalid source vertex");
    }
    const destPath = getOwnPath(shortestPaths, destination);
    if (!destPath || (destPath.predecessor === '' && destination !== source)) {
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
    let currentNode: string | undefined = destination;

    while (currentNode !== undefined && currentNode !== source) {
        path.push(currentNode);
        currentNode = getOwnPath(shortestPaths, currentNode)?.predecessor;
    }
    if (currentNode === source) {
        path.push(source);
    }
    return path.reverse();
}
