import type { ConceptEdge, ConceptNode } from "@rungwise/schema";

/** A node may have at most this many direct prerequisites (SPEC section 2, node size). */
export const MAX_PREREQUISITES = 3;

/** The concept graph in the shape the engine reads: nodes in content order plus both directions of every edge. */
export type ConceptGraph = {
  readonly nodes: readonly ConceptNode[];
  readonly byId: ReadonlyMap<string, ConceptNode>;
  /** Node id to the ids of its direct prerequisites. Every node has an entry. */
  readonly prerequisites: ReadonlyMap<string, readonly string[]>;
  /** Node id to the ids of the nodes that list it as a prerequisite. Every node has an entry. */
  readonly dependents: ReadonlyMap<string, readonly string[]>;
};

/** One reason a graph is not usable, in words a content reviewer can act on. */
export type GraphProblem =
  | { readonly kind: "duplicate-node"; readonly nodeId: string }
  | { readonly kind: "unknown-node"; readonly nodeId: string; readonly edge: ConceptEdge }
  | { readonly kind: "self-loop"; readonly nodeId: string }
  | { readonly kind: "duplicate-edge"; readonly edge: ConceptEdge }
  | { readonly kind: "too-many-prerequisites"; readonly nodeId: string; readonly count: number }
  | { readonly kind: "cycle"; readonly nodeIds: readonly string[] };

function edgeProblems(edges: readonly ConceptEdge[], ids: ReadonlySet<string>): GraphProblem[] {
  const problems: GraphProblem[] = [];
  const seen = new Set<string>();
  for (const edge of edges) {
    for (const nodeId of [edge.from, edge.to]) {
      if (!ids.has(nodeId)) {
        problems.push({ kind: "unknown-node", nodeId, edge });
      }
    }
    if (edge.from === edge.to) {
      problems.push({ kind: "self-loop", nodeId: edge.from });
    }
    const key = `${edge.from}\u0000${edge.to}`;
    if (seen.has(key)) {
      problems.push({ kind: "duplicate-edge", edge });
    }
    seen.add(key);
  }
  return problems;
}

/** Walk the graph depth first and return the first cycle found, as node ids in edge order, or undefined. */
function findCycle(graph: ConceptGraph): string[] | undefined {
  const state = new Map<string, "visiting" | "done">();
  const stack: string[] = [];

  const visit = (nodeId: string): string[] | undefined => {
    state.set(nodeId, "visiting");
    stack.push(nodeId);
    for (const next of graph.dependents.get(nodeId) ?? []) {
      if (state.get(next) === "visiting") {
        return [...stack.slice(stack.indexOf(next)), next];
      }
      if (!state.has(next)) {
        const cycle = visit(next);
        if (cycle) {
          return cycle;
        }
      }
    }
    stack.pop();
    state.set(nodeId, "done");
    return undefined;
  };

  for (const node of graph.nodes) {
    if (!state.has(node.id)) {
      const cycle = visit(node.id);
      if (cycle) {
        return cycle;
      }
    }
  }
  return undefined;
}

/**
 * Build the graph from content-pack nodes and edges. Edges that name an unknown node are dropped here, and repeated
 * edges are kept once; `validateGraph` reports both.
 */
export function buildGraph(nodes: readonly ConceptNode[], edges: readonly ConceptEdge[]): ConceptGraph {
  const byId = new Map<string, ConceptNode>();
  const prerequisites = new Map<string, string[]>();
  const dependents = new Map<string, string[]>();
  for (const node of nodes) {
    if (!byId.has(node.id)) {
      byId.set(node.id, node);
      prerequisites.set(node.id, []);
      dependents.set(node.id, []);
    }
  }
  for (const { from, to } of edges) {
    const before = prerequisites.get(to);
    const after = dependents.get(from);
    if (before && after && !before.includes(from)) {
      before.push(from);
      after.push(to);
    }
  }
  return { nodes: [...byId.values()], byId, prerequisites, dependents };
}

/**
 * List everything that makes a graph unusable: repeated node ids, edges to unknown nodes, self loops, repeated edges,
 * more than 3 prerequisites on one node, and cycles. An empty list means the graph is valid.
 */
export function validateGraph(nodes: readonly ConceptNode[], edges: readonly ConceptEdge[]): GraphProblem[] {
  const problems: GraphProblem[] = [];
  const ids = new Set<string>();
  for (const node of nodes) {
    if (ids.has(node.id)) {
      problems.push({ kind: "duplicate-node", nodeId: node.id });
    }
    ids.add(node.id);
  }
  problems.push(...edgeProblems(edges, ids));

  const graph = buildGraph(nodes, edges);
  for (const [nodeId, before] of graph.prerequisites) {
    if (before.length > MAX_PREREQUISITES) {
      problems.push({ kind: "too-many-prerequisites", nodeId, count: before.length });
    }
  }
  const cycle = findCycle(graph);
  if (cycle) {
    problems.push({ kind: "cycle", nodeIds: cycle });
  }
  return problems;
}

/**
 * Order nodes so every prerequisite comes before the nodes that need it. Among nodes that are ready at the same time,
 * the one listed first in the content keeps its place, so authors control the path through the order of the pack.
 * Nodes on a cycle are left out; `validateGraph` reports the cycle.
 */
export function topologicalOrder(graph: ConceptGraph): string[] {
  const position = new Map(graph.nodes.map((node, index) => [node.id, index]));
  const waitingOn = new Map([...graph.prerequisites].map(([nodeId, before]) => [nodeId, before.length]));
  const ready = graph.nodes.filter((node) => waitingOn.get(node.id) === 0).map((node) => node.id);
  const order: string[] = [];

  while (ready.length > 0) {
    ready.sort((a, b) => (position.get(a) ?? 0) - (position.get(b) ?? 0));
    const nodeId = ready.shift();
    if (nodeId === undefined) {
      break;
    }
    order.push(nodeId);
    for (const next of graph.dependents.get(nodeId) ?? []) {
      const remaining = (waitingOn.get(next) ?? 0) - 1;
      waitingOn.set(next, remaining);
      if (remaining === 0) {
        ready.push(next);
      }
    }
  }
  return order;
}

/**
 * The path for one area: its nodes plus every prerequisite they need from other areas (the shared maths foundation),
 * in topological order. Each area is a route through the one shared graph (SPEC section 2).
 */
export function areaPath(graph: ConceptGraph, area: string): string[] {
  const onPath = new Set<string>();
  const pending = graph.nodes.filter((node) => node.area === area).map((node) => node.id);
  while (pending.length > 0) {
    const nodeId = pending.pop();
    if (nodeId !== undefined && !onPath.has(nodeId)) {
      onPath.add(nodeId);
      pending.push(...(graph.prerequisites.get(nodeId) ?? []));
    }
  }
  return topologicalOrder(graph).filter((nodeId) => onPath.has(nodeId));
}
