import test from "node:test";
import assert from "node:assert/strict";
import { pick } from "../type-utils/generics.js";

test("pick 只保留指定键", () => {
  const chunk = { id: "chatcmpl-1", object: "chat.completion.chunk", text: "Hel" };
  assert.deepEqual(pick(chunk, ["id", "text"]), { id: "chatcmpl-1", text: "Hel" });
});
