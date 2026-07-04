import { stat, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileTypeFromBuffer } from "file-type";
import type { ValidatedImage } from "../types.js";

const ALLOWED_EXTENSIONS = new Set(["png", "jpg", "jpeg", "gif", "webp", "bmp"]);
const ALLOWED_MIMES = new Set([
  "image/png",
  "image/jpeg",
  "image/gif",
  "image/webp",
  "image/bmp",
  "image/x-ms-bmp",
]);

// Local safety cap before we even read the file into memory.
const MAX_LOCAL_FILE_BYTES = 20 * 1024 * 1024;

// Groq's real limit for inline base64 images is 4MB (much tighter than the
// 20MB limit that applies only to hosted image URLs). We always send base64,
// so this is the cap that actually matters for the API call to succeed.
const MAX_GROQ_BASE64_BYTES = 4 * 1024 * 1024;

export class ImageValidationError extends Error {
  code: string;

  constructor(message: string, code: string) {
    super(message);
    this.code = code;
  }
}

export async function validateImageBuffer(buffer: Buffer): Promise<ValidatedImage> {
  const detected = await fileTypeFromBuffer(buffer);
  if (!detected || !ALLOWED_MIMES.has(detected.mime)) {
    throw new ImageValidationError(
      `File content does not match a supported image format (detected: ${detected?.mime ?? "unknown"}). ` +
        `The extension alone is not trusted.`,
      "MAGIC_BYTE_MISMATCH"
    );
  }

  const estimatedBase64Bytes = Math.ceil(buffer.length / 3) * 4;
  if (estimatedBase64Bytes > MAX_GROQ_BASE64_BYTES) {
    throw new ImageValidationError(
      `Image is too large to send to the vision model (${(buffer.length / 1024 / 1024).toFixed(1)}MB raw, ` +
        `encodes to ~${(estimatedBase64Bytes / 1024 / 1024).toFixed(1)}MB base64; Groq's inline-image limit is 4MB base64). ` +
        `Please resize/compress the image to under ~3MB and try again.`,
      "IMAGE_TOO_LARGE_FOR_MODEL"
    );
  }

  return {
    buffer,
    mimeType: detected.mime,
    extension: detected.ext,
    sizeBytes: buffer.length,
  };
}

export async function validateAndReadImage(imagePath: string): Promise<ValidatedImage> {
  const absPath = resolve(process.cwd(), imagePath);

  const ext = absPath.split(".").pop()?.toLowerCase() ?? "";
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    throw new ImageValidationError(
      `Unsupported file extension ".${ext}". Allowed: png, jpg, jpeg, gif, webp, bmp.`,
      "UNSUPPORTED_EXTENSION"
    );
  }

  let stats;
  try {
    stats = await stat(absPath);
  } catch {
    throw new ImageValidationError(`File not found: ${imagePath}`, "FILE_NOT_FOUND");
  }
  if (!stats.isFile()) {
    throw new ImageValidationError(`Not a regular file: ${imagePath}`, "NOT_A_FILE");
  }
  if (stats.size > MAX_LOCAL_FILE_BYTES) {
    throw new ImageValidationError(
      `Image is ${(stats.size / 1024 / 1024).toFixed(1)}MB, which exceeds the 20MB limit.`,
      "FILE_TOO_LARGE"
    );
  }

  const buffer = await readFile(absPath);
  return validateImageBuffer(buffer);
}
