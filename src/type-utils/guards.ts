import { assertNever } from "../types/ui-event.js";
import type { EventName, UiEvent } from "../types/ui-event.js";

export const EVENT_NAMES = [
	"text",
	"toolCall",
	"error",
	"done",
	"reasoning",
] as const;

export function isEventName(x: unknown): x is EventName {
	if (typeof x !== "string") return false;
	return EVENT_NAMES.some((name) => name === x);
}

export function isUiEvent(x: unknown): x is UiEvent {
	if (typeof x !== "object" || x === null) return false;

	const rec = x as Record<string, unknown>;
	if (!isEventName(rec.type)) return false;

	switch (rec.type) {
		case "text":
			return typeof rec.text === "string";
		case "toolCall":
			return (
				typeof rec.name === "string" &&
				typeof rec.args === "object" &&
				rec.args !== null
			);
		case "error":
			return (
				typeof rec.message === "string" && typeof rec.retryable === "boolean"
			);
		case "done":
			return (
				rec.reason === "stop" ||
				rec.reason === "length" ||
				rec.reason === "abort"
			);
		case "reasoning":
			return rec.text === "string";
		default:
			return assertNever(rec.type);
	}
}

export function assertIsUiEvent(x: unknown): asserts x is UiEvent {
	if (!isUiEvent(x)) {
		throw new TypeError(`不是 UiEvent: ${JSON.stringify(x)}`);
	}
}
