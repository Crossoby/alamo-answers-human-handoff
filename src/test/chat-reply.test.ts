import { describe, expect, it } from "vitest";

import { parseAssistantReply } from "@/lib/chat/reply";

describe("parseAssistantReply", () => {
  it("keeps only sources that exist, so invented ones are never shown", () => {
    const raw = JSON.stringify({ answer: "Entra a Mis pedidos.", sources: ["S1", "S9", "Blog"], handoff: false });

    expect(parseAssistantReply(raw, ["S1", "S2"])).toEqual({
      answer: "Entra a Mis pedidos.",
      sourceKeys: ["S1"],
      handoff: false,
    });
  });

  it("marks the reply for human attention when the model derives it", () => {
    const raw = '```json\n{"answer": "Un asesor debe revisarlo.", "sources": [], "handoff": true}\n```';

    expect(parseAssistantReply(raw, ["S1"])).toEqual({
      answer: "Un asesor debe revisarlo.",
      sourceKeys: [],
      handoff: true,
    });
  });

  it("cites nothing when the reply is not in the agreed format", () => {
    expect(parseAssistantReply("Según la fuente S1, sí.", ["S1"])).toEqual({
      answer: "Según la fuente S1, sí.",
      sourceKeys: [],
      handoff: false,
    });
  });

  it("returns null when there is no answer text", () => {
    expect(parseAssistantReply("  ", ["S1"])).toBeNull();
    expect(parseAssistantReply('{"answer": ""}', ["S1"])).toBeNull();
  });
});
