import { groupByNode } from "./answer";
import { buildGraph } from "./graph";
import { masteryByNode } from "./mastery";
import { detourFor } from "./routing";
import { answer, edge, masterUpTo, node } from "./test-support";

const graph = buildGraph([node("strong"), node("weak"), node("top")], [edge("strong", "top"), edge("weak", "top")]);
const base = [...masterUpTo("strong", "evaluate"), ...masterUpTo("weak", "apply")];
const failures = [
  answer("top", "remember", false, 100),
  answer("top", "remember", false, 101),
  answer("top", "apply", false, 102),
];

function detour(answers: ReturnType<typeof answer>[]) {
  return detourFor(graph, "top", groupByNode(answers), masteryByNode(answers));
}

describe("detourFor", () => {
  it("sends 3 failures in a row to the weakest prerequisite", () => {
    expect(detour([...base, ...failures])).toEqual({ failingNodeId: "top", prerequisiteId: "weak" });
  });

  it("does nothing after 2 failures or when the latest answer is correct", () => {
    expect(detour([...base, ...failures.slice(0, 2)])).toBeUndefined();
    expect(detour([...base, ...failures, answer("top", "remember", true, 103)])).toBeUndefined();
  });

  it("ends once 3 answers at the prerequisite after the failures are correct", () => {
    const practice = [110, 111, 112].map((minutes) => answer("weak", "apply", true, minutes));
    expect(detour([...base, ...failures, ...practice.slice(0, 2)])).toBeDefined();
    expect(detour([...base, ...failures, ...practice])).toBeUndefined();
  });

  it("never detours from a node without prerequisites", () => {
    const answers = [0, 1, 2].map((minutes) => answer("weak", "remember", false, minutes));
    expect(detourFor(graph, "weak", groupByNode(answers), masteryByNode(answers))).toBeUndefined();
  });
});
