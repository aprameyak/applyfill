import { beforeAll, describe, expect, it } from "vitest";

type Listener = (msg: unknown, sender: unknown, sendResponse: (r: unknown) => void) => boolean | void;

let onMessage: Listener;

beforeAll(async () => {
  const session = new Map<string, unknown>();
  (globalThis as unknown as { chrome: unknown }).chrome = {
    runtime: {
      onMessage: { addListener: (fn: Listener) => { onMessage = fn; } },
      onInstalled: { addListener: () => undefined },
    },
    commands: { onCommand: { addListener: () => undefined } },
    tabs: { onRemoved: { addListener: () => undefined } },
    storage: {
      session: {
        get: async (key: string) => ({ [key]: session.get(key) }),
        set: async (obj: Record<string, unknown>) => {
          for (const [k, v] of Object.entries(obj)) session.set(k, v);
        },
        remove: async (key: string) => { session.delete(key); },
      },
    },
  };
  await import("@/background/index");
});

function send(msg: unknown): Promise<{ ok: boolean; data?: unknown; error?: string }> {
  return new Promise((resolve) => {
    const keepAsync = onMessage(msg, {}, (r) => resolve(r as never));
    expect(keepAsync).toBe(true);
  });
}

describe("background message router", () => {
  it("returns an error reply instead of throwing for a null message", async () => {
    const reply = await send(null);
    expect(reply.ok).toBe(false);
    expect(typeof reply.error).toBe("string");
  });

  it("returns an ok reply with no data for a message with no type", async () => {
    const reply = await send({});
    expect(reply.ok).toBe(true);
    expect(reply.data).toBeUndefined();
  });

  it("returns an ok reply with no data for an unrecognized action type", async () => {
    const reply = await send({ type: "totally-made-up-action" });
    expect(reply.ok).toBe(true);
    expect(reply.data).toBeUndefined();
  });

  it("does not throw synchronously for a string instead of an object", async () => {
    expect(() => onMessage("not an object", {}, () => undefined)).not.toThrow();
  });

  it("handles report:get for a tab with no stored report", async () => {
    const reply = await send({ type: "report:get", tabId: 999 });
    expect(reply).toEqual({ ok: true, data: {} });
  });
});
