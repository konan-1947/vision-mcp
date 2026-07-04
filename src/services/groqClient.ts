import Groq from "groq-sdk";
import type { VisionCallOptions } from "../types.js";

const VISION_MODEL = "meta-llama/llama-4-scout-17b-16e-instruct";
const DEFAULT_MAX_TOKENS = 1024;
const REQUEST_TIMEOUT_MS = 45_000;

let client: Groq | null = null;

function getClient(): Groq {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GROQ_API_KEY environment variable is not set. Configure it in your MCP client's server env."
    );
  }
  if (!client) {
    client = new Groq({ apiKey, timeout: REQUEST_TIMEOUT_MS });
  }
  return client;
}

export async function runVisionPrompt(opts: VisionCallOptions): Promise<string> {
  const groq = getClient();
  const dataUrl = `data:${opts.image.mimeType};base64,${opts.image.buffer.toString("base64")}`;

  try {
    const completion = await groq.chat.completions.create({
      model: VISION_MODEL,
      max_tokens: opts.maxTokens ?? DEFAULT_MAX_TOKENS,
      messages: [
        { role: "system", content: opts.systemPrompt },
        {
          role: "user",
          content: [
            { type: "text", text: opts.userText },
            { type: "image_url", image_url: { url: dataUrl } },
          ],
        },
      ],
    });

    const text = completion.choices[0]?.message?.content;
    if (!text) {
      throw new Error("Groq returned an empty response.");
    }
    return text;
  } catch (err) {
    throw toSafeError(err);
  }
}

// Only status/name/message are ever surfaced — never the raw error object or
// headers, which could echo request details. sanitize() is a belt-and-suspenders
// scrub in case a message ever contains the literal API key value.
function toSafeError(err: unknown): Error {
  if (err instanceof Groq.APIError) {
    return new Error(`Groq API error (${err.status ?? "?"} ${err.name}): ${sanitize(err.message)}`);
  }
  if (err instanceof Error) {
    return new Error(sanitize(err.message));
  }
  return new Error("Unknown error calling Groq.");
}

function sanitize(message: string): string {
  const key = process.env.GROQ_API_KEY;
  return key ? message.split(key).join("[REDACTED]") : message;
}
