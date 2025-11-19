import { ReasoningModel } from "@appneural/agent-core";
import { RuntimeConfig, LlmProvider } from "../config/runtimeConfig.js";
import { OpenAiReasoningModel } from "../providers/openaiProvider.js";
import { AnthropicReasoningModel } from "../providers/anthropicProvider.js";
import { DeepseekReasoningModel } from "../providers/deepseekProvider.js";
import { loadRuntimeConfigFromEnv } from "../config/runtimeConfig.js";

export function createReasoningModel(config: RuntimeConfig): ReasoningModel {
	switch (config.provider) {
		case "openai":
			return new OpenAiReasoningModel(config);
		case "anthropic":
			return new AnthropicReasoningModel(config);
		case "deepseek":
			return new DeepseekReasoningModel(config);
		default:
			throw new Error(`Unsupported LLM provider: ${config.provider}`);
	}
}

export function createReasoningModelFromEnv(
	overrides?: Partial<RuntimeConfig>
): ReasoningModel {
	const config = loadRuntimeConfigFromEnv(overrides);
	return createReasoningModel(config);
}
