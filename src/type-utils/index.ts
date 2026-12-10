// 4.1 把工具接起来：四个模块都写完之后，在这里汇总导出。
//
// 待写：从 generics / assert / conditional / distributive / builtins 重新导出。
// 注意 export 与 export type 的分工：pick、pluck 是值，其余是类型。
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
	OllamaChunk,
	OpenAiChunk,
	Provider,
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
	openAiNormalizer,
} from "./normalize.js";
export type { Normalizer } from "./normalize.js";

export { ParseError, parseChunk } from "./parse-chunk.js";
