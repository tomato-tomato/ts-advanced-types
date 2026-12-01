// §1 泛型不是占位符：extends 决定谁能进来、谁被推断成什么
//
// 待写：
//   pick    —— 从对象里挑出指定键，返回只含这些键的新对象
//   pluck   —— 从对象数组里取出某个键的值，返回数组
//   Box     —— 带约束与默认值的类型参数；另导出 DefaultBox、EventBox 两个实例
export function pick<T, K extends keyof T>(
	obj: T,
	keys: readonly K[],
): Pick<T, K> {
	const result = {} as Pick<T, K>;
	for (const key of keys) {
		result[key] = obj[key];
	}
	return result;
}

export function pluck<T, K extends keyof T>(
	items: readonly T[],
	key: K,
): T[K][] {
	return items.map((item) => item[key]);
}

export type Box<T extends string = "default"> = { value: T };

export type DefaultBox = Box;
export type EventBox = Box<"event">;
