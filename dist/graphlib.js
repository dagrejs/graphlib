"use strict";
var graphlib = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // index.ts
  var index_exports = {};
  __export(index_exports, {
    Graph: () => Graph,
    alg: () => alg_exports,
    json: () => json_exports,
    version: () => version
  });

  // lib/graph.ts
  var DEFAULT_EDGE_NAME = "\0";
  var GRAPH_NODE = "\0";
  var EDGE_KEY_DELIM = "";
  var Graph = class {
    constructor(opts) {
      this._isDirected = true;
      this._isMultigraph = false;
      this._isCompound = false;
      // v -> label
      this._nodes = /* @__PURE__ */ Object.create(null);
      // v -> edgeObj
      this._in = /* @__PURE__ */ Object.create(null);
      // u -> v -> Number
      this._preds = /* @__PURE__ */ Object.create(null);
      // v -> edgeObj
      this._out = /* @__PURE__ */ Object.create(null);
      // v -> w -> Number
      this._sucs = /* @__PURE__ */ Object.create(null);
      // e -> edgeObj
      this._edgeObjs = /* @__PURE__ */ Object.create(null);
      // e -> label
      this._edgeLabels = /* @__PURE__ */ Object.create(null);
      /* Number of nodes in the graph. Should only be changed by the implementation. */
      this._nodeCount = 0;
      /* Number of edges in the graph. Should only be changed by the implementation. */
      this._edgeCount = 0;
      // Defaults to be set when creating a new node
      this._defaultNodeLabelFn = () => void 0;
      // Defaults to be set when creating a new edge
      this._defaultEdgeLabelFn = () => void 0;
      if (opts) {
        this._isDirected = "directed" in opts ? opts.directed : true;
        this._isMultigraph = "multigraph" in opts ? opts.multigraph : false;
        this._isCompound = "compound" in opts ? opts.compound : false;
      }
      if (this._isCompound) {
        this._parent = /* @__PURE__ */ Object.create(null);
        this._children = /* @__PURE__ */ Object.create(null);
        this._children[GRAPH_NODE] = /* @__PURE__ */ Object.create(null);
      }
    }
    /**
     * Whether graph was created with 'directed' flag set to true or not.
     *
     * @returns whether the graph edges have an orientation.
     */
    isDirected() {
      return this._isDirected;
    }
    /**
     * Whether graph was created with 'multigraph' flag set to true or not.
     *
     * @returns whether the pair of nodes of the graph can have multiple edges.
     */
    isMultigraph() {
      return this._isMultigraph;
    }
    /* === Graph functions ========= */
    /**
     * Whether graph was created with 'compound' flag set to true or not.
     *
     * @returns whether a node of the graph can have subnodes.
     */
    isCompound() {
      return this._isCompound;
    }
    /**
     * Sets the label of the graph.
     *
     * @param label - label value.
     * @returns the graph, allowing this to be chained with other functions.
     */
    setGraph(label) {
      this._label = label;
      return this;
    }
    /**
     * Gets the graph label.
     *
     * @returns currently assigned label for the graph or undefined if no label assigned.
     */
    graph() {
      return this._label;
    }
    /**
     * Sets the default node label. This label will be assigned as default label
     * in case if no label was specified while setting a node.
     * Complexity: O(1).
     *
     * @param labelOrFn - default node label or label factory function.
     * @returns the graph, allowing this to be chained with other functions.
     */
    setDefaultNodeLabel(labelOrFn) {
      if (typeof labelOrFn !== "function") {
        this._defaultNodeLabelFn = () => labelOrFn;
      } else {
        this._defaultNodeLabelFn = labelOrFn;
      }
      return this;
    }
    /**
     * Gets the number of nodes in the graph.
     * Complexity: O(1).
     *
     * @returns nodes count.
     */
    nodeCount() {
      return this._nodeCount;
    }
    /* === Node functions ========== */
    /**
     * Gets all nodes of the graph. Note, the in case of compound graph subnodes are
     * not included in list.
     * Complexity: O(1).
     *
     * @returns list of graph nodes.
     */
    nodes() {
      return Object.keys(this._nodes);
    }
    /**
     * Gets list of nodes without in-edges.
     * Complexity: O(|V|).
     *
     * @returns the graph source nodes.
     */
    sources() {
      return this.nodes().filter((v) => this.inEdges(v).length === 0);
    }
    /**
     * Gets list of nodes without out-edges.
     * Complexity: O(|V|).
     *
     * @returns the graph sink nodes.
     */
    sinks() {
      return this.nodes().filter((v) => this.outEdges(v).length === 0);
    }
    /**
     * Invokes setNode method for each node in names list.
     * Complexity: O(|names|).
     *
     * @param names - list of nodes names to be set.
     * @param label - value to set for each node in list.
     * @returns the graph, allowing this to be chained with other functions.
     */
    setNodes(names, label) {
      const valueSpecified = arguments.length > 1;
      names.forEach((v) => {
        if (valueSpecified) {
          this.setNode(v, label);
        } else {
          this.setNode(v);
        }
      });
      return this;
    }
    /**
     * Creates or updates the value for the node v in the graph. If label is supplied
     * it is set as the value for the node. If label is not supplied and the node was
     * created by this call then the default node label will be assigned.
     * Complexity: O(1).
     *
     * @param name - node name.
     * @param label - value to set for node.
     * @returns the graph, allowing this to be chained with other functions.
     */
    setNode(name, label) {
      if (name in this._nodes) {
        if (arguments.length > 1) {
          this._nodes[name] = label;
        }
        return this;
      }
      this._nodes[name] = arguments.length > 1 ? label : this._defaultNodeLabelFn(name);
      if (this._isCompound) {
        this._parent[name] = GRAPH_NODE;
        this._children[name] = /* @__PURE__ */ Object.create(null);
        this._children[GRAPH_NODE][name] = true;
      }
      this._in[name] = /* @__PURE__ */ Object.create(null);
      this._preds[name] = /* @__PURE__ */ Object.create(null);
      this._out[name] = /* @__PURE__ */ Object.create(null);
      this._sucs[name] = /* @__PURE__ */ Object.create(null);
      ++this._nodeCount;
      return this;
    }
    /**
     * Gets the label of node with specified name.
     * Complexity: O(|V|).
     *
     * @param name - node name.
     * @returns label value of the node.
     */
    node(name) {
      return this._nodes[name];
    }
    /**
     * Detects whether graph has a node with specified name or not.
     *
     * @param name - name of the node.
     * @returns true if graph has node with specified name, false - otherwise.
     */
    hasNode(name) {
      return name in this._nodes;
    }
    /**
     * Remove the node with the name from the graph or do nothing if the node is not in
     * the graph. If the node was removed this function also removes any incident
     * edges.
     * Complexity: O(1).
     *
     * @param name - name of the node.
     * @returns the graph, allowing this to be chained with other functions.
     */
    removeNode(name) {
      if (name in this._nodes) {
        const removeEdge = (e) => this.removeEdge(this._edgeObjs[e]);
        delete this._nodes[name];
        if (this._isCompound) {
          this._removeFromParentsChildList(name);
          delete this._parent[name];
          this.children(name).forEach((child) => {
            this.setParent(child);
          });
          delete this._children[name];
        }
        Object.keys(this._in[name]).forEach(removeEdge);
        delete this._in[name];
        delete this._preds[name];
        Object.keys(this._out[name]).forEach(removeEdge);
        delete this._out[name];
        delete this._sucs[name];
        --this._nodeCount;
      }
      return this;
    }
    /**
     * Sets node parent for node v if it is defined, or removes the
     * parent for v if p is undefined. Method throws an exception in case of
     * invoking it in context of noncompound graph.
     * Average-case complexity: O(1).
     *
     * @param v - node to be child for p.
     * @param parent - node to be parent for v.
     * @returns the graph, allowing this to be chained with other functions.
     */
    setParent(v, parent) {
      if (!this._isCompound) {
        throw new Error("Cannot set parent in a non-compound graph");
      }
      v += "";
      if (parent === void 0) {
        parent = GRAPH_NODE;
      } else {
        parent += "";
        for (let ancestor = parent; ancestor !== void 0; ancestor = this.parent(ancestor)) {
          if (ancestor === v) {
            throw new Error("Setting " + parent + " as parent of " + v + " would create a cycle");
          }
        }
        this.setNode(parent);
      }
      this.setNode(v);
      this._removeFromParentsChildList(v);
      this._parent[v] = parent;
      this._children[parent][v] = true;
      return this;
    }
    /**
     * Gets parent node for node v.
     * Complexity: O(1).
     *
     * @param v - node to get parent of.
     * @returns parent node name or void if v has no parent.
     */
    parent(v) {
      if (this._isCompound) {
        const parent = this._parent[v];
        if (parent !== GRAPH_NODE) {
          return parent;
        }
      }
      return void 0;
    }
    /**
     * Gets list of direct children of node v.
     * Complexity: O(1).
     *
     * @param v - node to get children of.
     * @returns children nodes names list.
     */
    children(v = GRAPH_NODE) {
      if (this._isCompound) {
        const children = this._children[v];
        if (children) {
          return Object.keys(children);
        }
      } else if (v === GRAPH_NODE) {
        return this.nodes();
      } else if (this.hasNode(v)) {
        return [];
      }
      return [];
    }
    /**
     * Return all nodes that are predecessors of the specified node or undefined if node v is not in
     * the graph. Behavior is undefined for undirected graphs - use neighbors instead.
     * Complexity: O(|V|).
     *
     * @param v - node identifier.
     * @returns node identifiers list or undefined if v is not in the graph.
     */
    predecessors(v) {
      const predsV = this._preds[v];
      if (predsV) {
        return Object.keys(predsV);
      }
      return void 0;
    }
    /**
     * Return all nodes that are successors of the specified node or undefined if node v is not in
     * the graph. Behavior is undefined for undirected graphs - use neighbors instead.
     * Complexity: O(|V|).
     *
     * @param v - node identifier.
     * @returns node identifiers list or undefined if v is not in the graph.
     */
    successors(v) {
      const sucsV = this._sucs[v];
      if (sucsV) {
        return Object.keys(sucsV);
      }
      return void 0;
    }
    /**
     * Return all nodes that are predecessors or successors of the specified node or undefined if
     * node v is not in the graph.
     * Complexity: O(|V|).
     *
     * @param v - node identifier.
     * @returns node identifiers list or undefined if v is not in the graph.
     */
    neighbors(v) {
      const preds = this.predecessors(v);
      if (preds) {
        const union = new Set(preds);
        const sucs = this.successors(v);
        if (sucs) {
          for (const succ of sucs) {
            union.add(succ);
          }
        }
        return Array.from(union.values());
      }
      return void 0;
    }
    isLeaf(v) {
      var _a;
      let neighbors;
      if (this.isDirected()) {
        neighbors = this.successors(v);
      } else {
        neighbors = this.neighbors(v);
      }
      return ((_a = neighbors == null ? void 0 : neighbors.length) != null ? _a : 0) === 0;
    }
    /**
     * Creates new graph with nodes filtered via filter. Edges incident to rejected node
     * are also removed. In case of compound graph, if parent is rejected by filter,
     * than all its children are rejected too.
     * Average-case complexity: O(|E|+|V|).
     *
     * @param filter - filtration function detecting whether the node should stay or not.
     * @returns new graph made from current and nodes filtered.
     */
    filterNodes(filter) {
      const copy = new this.constructor({
        directed: this._isDirected,
        multigraph: this._isMultigraph,
        compound: this._isCompound
      });
      copy.setGraph(this.graph());
      Object.entries(this._nodes).forEach(([v, value]) => {
        if (filter(v)) {
          copy.setNode(v, value);
        }
      });
      Object.values(this._edgeObjs).forEach((e) => {
        if (copy.hasNode(e.v) && copy.hasNode(e.w)) {
          copy.setEdge(e, this.edge(e));
        }
      });
      const parents = /* @__PURE__ */ Object.create(null);
      const findParent = (v) => {
        const parent = this.parent(v);
        if (parent == null || copy.hasNode(parent)) {
          parents[v] = parent;
          return parent;
        } else if (parent in parents) {
          return parents[parent];
        } else {
          return findParent(parent);
        }
      };
      if (this._isCompound) {
        copy.nodes().forEach((v) => copy.setParent(v, findParent(v)));
      }
      return copy;
    }
    /**
     * Sets the default edge label. This label will be assigned as default label
     * in case if no label was specified while setting an edge.
     * Complexity: O(1).
     *
     * @param labelOrFn - default edge label or label factory function.
     * @returns the graph, allowing this to be chained with other functions.
     */
    setDefaultEdgeLabel(labelOrFn) {
      if (typeof labelOrFn !== "function") {
        this._defaultEdgeLabelFn = () => labelOrFn;
      } else {
        this._defaultEdgeLabelFn = labelOrFn;
      }
      return this;
    }
    /**
     * Gets the number of edges in the graph.
     * Complexity: O(1).
     *
     * @returns edges count.
     */
    edgeCount() {
      return this._edgeCount;
    }
    /**
     * Gets edges of the graph. In case of compound graph subgraphs are not considered.
     * Complexity: O(|E|).
     *
     * @returns graph edges list.
     */
    edges() {
      return Object.values(this._edgeObjs);
    }
    /* === Edge functions ========== */
    /**
     * Establish an edges path over the nodes in nodes list. If some edge is already
     * exists, it will update its label, otherwise it will create an edge between pair
     * of nodes with label provided or default label if no label provided.
     * Complexity: O(|nodes|).
     *
     * @param nodes - list of nodes to be connected in series.
     * @param label - value to set for each edge between pairs of nodes.
     * @returns the graph, allowing this to be chained with other functions.
     */
    setPath(nodes, label) {
      if (nodes.length === 0) {
        return this;
      }
      const valueSpecified = arguments.length > 1;
      nodes.reduce((v, w) => {
        if (valueSpecified) {
          this.setEdge(v, w, label);
        } else {
          this.setEdge(v, w);
        }
        return w;
      });
      return this;
    }
    setEdge(v, w, value, name) {
      let vStr;
      let wStr;
      let nameStr;
      let edgeValue;
      let valueSpecified = false;
      if (typeof v === "object" && v !== null && "v" in v) {
        vStr = v.v;
        wStr = v.w;
        nameStr = v.name;
        if (arguments.length === 2) {
          edgeValue = w;
          valueSpecified = true;
        }
      } else {
        vStr = v;
        wStr = w;
        nameStr = name;
        if (arguments.length > 2) {
          edgeValue = value;
          valueSpecified = true;
        }
      }
      vStr = "" + vStr;
      wStr = "" + wStr;
      if (nameStr !== void 0) {
        nameStr = "" + nameStr;
      }
      const e = edgeArgsToId(this._isDirected, vStr, wStr, nameStr);
      if (e in this._edgeLabels) {
        if (valueSpecified) {
          this._edgeLabels[e] = edgeValue;
        }
        return this;
      }
      if (nameStr !== void 0 && !this._isMultigraph) {
        throw new Error("Cannot set a named edge when isMultigraph = false");
      }
      this.setNode(vStr);
      this.setNode(wStr);
      this._edgeLabels[e] = valueSpecified ? edgeValue : this._defaultEdgeLabelFn(vStr, wStr, nameStr);
      const edgeObj = edgeArgsToObj(this._isDirected, vStr, wStr, nameStr);
      vStr = edgeObj.v;
      wStr = edgeObj.w;
      Object.freeze(edgeObj);
      this._edgeObjs[e] = edgeObj;
      incrementOrInitEntry(this._preds[wStr], vStr);
      incrementOrInitEntry(this._sucs[vStr], wStr);
      this._in[wStr][e] = edgeObj;
      this._out[vStr][e] = edgeObj;
      this._edgeCount++;
      return this;
    }
    edge(v, w, name) {
      const e = arguments.length === 1 ? edgeObjToId(this._isDirected, v) : edgeArgsToId(this._isDirected, v, w, name);
      return this._edgeLabels[e];
    }
    edgeAsObj(v, w, name) {
      const edgeLabel = arguments.length === 1 ? this.edge(v) : this.edge(v, w, name);
      if (typeof edgeLabel !== "object" || edgeLabel === null) {
        return { label: edgeLabel };
      }
      return edgeLabel;
    }
    hasEdge(v, w, name) {
      const e = arguments.length === 1 ? edgeObjToId(this._isDirected, v) : edgeArgsToId(this._isDirected, v, w, name);
      return e in this._edgeLabels;
    }
    removeEdge(v, w, name) {
      const e = arguments.length === 1 ? edgeObjToId(this._isDirected, v) : edgeArgsToId(this._isDirected, v, w, name);
      const edge = this._edgeObjs[e];
      if (edge) {
        const vStr = edge.v;
        const wStr = edge.w;
        delete this._edgeLabels[e];
        delete this._edgeObjs[e];
        decrementOrRemoveEntry(this._preds[wStr], vStr);
        decrementOrRemoveEntry(this._sucs[vStr], wStr);
        delete this._in[wStr][e];
        delete this._out[vStr][e];
        this._edgeCount--;
      }
      return this;
    }
    /**
     * Returns the incoming edges of v in a directed graph. In an undirected graph, returns
     * all edges incident to v, as in nodeEdges(v, w).
     * Complexity: O(|E|).
     *
     * @param v - node to query.
     * @param w - optional other endpoint.
     * @returns the edge descriptors, or undefined if v is absent.
     */
    inEdges(v, w) {
      if (this.isDirected()) {
        return this.filterEdges(this._in[v], v, w);
      }
      return this.nodeEdges(v, w);
    }
    /**
     * Returns the outgoing edges of v in a directed graph. In an undirected graph, returns
     * all edges incident to v, as in nodeEdges(v, w).
     * Complexity: O(|E|).
     *
     * @param v - node to query.
     * @param w - optional other endpoint.
     * @returns the edge descriptors, or undefined if v is absent.
     */
    outEdges(v, w) {
      if (this.isDirected()) {
        return this.filterEdges(this._out[v], v, w);
      }
      return this.nodeEdges(v, w);
    }
    /**
     * Returns all edges to or from node v regardless of direction. Optionally filters those edges
     * down to just those between nodes v and w regardless of direction.
     * Complexity: O(|E|).
     *
     * @param v - edge adjacent node.
     * @param w - edge adjacent node.
     * @returns edges descriptors list if v is in the graph, or void otherwise.
     */
    nodeEdges(v, w) {
      if (v in this._nodes) {
        return this.filterEdges(Object.assign(/* @__PURE__ */ Object.create(null), this._in[v], this._out[v]), v, w);
      }
      return void 0;
    }
    _removeFromParentsChildList(v) {
      delete this._children[this._parent[v]][v];
    }
    filterEdges(setV, localEdge, remoteEdge) {
      if (!setV) {
        return;
      }
      const edges = Object.values(setV);
      if (remoteEdge == null) {
        return edges;
      }
      return edges.filter((edge) => {
        return edge.v === localEdge && edge.w === remoteEdge || edge.v === remoteEdge && edge.w === localEdge;
      });
    }
  };
  function incrementOrInitEntry(map, k) {
    if (map[k]) {
      map[k]++;
    } else {
      map[k] = 1;
    }
  }
  function decrementOrRemoveEntry(map, k) {
    if (map[k] !== void 0 && !--map[k]) {
      delete map[k];
    }
  }
  function edgeArgsToId(isDirected, v_, w_, name) {
    let v = "" + v_;
    let w = "" + w_;
    if (!isDirected && v > w) {
      const tmp = v;
      v = w;
      w = tmp;
    }
    return v + EDGE_KEY_DELIM + w + EDGE_KEY_DELIM + (name === void 0 ? DEFAULT_EDGE_NAME : name);
  }
  function edgeArgsToObj(isDirected, v_, w_, name) {
    let v = "" + v_;
    let w = "" + w_;
    if (!isDirected && v > w) {
      const tmp = v;
      v = w;
      w = tmp;
    }
    const edgeObj = { v, w };
    if (name != null) {
      edgeObj.name = name;
    }
    return edgeObj;
  }
  function edgeObjToId(isDirected, edgeObj) {
    return edgeArgsToId(isDirected, edgeObj.v, edgeObj.w, edgeObj.name);
  }

  // lib/version.ts
  var version = "4.1.0";

  // lib/json.ts
  var json_exports = {};
  __export(json_exports, {
    read: () => read,
    write: () => write
  });
  function write(graph) {
    const json = {
      options: {
        directed: graph.isDirected(),
        multigraph: graph.isMultigraph(),
        compound: graph.isCompound()
      },
      nodes: writeNodes(graph),
      edges: writeEdges(graph)
    };
    const graphLabel = graph.graph();
    if (graphLabel !== void 0) {
      json.value = structuredClone(graphLabel);
    }
    return json;
  }
  function writeNodes(g) {
    return g.nodes().map((v) => {
      const nodeValue = g.node(v);
      const parent = g.parent(v);
      const node = { v };
      if (nodeValue !== void 0) {
        node.value = nodeValue;
      }
      if (parent !== void 0) {
        node.parent = parent;
      }
      return node;
    });
  }
  function writeEdges(g) {
    return g.edges().map((e) => {
      const edgeValue = g.edge(e);
      const edge = { v: e.v, w: e.w };
      if (e.name !== void 0) {
        edge.name = e.name;
      }
      if (edgeValue !== void 0) {
        edge.value = edgeValue;
      }
      return edge;
    });
  }
  function read(json) {
    const g = new Graph(json.options);
    if (json.value !== void 0) {
      g.setGraph(json.value);
    }
    json.nodes.forEach((entry) => {
      g.setNode(entry.v, entry.value);
      if (entry.parent != null) {
        g.setParent(entry.v, entry.parent);
      }
    });
    json.edges.forEach((entry) => {
      g.setEdge({ v: entry.v, w: entry.w, name: entry.name }, entry.value);
    });
    return g;
  }

  // lib/alg/index.ts
  var alg_exports = {};
  __export(alg_exports, {
    CycleException: () => CycleException,
    bellmanFord: () => bellmanFord,
    components: () => components,
    dijkstra: () => dijkstra,
    dijkstraAll: () => dijkstraAll,
    findCycles: () => findCycles,
    floydWarshall: () => floydWarshall,
    isAcyclic: () => isAcyclic,
    postorder: () => postorder,
    preorder: () => preorder,
    prim: () => prim,
    shortestPaths: () => shortestPaths,
    tarjan: () => tarjan,
    topsort: () => topsort
  });

  // lib/alg/bellman-ford.ts
  var DEFAULT_WEIGHT_FUNC = () => 1;
  function bellmanFord(g, source, weightFn, edgeFn) {
    return runBellmanFord(
      g,
      String(source),
      weightFn || DEFAULT_WEIGHT_FUNC,
      edgeFn || function(v) {
        var _a;
        return (_a = g.outEdges(v)) != null ? _a : [];
      }
    );
  }
  function runBellmanFord(g, source, weightFn, edgeFn) {
    const results = /* @__PURE__ */ Object.create(null);
    let didADistanceUpgrade;
    let iterations = 0;
    const nodes = g.nodes();
    const relaxEdge = function(edge, v) {
      const w = edge.v === v ? edge.w : edge.v;
      const uEntry = results[v];
      const wEntry = results[w];
      if (!uEntry || !wEntry) return;
      const edgeWeight = weightFn(edge);
      if (uEntry.distance + edgeWeight < wEntry.distance) {
        results[w] = {
          distance: uEntry.distance + edgeWeight,
          predecessor: v
        };
        didADistanceUpgrade = true;
      }
    };
    const relaxAllEdges = function() {
      nodes.forEach(function(vertex) {
        edgeFn(vertex).forEach(function(edge) {
          relaxEdge(edge, vertex);
        });
      });
    };
    nodes.forEach(function(v) {
      const distance = v === source ? 0 : Number.POSITIVE_INFINITY;
      results[v] = { distance, predecessor: "" };
    });
    const numberOfNodes = nodes.length;
    for (let i = 1; i < numberOfNodes; i++) {
      didADistanceUpgrade = false;
      iterations++;
      relaxAllEdges();
      if (!didADistanceUpgrade) {
        break;
      }
    }
    if (iterations === numberOfNodes - 1) {
      didADistanceUpgrade = false;
      relaxAllEdges();
      if (didADistanceUpgrade) {
        throw new Error("The graph contains a negative weight cycle");
      }
    }
    return results;
  }

  // lib/alg/components.ts
  function components(graph) {
    const visited = /* @__PURE__ */ new Set();
    const cmpts = [];
    let cmpt;
    function dfs2(v) {
      var _a, _b;
      if (visited.has(v)) return;
      visited.add(v);
      cmpt.push(v);
      (_a = graph.successors(v)) == null ? void 0 : _a.forEach(dfs2);
      (_b = graph.predecessors(v)) == null ? void 0 : _b.forEach(dfs2);
    }
    graph.nodes().forEach(function(v) {
      cmpt = [];
      dfs2(v);
      if (cmpt.length) {
        cmpts.push(cmpt);
      }
    });
    return cmpts;
  }

  // lib/data/priority-queue.ts
  var PriorityQueue = class {
    constructor() {
      this._arr = [];
      this._keyIndices = /* @__PURE__ */ new Map();
    }
    /**
     * Returns the number of elements in the queue. Takes `O(1)` time.
     */
    size() {
      return this._arr.length;
    }
    /**
     * Returns the keys that are in the queue. Takes `O(n)` time.
     */
    keys() {
      return this._arr.map((x) => x.key);
    }
    /**
     * Returns `true` if **key** is in the queue and `false` if not.
     */
    has(key) {
      return this._keyIndices.has(String(key));
    }
    /**
     * Returns the priority for **key**. If **key** is not present in the queue
     * then this function returns `undefined`. Takes `O(1)` time.
     */
    priority(key) {
      const index = this._keyIndices.get(String(key));
      if (index !== void 0) {
        return this._arr[index].priority;
      }
      return void 0;
    }
    /**
     * Returns the key for the minimum element in this queue. If the queue is
     * empty this function throws an Error. Takes `O(1)` time.
     */
    min() {
      if (this.size() === 0) {
        throw new Error("Queue underflow");
      }
      return this._arr[0].key;
    }
    /**
     * Inserts a new key into the priority queue. If the key already exists in
     * the queue this function returns `false`; otherwise it will return `true`.
     * Takes `O(n)` time.
     */
    add(key, priority) {
      const keyIndices = this._keyIndices;
      const keyStr = String(key);
      if (!keyIndices.has(keyStr)) {
        const arr = this._arr;
        const index = arr.length;
        keyIndices.set(keyStr, index);
        arr.push({ key: keyStr, priority });
        this._decrease(index);
        return true;
      }
      return false;
    }
    /**
     * Removes and returns the smallest key in the queue. Takes `O(log n)` time.
     */
    removeMin() {
      if (this.size() === 0) {
        throw new Error("Queue underflow");
      }
      this._swap(0, this._arr.length - 1);
      const min = this._arr.pop();
      this._keyIndices.delete(min.key);
      this._heapify(0);
      return min.key;
    }
    /**
     * Decreases the priority for **key** to **priority**. If the new priority is
     * greater than the previous priority, this function will throw an Error.
     */
    decrease(key, priority) {
      const index = this._keyIndices.get(String(key));
      if (index === void 0) {
        throw new Error(`Key not found: ${key}`);
      }
      const currentPriority = this._arr[index].priority;
      if (priority > currentPriority) {
        throw new Error(
          `New priority is greater than current priority. Key: ${key} Old: ${currentPriority} New: ${priority}`
        );
      }
      this._arr[index].priority = priority;
      this._decrease(index);
    }
    _heapify(i) {
      const arr = this._arr;
      const l = 2 * i;
      const r = l + 1;
      let largest = i;
      if (l < arr.length) {
        largest = arr[l].priority < arr[largest].priority ? l : largest;
        if (r < arr.length) {
          largest = arr[r].priority < arr[largest].priority ? r : largest;
        }
        if (largest !== i) {
          this._swap(i, largest);
          this._heapify(largest);
        }
      }
    }
    _decrease(index) {
      const arr = this._arr;
      const priority = arr[index].priority;
      let parent;
      while (index !== 0) {
        parent = index >> 1;
        if (arr[parent].priority < priority) {
          break;
        }
        this._swap(index, parent);
        index = parent;
      }
    }
    _swap(i, j) {
      const arr = this._arr;
      const keyIndices = this._keyIndices;
      const origArrI = arr[i];
      const origArrJ = arr[j];
      arr[i] = origArrJ;
      arr[j] = origArrI;
      keyIndices.set(origArrJ.key, i);
      keyIndices.set(origArrI.key, j);
    }
  };

  // lib/alg/dijkstra.ts
  var DEFAULT_WEIGHT_FUNC2 = () => 1;
  function dijkstra(graph, source, weightFn, edgeFn) {
    const defaultEdgeFn = function(v) {
      var _a;
      return (_a = graph.outEdges(v)) != null ? _a : [];
    };
    return runDijkstra(
      graph,
      String(source),
      weightFn || DEFAULT_WEIGHT_FUNC2,
      edgeFn || defaultEdgeFn
    );
  }
  function runDijkstra(graph, source, weightFn, edgeFn) {
    const results = /* @__PURE__ */ Object.create(null);
    const pq = new PriorityQueue();
    let v, vEntry;
    const updateNeighbors = function(edge) {
      const w = edge.v !== v ? edge.v : edge.w;
      const wEntry = results[w];
      if (!wEntry) return;
      const weight = weightFn(edge);
      const distance = vEntry.distance + weight;
      if (weight < 0) {
        throw new Error("dijkstra does not allow negative edge weights. Bad edge: " + edge + " Weight: " + weight);
      }
      if (distance < wEntry.distance) {
        wEntry.distance = distance;
        wEntry.predecessor = v;
        pq.decrease(w, distance);
      }
    };
    graph.nodes().forEach(function(v2) {
      const distance = v2 === source ? 0 : Number.POSITIVE_INFINITY;
      results[v2] = { distance, predecessor: "" };
      pq.add(v2, distance);
    });
    while (pq.size() > 0) {
      v = pq.removeMin();
      const entry = results[v];
      if (!entry || entry.distance === Number.POSITIVE_INFINITY) {
        break;
      }
      vEntry = entry;
      edgeFn(v).forEach(updateNeighbors);
    }
    return results;
  }

  // lib/alg/dijkstra-all.ts
  function dijkstraAll(graph, weightFn, edgeFn) {
    return graph.nodes().reduce(function(acc, v) {
      acc[v] = dijkstra(graph, v, weightFn, edgeFn);
      return acc;
    }, /* @__PURE__ */ Object.create(null));
  }

  // lib/alg/tarjan.ts
  function tarjan(graph) {
    return tarjanCore(graph, (visit, v) => {
      var _a;
      (_a = graph.successors(v)) == null ? void 0 : _a.forEach((w) => visit(w));
    });
  }
  function tarjanUndirected(graph) {
    return tarjanCore(graph, (visit, v, parentEdge) => {
      var _a;
      (_a = graph.nodeEdges(v)) == null ? void 0 : _a.forEach((edge) => {
        if (edge === parentEdge) return;
        visit(edge.v === v ? edge.w : edge.v, edge);
      });
    });
  }
  function tarjanCore(graph, forEachNeighbor) {
    let index = 0;
    const stack = [];
    const visited = /* @__PURE__ */ new Map();
    const results = [];
    function dfs2(v, parentEdge) {
      const entry = {
        onStack: true,
        lowlink: index,
        index: index++
      };
      visited.set(v, entry);
      stack.push(v);
      forEachNeighbor((w, edge) => {
        if (!visited.has(w)) {
          dfs2(w, edge);
          const wEntry = visited.get(w);
          if (wEntry) {
            entry.lowlink = Math.min(entry.lowlink, wEntry.lowlink);
          }
        } else {
          const wEntry = visited.get(w);
          if (wEntry == null ? void 0 : wEntry.onStack) {
            entry.lowlink = Math.min(entry.lowlink, wEntry.index);
          }
        }
      }, v, parentEdge);
      if (entry.lowlink === entry.index) {
        const cmpt = [];
        let w;
        do {
          w = stack.pop();
          const wEntry = visited.get(w);
          if (wEntry) {
            wEntry.onStack = false;
          }
          cmpt.push(w);
        } while (v !== w);
        results.push(cmpt);
      }
    }
    graph.nodes().forEach(function(v) {
      if (!visited.has(v)) {
        dfs2(v);
      }
    });
    return results;
  }

  // lib/alg/find-cycles.ts
  function findCycles(graph) {
    let components2;
    if (graph.isDirected()) {
      components2 = tarjan(graph);
    } else {
      components2 = tarjanUndirected(graph);
    }
    return components2.filter(function(cmpt) {
      var _a;
      const firstNode = cmpt[0];
      if (!firstNode) return false;
      return cmpt.length > 1 || cmpt.length === 1 && ((_a = graph.outEdges(firstNode, firstNode)) != null ? _a : []).length > 0;
    });
  }

  // lib/alg/floyd-warshall.ts
  var DEFAULT_WEIGHT_FUNC3 = () => 1;
  function floydWarshall(graph, weightFn, edgeFn) {
    return runFloydWarshall(
      graph,
      weightFn || DEFAULT_WEIGHT_FUNC3,
      edgeFn || function(v) {
        var _a;
        return (_a = graph.outEdges(v)) != null ? _a : [];
      }
    );
  }
  function runFloydWarshall(graph, weightFn, edgeFn) {
    const results = /* @__PURE__ */ Object.create(null);
    const nodes = graph.nodes();
    nodes.forEach(function(v) {
      const rowV = /* @__PURE__ */ Object.create(null);
      results[v] = rowV;
      rowV[v] = { distance: 0, predecessor: "" };
      nodes.forEach(function(w) {
        if (v !== w) {
          rowV[w] = { distance: Number.POSITIVE_INFINITY, predecessor: "" };
        }
      });
      edgeFn(v).forEach(function(edge) {
        const w = edge.v === v ? edge.w : edge.v;
        const d = weightFn(edge);
        const vw = rowV[w];
        if (!vw || d < vw.distance) {
          rowV[w] = { distance: d, predecessor: v };
        }
      });
    });
    nodes.forEach(function(k) {
      const rowK = results[k];
      if (!rowK) return;
      nodes.forEach(function(i) {
        const rowI = results[i];
        if (!rowI) return;
        nodes.forEach(function(j) {
          const ik = rowI[k];
          const kj = rowK[j];
          const ij = rowI[j];
          if (ik && kj && ij) {
            const altDistance = ik.distance + kj.distance;
            if (altDistance < ij.distance) {
              ij.distance = altDistance;
              ij.predecessor = kj.predecessor;
            }
          }
        });
      });
    });
    return results;
  }

  // lib/alg/topsort.ts
  var CycleException = class extends Error {
    constructor(message) {
      super(message);
      this.name = "CycleException";
    }
  };
  function topsort(graph) {
    const visited = /* @__PURE__ */ new Set();
    const stack = /* @__PURE__ */ new Set();
    const results = [];
    function visit(node) {
      var _a;
      if (stack.has(node)) {
        throw new CycleException();
      }
      if (!visited.has(node)) {
        stack.add(node);
        visited.add(node);
        (_a = graph.predecessors(node)) == null ? void 0 : _a.forEach(visit);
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

  // lib/alg/is-acyclic.ts
  function isAcyclic(graph) {
    if (graph.isDirected()) {
      try {
        topsort(graph);
      } catch (e) {
        if (e instanceof CycleException) {
          return false;
        }
        throw e;
      }
      return true;
    }
    return isUndirectedAcyclic(graph);
  }
  function isUndirectedAcyclic(graph) {
    const visited = /* @__PURE__ */ new Set();
    function hasCycle(v, parentEdge) {
      var _a;
      visited.add(v);
      for (const edge of (_a = graph.nodeEdges(v)) != null ? _a : []) {
        if (edge === parentEdge) continue;
        const w = edge.v === v ? edge.w : edge.v;
        if (visited.has(w) || hasCycle(w, edge)) {
          return true;
        }
      }
      return false;
    }
    for (const v of graph.nodes()) {
      if (!visited.has(v) && hasCycle(v)) {
        return false;
      }
    }
    return true;
  }

  // lib/alg/reduce.ts
  function reduce(g, vs, order, fn, acc) {
    if (!Array.isArray(vs)) {
      vs = [vs];
    }
    const navigation = ((v) => {
      var _a;
      return (_a = g.isDirected() ? g.successors(v) : g.neighbors(v)) != null ? _a : [];
    });
    const visited = /* @__PURE__ */ new Set();
    vs.forEach(function(v) {
      if (!g.hasNode(v)) {
        throw new Error("Graph does not have node: " + v);
      }
      acc = doReduce(v, order === "post", visited, navigation, fn, acc);
    });
    return acc;
  }
  function doReduce(v, postorder2, visited, navigation, fn, acc) {
    if (visited.has(v)) {
      return acc;
    }
    const stack = [];
    const enter = (node) => {
      visited.add(node);
      if (!postorder2) {
        acc = fn(acc, node);
      }
      stack.push({ node, neighbors: navigation(node), next: 0 });
    };
    enter(v);
    while (stack.length > 0) {
      const frame = stack[stack.length - 1];
      if (frame.next < frame.neighbors.length) {
        const neighbor = frame.neighbors[frame.next++];
        if (!visited.has(neighbor)) {
          enter(neighbor);
        }
      } else {
        stack.pop();
        if (postorder2) {
          acc = fn(acc, frame.node);
        }
      }
    }
    return acc;
  }

  // lib/alg/dfs.ts
  function dfs(g, vs, order) {
    return reduce(g, vs, order, function(acc, v) {
      acc.push(v);
      return acc;
    }, []);
  }

  // lib/alg/postorder.ts
  function postorder(graph, vs) {
    return dfs(graph, vs, "post");
  }

  // lib/alg/preorder.ts
  function preorder(graph, vs) {
    return dfs(graph, vs, "pre");
  }

  // lib/alg/prim.ts
  function prim(graph, weightFn) {
    var _a;
    const result = new Graph({ directed: false });
    const parents = /* @__PURE__ */ new Map();
    const pq = new PriorityQueue();
    let v;
    function updateNeighbors(edge) {
      const w = edge.v === v ? edge.w : edge.v;
      const pri = pq.priority(w);
      if (pri !== void 0) {
        const edgeWeight = weightFn(edge);
        if (edgeWeight < pri) {
          parents.set(w, v);
          pq.decrease(w, edgeWeight);
        }
      }
    }
    if (graph.nodeCount() === 0) {
      return result;
    }
    graph.nodes().forEach(function(v2) {
      pq.add(v2, Number.POSITIVE_INFINITY);
      result.setNode(v2);
    });
    const firstNode = graph.nodes()[0];
    if (firstNode !== void 0) {
      pq.decrease(firstNode, 0);
    }
    let init = false;
    while (pq.size() > 0) {
      v = pq.removeMin();
      if (parents.has(v)) {
        result.setEdge(v, parents.get(v));
      } else if (init) {
        throw new Error("Input graph is not connected: " + graph);
      } else {
        init = true;
      }
      (_a = graph.nodeEdges(v)) == null ? void 0 : _a.forEach(updateNeighbors);
    }
    return result;
  }

  // lib/alg/shortest-paths.ts
  function shortestPaths(g, source, weightFn, edgeFn) {
    return runShortestPaths(
      g,
      source,
      weightFn,
      edgeFn != null ? edgeFn : ((v) => {
        var _a;
        return (_a = g.outEdges(v)) != null ? _a : [];
      })
    );
  }
  function runShortestPaths(g, source, weightFn, edgeFn) {
    if (weightFn === void 0) {
      return dijkstra(g, source, weightFn, edgeFn);
    }
    let negativeEdgeExists = false;
    const nodes = g.nodes();
    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];
      if (node === void 0) continue;
      const adjList = edgeFn(node);
      for (let j = 0; j < adjList.length; j++) {
        const edge = adjList[j];
        if (!edge) continue;
        if (weightFn(edge) < 0) {
          negativeEdgeExists = true;
        }
      }
      if (negativeEdgeExists) {
        return bellmanFord(g, source, weightFn, edgeFn);
      }
    }
    return dijkstra(g, source, weightFn, edgeFn);
  }
  return __toCommonJS(index_exports);
})();
//# sourceMappingURL=graphlib.js.map
