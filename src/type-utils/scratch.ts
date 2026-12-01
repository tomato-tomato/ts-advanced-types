// 测试失败情形
type Equal<A, B> =
	(<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2
		? true
		: false;
type Expect<T extends true> = T;

// type ShouldFail = Expect<Equal<string, number>>;
type ShouldSuccess = Expect<Equal<string, string>>;

// 1-extends 藏住问题的版本
function badPick<T>(obj: T, keys: string[]): Partial<T> {
	const entries = keys.map((key) => [
		key,
		(obj as Record<string, unknown>)[key],
	]);
	return Object.fromEntries(entries) as Partial<T>;
}

badPick({ id: "evt_1", text: "hi" }, ["txt"]);
