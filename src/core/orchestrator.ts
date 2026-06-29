/**
 * AI Orchestrator — 자연어 prompt → BlueprintOp[].
 * UBP 는 LLM 을 호출하지 않는다 — 결정적 정규식 매처로 단순 명령을 ops 로 환원한다.
 * (복잡한 저작 판단은 호출자 모델의 몫: propose_from_prompt 의 confidence 로 표면화)
 */
import type { BlueprintOp } from "./ops.js";
import type { NodeRole, BlueprintNode } from "./types.js";

export interface OrchestratorResult {
  ops: BlueprintOp[];
  intent: string;
  confidence: number;
}

const ROLE_MAP: Record<string, NodeRole> = {
  feature: "feature", 기능: "feature",
  goal: "goal", 목표: "goal",
  persona: "persona", 사용자: "persona",
  metric: "metric", 지표: "metric",
  requirement: "requirement", 요구사항: "requirement",
  screen: "screen", 화면: "screen",
  component: "component", 컴포넌트: "component",
  "data-entity": "data-entity", 데이터: "data-entity",
};

export function orchestrate(userInput: string): OrchestratorResult {
  const trimmed = userInput.trim();

  // 1) Add Node
  const addMatch = trimmed.match(/(?:추가|add|create|생성)\s+([\w가-힣-]+)\s*:\s*([^,.\n]+)(?:,\s*(?:우선순위|priority)\s*([\w]+))?(?:,\s*(?:내용|desc)\s*([^,.\n]+))?/i);
  if (addMatch) {
    const rawRole = addMatch[1].toLowerCase().trim();
    const title = addMatch[2].trim();
    const priority = addMatch[3] ? (addMatch[3].trim().toUpperCase() as BlueprintNode["priority"]) : undefined;
    const body = addMatch[4] ? addMatch[4].trim() : undefined;
    const role = ROLE_MAP[rawRole] || "feature";
    const id = `n_claude_${Math.floor(Math.random() * 9000 + 1000)}`;
    const node: BlueprintNode = {
      id, role, title, status: "draft", priority, body,
      attrs: role === "feature" ? { acceptance_criteria: body || "" } : {},
    };
    return {
      intent: `새로운 ${role} 노드 "${title}" 추가 제안`,
      confidence: 0.9,
      ops: [
        { op: "add_node", node },
        { op: "add_edge", edge: { from: id, to: "n_root", type: "parent" } },
      ],
    };
  }

  // 2) Update Node (priority/status)
  const updateMatch = trimmed.match(/(?:변경|수정|change|update|patch)\s+([\w_]+)\s+(?:우선순위|상태|priority|status)(?:를|을)?\s+([\w_]+)/i);
  if (updateMatch) {
    const id = updateMatch[1].trim();
    const val = updateMatch[2].trim();
    const patch: Partial<BlueprintNode> = {};
    if (["P0", "P1", "P2"].includes(val.toUpperCase())) {
      patch.priority = val.toUpperCase() as BlueprintNode["priority"];
    } else if (["draft", "confirmed", "stub", "deferred"].includes(val.toLowerCase())) {
      patch.status = val.toLowerCase() as BlueprintNode["status"];
    }
    return {
      intent: `노드 ${id} 속성을 "${val}"로 수정 제안`,
      confidence: 0.9,
      ops: [{ op: "update_node", id, patch }],
    };
  }

  // 3) Delete Node
  const deleteMatch = trimmed.match(/(?:삭제|제거|delete|remove)\s+([\w_]+)/i);
  if (deleteMatch) {
    const id = deleteMatch[1].trim();
    return {
      intent: `노드 ${id} 제거 제안`,
      confidence: 0.9,
      ops: [{ op: "remove_node", id }],
    };
  }

  // Fallback — 파싱 실패
  return { intent: `사용자 지시 분석 중`, confidence: 0.3, ops: [] };
}
