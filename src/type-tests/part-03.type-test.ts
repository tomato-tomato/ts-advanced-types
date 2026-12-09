import type { Equal, Expect } from "../type-utils/assert.js";
import {
	EVENT_NAMES,
	assertIsUiEvent,
	isUiEvent,
} from "../type-utils/guards.js";
import type { EventName, UiEvent } from "../types/ui-event.js";
import type { IsAny, IsNever, IsUnknown } from "../type-utils/special.js";
import type { UnionToIntersection } from "../type-utils/variance.js";

type specials = [
	Expect<Equal<IsAny<any>, true>>,
	Expect<Equal<IsAny<unknown>, false>>,
	Expect<Equal<IsAny<string>, false>>,
	Expect<Equal<IsNever<never>, true>>,
	Expect<Equal<IsNever<string>, false>>,
	Expect<Equal<IsUnknown<unknown>, true>>,
	Expect<Equal<IsUnknown<any>, false>>,
	Expect<Equal<IsUnknown<string>, false>>,
	Expect<Equal<UnionToIntersection<{ a: 1 } | { b: 2 }>, { a: 1 } & { b: 2 }>>,
];

type cases = [
	// 运行时名单必须和类型对其
	Expect<Equal<(typeof EVENT_NAMES)[number], EventName>>,
];

declare const raw: unknown;

// 谓词：if 分支里收窄
if (isUiEvent(raw)) {
	const narrowed: EventName = raw.type;
	void narrowed;
}

// 断言函数：调用之后直接收窄
assertIsUiEvent(raw);
const afterAssert: UiEvent = raw;
void afterAssert;

// @ts-expect-error unknown 不能直接赋给 string
const bad: string = raw;
void bad;

const looseAssert = (x: unknown): asserts x is UiEvent => {
	if (!isUiEvent(x)) throw new TypeError("不是 UiEvent");
};

// @ts-expect-error 断言函数必须能被"看见"类型：这里报 TS2775
looseAssert(raw);

const typedAssert: (x: unknown) => asserts x is UiEvent = (x) => {
	if (!isUiEvent(x)) throw new TypeError("不是 UiEvent");
};
typedAssert(raw);
const afterTyped: UiEvent = raw;
void afterTyped;
