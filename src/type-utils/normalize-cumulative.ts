import type { DashScopeChunk } from "../types/wire.js";
import type { Normalizer } from "./normalize.js";

// 针对 incremental_output: false 时的，累计输出处理
// 把「累计输出」的块流改写成「增量输出」的块流：记住上一块看到的全文，算差量。
// 一个流一个实例；包装在已有适配器外面，不重写第二套归一化逻辑。
export function cumulativeToDelta(
	makeInner: () => Normalizer<DashScopeChunk>,
): Normalizer<DashScopeChunk> {
	const inner = makeInner();
	let lastText = "";
	return (chunk) => {
		const choice = chunk.output.choices[0];
		const full = choice.message.content;
		// 正常情况下新文本是旧文本的前缀追加：不是的话（重排/截断）退回整段，不丢内容
		const delta = full.startsWith(lastText)
			? full.slice(lastText.length)
			: full;
		lastText = full;
		const rewritten: DashScopeChunk = {
			...chunk,
			output: {
				...chunk.output,
				choices: [
					{ ...choice, message: { ...choice.message, content: delta } },
				],
			},
		};
		return inner(rewritten);
	};
}
