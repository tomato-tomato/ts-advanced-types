export { pick, pluck } from "./generics.js";
export type { Box, DefaultBox, EventBox } from "./generics.js";

export type { Equal, Expect } from "./assert.js";

export type { FirstArg, ElementType, UnwrapPromise } from "./conditional.js";

export type {
	StringsOnly,
	StringsOnlyNoDist,
	MyExclude,
	MyNonNullable,
} from "./distributive.js";

export type { MyParameters, MyReturnType, MyAwaited } from "./builtins.js";

export type { DeepPartial, PickByValue, Mutable } from "./mapped.js";

export type {
	PascalCase,
	Handler,
	EventHandlers,
	RouteParams,
	RouteHandlers,
} from "./template.js";

export { handle, assertNever } from "../types/ui-event.js";
export type { EventMap, EventName, UiEvent } from "../types/ui-event.js";

export {
	EVENT_NAMES,
	assertIsUiEvent,
	isEventName,
	isUiEvent,
} from "./guards.js";

export type { UnionToIntersection } from "./variance.js";

export type { IsAny, IsNever, IsUnknown } from "./special.js";

export type {
	AnthropicEvent,
	DashScopeChunk,
	DeepSeekChunk,
	OllamaChunk,
	OpenAiChunk,
	Provider,
	QwenCompatChunk,
	RawByProvider,
} from "../types/wire.js";

export {
	STREAM_EVENT_NAMES,
	isStreamEventName,
} from "../types/stream-event.js";
export type {
	FinishReason,
	StreamEvent,
	StreamEventMap,
	StreamEventName,
} from "../types/stream-event.js";

export {
	anthropicNormalizer,
	ollamaNormalizer,
	openAiCompatibleNormalizer,
	openAiNormalizer,
} from "./normalize.js";
export type { Normalizer, OpenAiCompatibleProvider } from "./normalize.js";

export { deepseekNormalizer } from "./normalize-deepseek.js";
export { qwenCompatNormalizer } from "./normalize-qwen-compat.js";
export { dashScopeNormalizer } from "./normalize-qwen-native.js";
export { cumulativeToDelta } from "./normalize-cumulative.js";

export { ParseError, parseChunk } from "./parse-chunk.js";
