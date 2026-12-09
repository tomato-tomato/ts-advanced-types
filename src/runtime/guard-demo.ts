import { isUiEvent } from "../type-utils/guards.js";

const samples: unknown[] = [
	{ type: "text", text: "Hel" },
	{ type: "toolCall", name: "search", args: { q: "TS" } },
	{ type: "error", message: "rate limited", retryable: true },
	{ type: "done", reason: "stop" },
	{ type: "text" },
	{ type: "tool_call", name: "search" },
	null,
	"Hel",
];

for (const s of samples) {
	console.log(`${isUiEvent(s) ? "✔" : "✘"} ${JSON.stringify(s)}`);
}
