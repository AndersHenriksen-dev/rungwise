import { type AnswerEvent, answerEventSchema } from "@rungwise/schema";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { PulledEvent, SyncRemote } from "./sync";

const TABLE = "answer_events";
const COLUMNS =
  "seq, id, question_id, node_id, depth, format, context, checkpoint_id, correct, answered_at, device_id, response";

/** A row of `answer_events` as PostgREST returns it. Parsed here, at the network edge, before anything uses it. */
const remoteRowSchema = z.object({
  seq: z.number().int().positive(),
  id: z.string(),
  question_id: z.string(),
  node_id: z.string(),
  depth: z.string(),
  format: z.string(),
  context: z.string(),
  checkpoint_id: z.string().nullable(),
  correct: z.boolean(),
  answered_at: z.string(),
  device_id: z.string(),
  response: z.unknown(),
});

/** Map an event to its `answer_events` columns. `user_id` is left to the column default, `auth.uid()`. */
export function toRemoteRow(event: AnswerEvent): Record<string, unknown> {
  return {
    id: event.id,
    question_id: event.questionId,
    node_id: event.nodeId,
    depth: event.depth,
    format: event.format,
    context: event.context,
    checkpoint_id: event.checkpointId ?? null,
    correct: event.correct,
    answered_at: event.answeredAt,
    device_id: event.deviceId,
    response: event.response ?? null,
  };
}

/** Parse one server row into a `PulledEvent`, checking it against the shared `AnswerEvent` schema. */
export function fromRemoteRow(raw: unknown): PulledEvent {
  const row = remoteRowSchema.parse(raw);
  const event = answerEventSchema.parse({
    id: row.id,
    questionId: row.question_id,
    nodeId: row.node_id,
    depth: row.depth,
    format: row.format,
    context: row.context,
    ...(row.checkpoint_id === null ? {} : { checkpointId: row.checkpoint_id }),
    correct: row.correct,
    answeredAt: row.answered_at,
    deviceId: row.device_id,
    ...(row.response === null || row.response === undefined ? {} : { response: row.response }),
  });
  return { seq: row.seq, event };
}

/**
 * The sync remote backed by the `answer_events` table in Supabase. Row-level security limits both calls to the
 * signed-in user's rows, so the client never filters by user itself.
 */
export function supabaseRemote(client: SupabaseClient): SyncRemote {
  return {
    async push(events) {
      const { error } = await client
        .from(TABLE)
        .upsert(events.map(toRemoteRow), { onConflict: "id", ignoreDuplicates: true });
      if (error) throw new Error(`Push failed: ${error.message}`);
    },
    async pullAfter(afterSeq, limit) {
      const { data, error } = await client
        .from(TABLE)
        .select(COLUMNS)
        .gt("seq", afterSeq)
        .order("seq", { ascending: true })
        .limit(limit);
      if (error) throw new Error(`Pull failed: ${error.message}`);
      return (data ?? []).map(fromRemoteRow);
    },
  };
}
