import fetch from "node-fetch";
import {
	ReasoningModel,
	Message,
	ToolCall,
	ToolDefinition,
} from "@appneural/agent-core";
import { RuntimeConfig } from "../config/runtimeConfig.js";
import { toProviderMessages } from "../utils/messageMapper.js";

export class DeepseekReasoningModel implements ReasoningModel {
	private config: RuntimeConfig;

	constructor(config: RuntimeConfig) {
		this.config = config;
	}

	async step(input: {
		messages: Message[];
		tools: ToolDefinition[];
		goal: string;
	}): Promise<{
		messagesToAppend: Message[];
		toolCall?: ToolCall;
		done: boolean;
	}> {
		const baseUrl = this.config.baseUrl || "https://api.deepseek.com";
		const url = `${baseUrl}/chat/completions`;
		const apiKey = this.config.apiKey || process.env.DEEPSEEK_API_KEY;
		const providerMessages = toProviderMessages(input.messages);

		const body = {
			model: this.config.model,
			messages: providerMessages,
			stream: false,
		};

		try {
			const res = await fetch(url, {
				method: "POST",
				headers: {
					"Authorization": `Bearer ${apiKey}`,
					"Content-Type": "application/json",
				},
				body: JSON.stringify(body),
			});

			if (!res.ok) {
				const snippet = await res.text();
				throw new Error(
					`[DeepseekReasoningModel] HTTP ${res.status}: ${snippet.slice(0, 200)}`
				);
			}

			const json = await res.json();
			const text = json.choices?.[0]?.message?.content || "";
			const messagesToAppend: Message[] = [
				{
					role: "assistant",
					content: text,
				},
			];

			return {
				messagesToAppend,
				toolCall: undefined,
				done: true,
			};
		} catch (err: any) {
			throw new Error(`[DeepseekReasoningModel] Error: ${err?.message || err}`);
		}
	}
}
