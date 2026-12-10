import {extractPath} from '../../lib/alg/extract-path';

describe("alg.extractPath", () => {
    it("returns weight: 0 and path: [source], from source to source", () => {
        const shortestPaths = {
            "a": {distance: 0, predecessor: ''},
            "b": {distance: 73, predecessor: "a"}
        };
        expect(extractPath(shortestPaths, "a", "a")).toEqual(
            {
                weight: 0,
                path: ["a"]
            });
    });

    it("returns weight and path from source to destination", () => {
        const shortestPaths = {
            "a": {distance: 0, predecessor: ''},
            "b": {distance: 25, predecessor: "a"},
            "c": {distance: 55, predecessor: "b"},
            "d": {distance: 44, predecessor: "b"},
            "e": {distance: 73, predecessor: "c"},
            "f": {distance: 65, predecessor: "d"},
            "g": {distance: 67, predecessor: "b"},
        };
        expect(extractPath(shortestPaths, "a", "e")).toEqual(
            {
                weight: 73,
                path: ["a", "b", "c", "e"]
            });
    });

    it("throws an error when provided with an invalid source vertex", () => {
        const shortestPaths = {
            "a": {distance: 0, predecessor: ''},
            "b": {distance: 17, predecessor: "c"},
            "c": {distance: 42, predecessor: "a"}
        };
        expect(() => {
            extractPath(shortestPaths, "b", "c");
        }).toThrow();
    });

    it("throws an error when given an invalid destination vertex", () => {
        const shortestPaths = {
            "a": {distance: 0, predecessor: ''},
            "b": {distance: 99, predecessor: "a"},
            "c": {distance: 100, predecessor: ''}
        };
        expect(() => {
            extractPath(shortestPaths, "a", "c");
        }).toThrow();
    });

    it("throws an error when source or destination is an inherited prototype property", () => {
        const shortestPaths = {
            "a": {distance: 0, predecessor: ''},
            "b": {distance: 1, predecessor: "a"}
        };
        expect(() => {
            extractPath(shortestPaths, "toString", "b");
        }).toThrow();
        expect(() => {
            extractPath(shortestPaths, "a", "toString");
        }).toThrow();
        expect(() => {
            extractPath(shortestPaths, "a", "constructor");
        }).toThrow();
    });
});
