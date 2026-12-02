import type { Equal, Expect } from "../type-utils/assert.js";
import { pick, pluck } from "../type-utils/generics.js";
import type { DefaultBox, EventBox } from "../type-utils/generics.js";
import type {
	ElementType,
	FirstArg,
	UnwrapPromise,
} from "../type-utils/conditional.js";
import type {
	MyExclude,
	MyNonNullable,
	StringsOnly,
	StringsOnlyNoDist,
} from "../type-utils/distributive.js";
import type {
	MyAwaited,
	MyParameters,
	MyReturnType,
} from "../type-utils/builtins.js";

type F = (id: string, retries: number) => Promise<boolean>;

const picked = pick({ id: "evt_1", type: "text", text: "hi" }, ["id", "text"]);
const texts = pluck(
	[
		{ id: 1, text: "a" },
		{ id: 2, text: "b" },
	],
	"text",
);

type cases = [
	Expect<Equal<FirstArg<F>, string>>,
	Expect<Equal<ElementType<readonly (string | number)[]>, string | number>>,
	Expect<Equal<UnwrapPromise<Promise<number>>, number>>,
	Expect<Equal<StringsOnly<string | number>, string>>,
	Expect<Equal<StringsOnlyNoDist<string | number>, never>>,
	Expect<Equal<MyExclude<"a" | "b" | "c", "a">, "b" | "c">>,
	Expect<Equal<MyNonNullable<string | null | undefined>, string>>,
	Expect<Equal<MyParameters<F>, [id: string, retries: number]>>,
	Expect<Equal<MyParameters<F>, Parameters<F>>>,
	Expect<Equal<MyReturnType<F>, Promise<boolean>>>,
	Expect<Equal<MyReturnType<F>, ReturnType<F>>>,
	Expect<Equal<MyAwaited<Promise<Promise<number>>>, number>>,
	Expect<Equal<MyAwaited<Promise<number>>, Awaited<Promise<number>>>>,
	Expect<Equal<typeof picked, { id: string; text: string }>>,
	Expect<Equal<typeof texts, string[]>>,
	Expect<Equal<DefaultBox, { value: "default" }>>,
	Expect<Equal<EventBox, { value: "event" }>>,
];

// @ts-expect-error：不存在的键不能传给 pick
pick({ id: "evt_1" }, ["missing"]);
