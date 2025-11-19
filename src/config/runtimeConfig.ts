// Central runtime configuration for reasoning models

export type LlmProvider = "openai" | "anthropic" | "deepseek";

export interface RuntimeConfig {
	provider: LlmProvider;
	model: string;
	apiKey?: string;
	baseUrl?: string;
	maxRetries?: number;
	timeoutMs?: number;
	logRequests?: boolean;
}

function parseNumber(val: unknown, fallback: number): number {
	if (typeof val === "number" && !isNaN(val)) return val;
	if (typeof val === "string") {
		const n = Number(val);
		if (!isNaN(n)) return n;
	}
	return fallback;
}

function parseBoolean(val: unknown, fallback: boolean): boolean {
	if (typeof val === "boolean") return val;
	if (typeof val === "string") {
		const s = val.trim().toLowerCase();
		if (s === "true" || s === "1") return true;
		if (s === "false" || s === "0") return false;
	}
	return fallback;
}

function parseProvider(val: unknown, fallback: LlmProvider): LlmProvider {
	if (val === "openai" || val === "anthropic" || val === "deepseek") {
		return val;
	}
	return fallback;
}

export function loadRuntimeConfigFromEnv(
	overrides?: Partial<RuntimeConfig>
): RuntimeConfig {
	const env = typeof process !== "undefined" ? process.env : {};
	const provider = parseProvider(
		env.APPNEURAL_LLM_PROVIDER,
		"openai"
	);
	const model = (env.APPNEURAL_LLM_MODEL as string) || "gpt-4.1-mini";
	const apiKey = env.APPNEURAL_LLM_API_KEY as string | undefined;
	const baseUrl = env.APPNEURAL_LLM_BASE_URL as string | undefined;
	const maxRetries = parseNumber(env.APPNEURAL_LLM_MAX_RETRIES, 2);
	const timeoutMs = parseNumber(env.APPNEURAL_LLM_TIMEOUT_MS, 60000);
	const logRequests = parseBoolean(env.APPNEURAL_LLM_LOG_REQUESTS, false);

	const baseConfig: RuntimeConfig = {
		provider,
		model,
		apiKey,
		baseUrl,
		maxRetries,
		timeoutMs,
		logRequests,
	};

	return { ...baseConfig, ...(overrides || {}) };
}
