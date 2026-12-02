import { handle } from "../types/ui-event.js";
import type { UiEvent } from "../types/ui-event.js";

const events: UiEvent[] = [
	{ type: "text", text: "Hel" },
	{ type: "toolCall", name: "search", args: { q: "TS" } },
	{ type: "error", message: "rate limited", retryable: true },
	{ type: "done", reason: "stop" },
];

for (const evt of events) {
	console.log(handle(evt));
}
