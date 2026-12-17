import type { QwenCompatChunk } from "../types/wire.js";
import type { Normalizer } from "./normalize.js";
import { openAiCompatibleNormalizer } from "./normalize.js";

// 兼容模式 = OpenAI形状 + provider 标签缓一下。服用同一套适配器，不抄第二份
export function QwenCompatNormalizer(): Normalizer<QwenCompatChunk> {
	return openAiCompatibleNormalizer("qwen");
}
