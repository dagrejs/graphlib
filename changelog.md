Changelog: @dagrejs/graphlib (v3.0.0+)

## v4.1.0

Security
* Fixed prototype pollution and `Object.prototype` key collisions (such as `toString`, `constructor`, `hasOwnProperty`, and `__proto__`) across `Graph`, `PriorityQueue`, and `alg/*` by switching internal collections to `Object.create(null)` / `Map` / `Set` and guarding caller-supplied maps with own-property checks (#274).

Fixes & Improvements
* Graph: Handled empty-string (`""`) parent IDs in `filterNodes`, empty-string node IDs in `inEdges`/`outEdges`/`nodeEdges`, and empty-string edge names in `Edge` descriptors (#259, #260, #261).
* Graph: Updated `sources()` and `sinks()` to report only isolated nodes in undirected graphs instead of depending on internal edge storage order (#101, #262).
* Graph: Treated `setPath([])` as a no-op instead of throwing a `TypeError` (#266).
* Graph: Restored pre-TypeScript behavior in `setNodes()` and `setPath()` so explicitly passing `undefined` sets/clears labels instead of falling back to defaults (#267).
* Graph: Coerced child IDs to strings in `setParent()` so cycle detection works for non-string IDs (#271).
* alg.prim: Returned an undirected graph (`{directed: false}`) for the minimum spanning tree, matching its documented behavior (#263).
* alg.extractPath: Validated source distance, destination reachability, and missing or cyclic predecessor chains, and supported empty-string node IDs (#264).
* alg.reduce (`alg.preorder` & `alg.postorder`): Replaced recursive traversal with an iterative stack to prevent call-stack overflows on deep graphs (#270).
* Docs & Tooling: Clarified `inEdges`/`outEdges` JSDoc for undirected graphs (#273) and used `pathToFileURL` in the ESM distribution smoke test for Windows compatibility (#258).
* Dependency Updates: Updated `cross-spawn` devDependency (#272).

## v4.0.8

Fixes & Improvements
* alg.findCycles & alg.isAcyclic: Added cycle detection support for undirected graphs (#253).
* alg.bellmanFord & alg.shortestPaths: Preserved named edge objects when calling `weightFn` during shortest path weight lookups and negative-weight checks, including on reverse traversals (#254, #256).
* alg.floydWarshall: Kept only the lightest edge when initializing the distance table so parallel edges use the minimum weight and positive self-loops do not overwrite zero self-distances (#255, #257).

## v4.0.7

Fixes & Improvements
* ESM & Package Exports: Added `"type": "module"` to `package.json` and renamed the CommonJS bundle to `dist/graphlib.cjs` so both ESM `import` and CommonJS `require()` resolve properly (#233, #237).
* TypeScript Declarations: Added `.js` extensions to relative imports and updated `tsconfig.build.json` to use `nodenext` resolution so emitted `.d.ts` files resolve cleanly under `node16`/`nodenext` (#238, #239).
* TypeScript Types: Strengthened generic type definitions across `Graph`, `json`, and `alg` functions (#236).
* json.read: Preserved empty-string (`""`) parent IDs during JSON serialization roundtrips (#247).
* Release & Tooling: Added a preflight release check to ensure `changelog.md` is updated before releasing (#251) and added `.pre-commit-config.yaml` to run tests (#250).
* Dependency Updates: Maintenance updates for devDependencies (`@babel/core`, `handlebars`, `brace-expansion`, `baseline-browser-mapping`, `js-yaml`, `browserslist`, `@humanfs/node`).

## v4.0.3

Fixes & Improvements
* alg.findCycles: Fixed detection of self-loop cycles created with named edges in multigraphs (#111, #235).
* Dependency Updates: Maintenance updates for dependencies (lodash, handlebars, flatted, minimatch, picomatch, esbuild, tsx).

Major Improvements & Modernization
Organization Migration: Transitioned package ownership to the @dagrejs scope for long-term community maintenance.

Toolchain Overhaul: * Replaced JSHint with ESLint for modern syntax support and stricter code quality.

Removed legacy build tools including Karma, Browserify, and Bower.

TypeScript Enhancements: * Significant updates to index.d.ts to improve IntelliSense and type safety.

Refined generic type definitions for Graph, Node, and Edge objects.

Fixes & Refactoring
Formatting Standardization: Resolved the conflict between .eslintrc and .editorconfig to enforce a consistent 2-space indentation across the codebase.

Dependency Audit: Cleared high-severity security vulnerabilities by updating core devDependencies via Dependabot.

Project Structure: Cleaned up the root directory by removing deprecated configuration files (bower.json, karma.conf.js).

Breaking Changes
Bower Support Dropped: Official support for Bower has been removed. Users are encouraged to migrate to npm or yarn.

Development Workflow: Developers contributing to the library must now use npm run lint (ESLint) instead of the previous JSHint commands.
