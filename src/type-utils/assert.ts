// 类型层的“相等”断言。先把它当工具用；§2 讲条件类型、Part 3 讲函数型变后再回来看。
export type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;

// Expect<T> 要求 T 恰好是 true；false 会让 tsc 报 TS2344。
export type Expect<T extends true> = T;
