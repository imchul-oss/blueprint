import { z } from "zod";
import type { BlueprintOp } from "./ops.js";

/**
 * LLM/API 생성 ops 검증용 Zod 스키마 — MCP(propose_update)와 HTTP(/proposals) 양쪽 주입점이 공유.
 * 런타임 타입 가드 + 유용한 오류 메시지로 LLM 자기보정을 돕는다.
 */
const NodeBase = z.object({
  id: z.string().min(1, "node.id 필수"),
  role: z.string().min(1, "node.role 필수"),
  title: z.string().min(1, "node.title 필수"),
  status: z.enum(["draft", "confirmed", "stub", "deferred"]),
}).passthrough();

const EdgeBase = z.object({
  from: z.string().min(1, "edge.from 필수"),
  to: z.string().min(1, "edge.to 필수"),
  type: z.string().min(1, "edge.type 필수"),
}).passthrough();

export const OpSchema = z.discriminatedUnion("op", [
  z.object({ op: z.literal("add_node"), node: NodeBase }),
  z.object({ op: z.literal("update_node"), id: z.string().min(1), patch: z.record(z.unknown()) }),
  z.object({ op: z.literal("remove_node"), id: z.string().min(1) }),
  z.object({ op: z.literal("add_edge"), edge: EdgeBase }),
  z.object({ op: z.literal("remove_edge"), edge: EdgeBase }),
]);

export const OpsArraySchema = z.array(OpSchema).min(1, "ops 배열이 비어있습니다").max(200, "ops 최대 200개");

/** ops 직렬화 문자열/객체의 최대 크기(바이트). 초과 시 조기 거부. */
export const MAX_OPS_BYTES = 500_000;

export interface ValidateOk { ok: true; ops: BlueprintOp[]; }
export interface ValidateErr { ok: false; message: string; }

const EXAMPLE =
  '예시: [{"op":"add_node","node":{"id":"n_x","role":"feature","title":"...","status":"draft"}},' +
  '{"op":"add_edge","edge":{"from":"n_x","to":"n_root","type":"parent"}}]';

/**
 * 이미 파싱된 ops(배열/임의값)를 검증. HTTP 엔드포인트처럼 express.json 이 파싱한 경우 사용.
 */
export function validateOps(raw: unknown): ValidateOk | ValidateErr {
  const result = OpsArraySchema.safeParse(raw);
  if (!result.success) {
    const issues = result.error.issues.slice(0, 5).map((i) => `  [${i.path.join(".")}] ${i.message}`).join("\n");
    return { ok: false, message: `ops 구조 오류 (${result.error.issues.length}건):\n${issues}\n${EXAMPLE}` };
  }
  return { ok: true, ops: result.data as BlueprintOp[] };
}

/**
 * JSON 문자열 형태의 ops 를 파싱+검증. MCP propose_update 처럼 문자열로 받는 경우 사용.
 */
export function parseAndValidateOps(opsStr: string): ValidateOk | ValidateErr {
  if (opsStr.length > MAX_OPS_BYTES) {
    return { ok: false, message: `ops 문자열이 너무 큽니다 (500KB 제한). 제안을 더 작은 단위로 나눠 주세요.` };
  }
  let raw: unknown;
  try {
    raw = JSON.parse(opsStr);
  } catch {
    return { ok: false, message: `ops 가 유효한 JSON 배열이 아닙니다.\n${EXAMPLE}` };
  }
  return validateOps(raw);
}
