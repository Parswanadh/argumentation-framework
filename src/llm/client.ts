/**
 * LLM Client - Unified interface for Anthropic and OpenAI APIs
 */

import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";
import type {
  LLMConfig,
  DebateRole,
} from "../debate/types.js";

// ============================================================================
// TYPES
// ============================================================================

export interface Message {
  role: "user" | "assistant";
  content: string;
}

export interface LLMResponse {
  content: string;
  model: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

export interface StreamCallback {
  (chunk: string): void;
}

// ============================================================================
// CLIENT CLASS
// ============================================================================

export class LLMClient {
  private anthropic?: Anthropic;
  private openai?: OpenAI;
  private config: LLMConfig;

  constructor(config: LLMConfig) {
    this.config = config;

    if (config.provider === "anthropic") {
      this.anthropic = new Anthropic({
        apiKey: config.apiKey || process.env.ANTHROPIC_API_KEY,
      });
    } else {
      this.openai = new OpenAI({
        apiKey: config.apiKey || process.env.OPENAI_API_KEY,
      });
    }
  }

  /**
   * Generate a completion
   */
  async complete(params: {
    messages: Message[];
    systemPrompt?: string;
    temperature?: number;
    maxTokens?: number;
    streamCallback?: StreamCallback;
  }): Promise<LLMResponse> {
    const {
      messages,
      systemPrompt,
      temperature = this.config.temperature ?? 0.7,
      maxTokens = this.config.maxTokens ?? 4096,
      streamCallback,
    } = params;

    if (this.config.provider === "anthropic") {
      return this.completeAnthropic({
        messages,
        systemPrompt,
        temperature,
        maxTokens,
        streamCallback,
      });
    } else {
      return this.completeOpenAI({
        messages,
        systemPrompt,
        temperature,
        maxTokens,
        streamCallback,
      });
    }
  }

  /**
   * Generate a completion with JSON response
   */
  async completeJSON<T>(params: {
    messages: Message[];
    systemPrompt?: string;
    temperature?: number;
    maxTokens?: number;
  }): Promise<T> {
    const response = await this.complete({
      ...params,
      messages: [
        ...params.messages,
        {
          role: "user",
          content: params.messages[params.messages.length - 1].content + "\n\nRespond with valid JSON only.",
        },
      ],
    });

    try {
      return JSON.parse(response.content) as T;
    } catch (e) {
      throw new Error(`Failed to parse JSON response: ${response.content}`);
    }
  }

  // ========================================================================
  // PRIVATE METHODS
  // ========================================================================

  private async completeAnthropic(params: {
    messages: Message[];
    systemPrompt?: string;
    temperature: number;
    maxTokens: number;
    streamCallback?: StreamCallback;
  }): Promise<LLMResponse> {
    if (!this.anthropic) {
      throw new Error("Anthropic client not initialized");
    }

    const { messages, systemPrompt, temperature, maxTokens, streamCallback } = params;

    // Convert messages to Anthropic format
    const anthropicMessages: Array<
      { role: "user" | "assistant"; content: string }
    > = messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    if (streamCallback) {
      const stream = await this.anthropic.messages.stream({
        model: this.config.model ?? "claude-3-5-sonnet-20241022",
        max_tokens: maxTokens,
        temperature,
        system: systemPrompt,
        messages: anthropicMessages,
      });

      let fullContent = "";

      for await (const event of stream) {
        if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
          const text = event.delta.text;
          fullContent += text;
          streamCallback(text);
        }
      }

      return {
        content: fullContent,
        model: this.config.model ?? "claude-3-5-sonnet-20241022",
      };
    }

    const response = await this.anthropic.messages.create({
      model: this.config.model ?? "claude-3-5-sonnet-20241022",
      max_tokens: maxTokens,
      temperature,
      system: systemPrompt,
      messages: anthropicMessages,
    });

    let content = "";
    for (const block of response.content) {
      if (block.type === "text") {
        content += block.text;
      }
    }

    return {
      content,
      model: response.model,
      usage: {
        promptTokens: response.usage.input_tokens,
        completionTokens: response.usage.output_tokens,
        totalTokens: response.usage.input_tokens + response.usage.output_tokens,
      },
    };
  }

  private async completeOpenAI(params: {
    messages: Message[];
    systemPrompt?: string;
    temperature: number;
    maxTokens: number;
    streamCallback?: StreamCallback;
  }): Promise<LLMResponse> {
    if (!this.openai) {
      throw new Error("OpenAI client not initialized");
    }

    const { messages, systemPrompt, temperature, maxTokens, streamCallback } = params;

    // Convert messages to OpenAI format
    const openaiMessages: Array<
      { role: "system" | "user" | "assistant"; content: string }
    > = [];

    if (systemPrompt) {
      openaiMessages.push({ role: "system", content: systemPrompt });
    }

    for (const m of messages) {
      openaiMessages.push({ role: m.role, content: m.content });
    }

    if (streamCallback) {
      const stream = await this.openai.chat.completions.create({
        model: this.config.model ?? "gpt-4o",
        messages: openaiMessages,
        temperature,
        max_tokens: maxTokens,
        stream: true,
      });

      let fullContent = "";

      for await (const chunk of stream) {
        const delta = chunk.choices[0]?.delta?.content;
        if (delta) {
          fullContent += delta;
          streamCallback(delta);
        }
      }

      return {
        content: fullContent,
        model: this.config.model ?? "gpt-4o",
      };
    }

    const response = await this.openai.chat.completions.create({
      model: this.config.model ?? "gpt-4o",
      messages: openaiMessages,
      temperature,
      max_tokens: maxTokens,
    });

    const content = response.choices[0]?.message?.content ?? "";

    return {
      content,
      model: response.model,
      usage: {
        promptTokens: response.usage?.prompt_tokens ?? 0,
        completionTokens: response.usage?.completion_tokens ?? 0,
        totalTokens: response.usage?.total_tokens ?? 0,
      },
    };
  }
}

// ============================================================================
// FACTORY
// ============================================================================

let defaultClient: LLMClient | null = null;

export function createLLMClient(config: LLMConfig): LLMClient {
  return new LLMClient(config);
}

export function getDefaultClient(): LLMClient {
  if (!defaultClient) {
    const provider = (process.env.LLM_PROVIDER as "anthropic" | "openai") ?? "anthropic";
    defaultClient = new LLMClient({ provider });
  }
  return defaultClient;
}

export function setDefaultClient(client: LLMClient): void {
  defaultClient = client;
}
