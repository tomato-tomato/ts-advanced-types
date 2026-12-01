// §3 分布式条件类型：为什么联合类型会一项一项地过条件
//
// 待写：
//   StringsOnly        —— 只留字符串成员
//   StringsOnlyNoDist  —— 同上，但不分发（对联合只判断一次）
//   MyExclude          —— 从 T 里去掉能当作 U 的成员
//   MyNonNullable      —— 从 T 里去掉 null 与 undefined

export type StringsOnly<T> = T extends string ? T : never;

export type StringsOnlyNoDist<T> = [T] extends [string] ? T : never;

export type MyExclude<T, U> = T extends U ? never : T;

export type MyNonNullable<T> = T extends null | undefined ? never : T;

// type A = StringsOnly<string | number>;

// (string extends string ? string : never)
//   | (number extends string ? number : never)
// = string | never
// = string

// type B = StringsOnlyNoDist<string | number>;

// [string | number] extends [string] ? string | number : never
// = never
