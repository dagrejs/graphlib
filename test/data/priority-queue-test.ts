import {PriorityQueue} from '../../lib/data/priority-queue';

describe("data.PriorityQueue", () => {
    let pq: PriorityQueue;

    beforeEach(() => {
        pq = new PriorityQueue();
    });

    describe("size", () => {
        it("returns 0 for an empty queue", () => {
            expect(pq.size()).toBe(0);
        });

        it("returns the number of elements in the queue", () => {
            pq.add("a", 1);
            expect(pq.size()).toBe(1);
            pq.add("b", 2);
            expect(pq.size()).toBe(2);
        });
    });

    describe("keys", () => {
        it("returns all of the keys in the queue", () => {
            pq.add("a", 1);
            pq.add("1", 2);
            pq.add("false", 3);
            pq.add("undefined", 4);
            pq.add("null", 5);
            expect(pq.keys().sort()).toEqual(["a", "1", "false", "undefined", "null"].sort());
        });
    });

    describe("has", () => {
        it("returns true if the key is in the queue", () => {
            pq.add("a", 1);
            expect(pq.has("a")).toBe(true);
        });

        it("returns false if the key is not in the queue", () => {
            expect(pq.has("a")).toBe(false);
        });
    });

    describe("priority", () => {
        it("returns the current priority for the key", () => {
            pq.add("a", 1);
            pq.add("b", 2);
            expect(pq.priority("a")).toBe(1);
            expect(pq.priority("b")).toBe(2);
        });

        it("returns undefined if the key is not in the queue", () => {
            expect(pq.priority("foo")).toBeUndefined();
        });
    });

    describe("min", () => {
        it("throws an error if there is no element in the queue", () => {
            expect(() => {
                pq.min();
            }).toThrow();
        });

        it("returns the smallest element", () => {
            pq.add("b", 2);
            pq.add("a", 1);
            expect(pq.min()).toBe("a");
        });

        it("does not remove the minimum element from the queue", () => {
            pq.add("b", 2);
            pq.add("a", 1);
            pq.min();
            expect(pq.size()).toBe(2);
        });
    });

    describe("add", () => {
        it("adds the key to the queue", () => {
            pq.add("a", 1);
            expect(pq.keys()).toEqual(["a"]);
        });

        it("returns true if the key was added", () => {
            expect(pq.add("a", 1)).toBe(true);
        });

        it("returns false if the key already exists in the queue", () => {
            pq.add("a", 1);
            expect(pq.add("a", 1)).toBe(false);
        });
    });

    describe("removeMin", () => {
        it("removes the minimum element from the queue", () => {
            pq.add("b", 2);
            pq.add("a", 1);
            pq.add("c", 3);
            pq.add("e", 5);
            pq.add("d", 4);
            expect(pq.removeMin()).toBe("a");
            expect(pq.removeMin()).toBe("b");
            expect(pq.removeMin()).toBe("c");
            expect(pq.removeMin()).toBe("d");
            expect(pq.removeMin()).toBe("e");
        });

        it("throws an error if there is no element in the queue", () => {
            expect(() => {
                pq.removeMin();
            }).toThrow();
        });
    });

    describe("decrease", () => {
        it("decreases the priority of a key", () => {
            pq.add("a", 1);
            pq.decrease("a", -1);
            expect(pq.priority("a")).toBe(-1);
        });

        it("raises an error if the key is not in the queue", () => {
            expect(() => {
                pq.decrease("a", -1);
            }).toThrow();
        });

        it("raises an error if the new priority is greater than current", () => {
            pq.add("a", 1);
            expect(() => {
                pq.decrease("a", 2);
            }).toThrow();
        });
    });

    describe("prototype property keys", () => {
        const protoKeys = ["toString", "constructor", "hasOwnProperty", "__proto__"];

        it("treats prototype property names as absent on an empty queue", () => {
            for (const key of protoKeys) {
                expect(pq.has(key)).toBe(false);
                expect(pq.priority(key)).toBeUndefined();
                expect(() => pq.decrease(key, 0)).toThrow();
            }
        });

        it("adds, decreases, and removes prototype property keys", () => {
            expect(pq.add("toString", 3)).toBe(true);
            expect(pq.add("constructor", 2)).toBe(true);
            expect(pq.add("__proto__", 4)).toBe(true);
            expect(pq.add("toString", 1)).toBe(false);

            pq.decrease("__proto__", 1);
            expect(pq.priority("__proto__")).toBe(1);
            expect(pq.priority("toString")).toBe(3);

            expect(pq.removeMin()).toBe("__proto__");
            expect(pq.removeMin()).toBe("constructor");
            expect(pq.removeMin()).toBe("toString");
            expect(pq.size()).toBe(0);
        });
    });
});
