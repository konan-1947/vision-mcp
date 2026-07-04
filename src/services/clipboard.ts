import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileP = promisify(execFile);

// Comfortably above the file-based 20MB stat cap, since clipboard content
// can't be stat()'d before reading — this is the hard ceiling that bounds
// memory use before validateImageBuffer's 4MB-base64 check even runs.
const MAX_CLIPBOARD_BYTES = 25 * 1024 * 1024;

export class ClipboardError extends Error {
  code: string;

  constructor(message: string, code: string) {
    super(message);
    this.code = code;
  }
}

interface ExecError extends Error {
  code?: string | number;
  stdout?: string | Buffer;
  stderr?: string | Buffer;
}

function isEnoent(err: unknown): boolean {
  return typeof err === "object" && err !== null && (err as ExecError).code === "ENOENT";
}

function isMaxBufferExceeded(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    (err as ExecError).code === "ERR_CHILD_PROCESS_STDIO_MAXBUFFER"
  );
}

function throwClassified(err: unknown, noToolMessage: string): never {
  if (isEnoent(err)) {
    throw new ClipboardError(noToolMessage, "NO_TOOL");
  }
  if (isMaxBufferExceeded(err)) {
    throw new ClipboardError(
      `Clipboard image exceeds the ${MAX_CLIPBOARD_BYTES / 1024 / 1024}MB size limit. Copy a smaller image and try again.`,
      "CLIPBOARD_IMAGE_TOO_LARGE"
    );
  }
  throw new ClipboardError("No image found on the clipboard.", "NO_IMAGE");
}

export async function readClipboardImage(): Promise<Buffer> {
  switch (process.platform) {
    case "darwin":
      return readMac();
    case "linux":
      return readLinux();
    case "win32":
      return readWindows();
    default:
      throw new ClipboardError(
        `Clipboard image reading is not supported on this platform (${process.platform}).`,
        "UNSUPPORTED_PLATFORM"
      );
  }
}

async function readMac(): Promise<Buffer> {
  try {
    const { stdout } = await execFileP("pngpaste", ["-"], {
      encoding: "buffer",
      maxBuffer: MAX_CLIPBOARD_BYTES,
    });
    return stdout as unknown as Buffer;
  } catch (err) {
    throwClassified(err, "pngpaste not found — install it with `brew install pngpaste`.");
  }
}

async function readWlPaste(): Promise<Buffer> {
  try {
    const { stdout } = await execFileP("wl-paste", ["--type", "image/png"], {
      encoding: "buffer",
      maxBuffer: MAX_CLIPBOARD_BYTES,
    });
    return stdout as unknown as Buffer;
  } catch (err) {
    throwClassified(
      err,
      "wl-paste not found — install it with your package manager (the `wl-clipboard` package)."
    );
  }
}

async function readXclip(): Promise<Buffer> {
  let targets: string;
  try {
    const { stdout } = await execFileP(
      "xclip",
      ["-selection", "clipboard", "-t", "TARGETS", "-o"],
      { encoding: "utf8", maxBuffer: MAX_CLIPBOARD_BYTES }
    );
    targets = stdout;
  } catch (err) {
    throwClassified(err, "xclip not found — install it with your package manager (the `xclip` package).");
  }

  const imageMime = targets
    .split("\n")
    .map((line) => line.trim())
    .find((line) => line.startsWith("image/"));

  if (!imageMime) {
    throw new ClipboardError("No image found on the clipboard.", "NO_IMAGE");
  }

  try {
    const { stdout } = await execFileP(
      "xclip",
      ["-selection", "clipboard", "-t", imageMime, "-o"],
      { encoding: "buffer", maxBuffer: MAX_CLIPBOARD_BYTES }
    );
    return stdout as unknown as Buffer;
  } catch (err) {
    if (isMaxBufferExceeded(err)) {
      throwClassified(err, "");
    }
    throw new ClipboardError("No image found on the clipboard.", "NO_IMAGE");
  }
}

async function readLinux(): Promise<Buffer> {
  const hasWayland = !!process.env.WAYLAND_DISPLAY;
  const hasX11 = !!process.env.DISPLAY;

  if (!hasWayland && !hasX11) {
    throw new ClipboardError(
      "No graphical session detected (WAYLAND_DISPLAY/DISPLAY unset); clipboard access requires a desktop session.",
      "NO_DISPLAY"
    );
  }

  if (hasWayland) {
    try {
      return await readWlPaste();
    } catch (err) {
      const isConclusive = err instanceof ClipboardError && err.code === "CLIPBOARD_IMAGE_TOO_LARGE";
      if (!hasX11 || isConclusive) {
        throw err;
      }
      // Fall through to xclip as a secondary check, whether wl-paste's tool
      // was missing or it simply found no image (covers XWayland-only apps).
      try {
        return await readXclip();
      } catch (xclipErr) {
        // If xclip isn't installed either, prefer wl-paste's conclusive
        // answer over a confusing "xclip not found" when wl-paste already
        // ran successfully and found nothing.
        if (xclipErr instanceof ClipboardError && xclipErr.code === "NO_TOOL") {
          throw err;
        }
        throw xclipErr;
      }
    }
  }

  return readXclip();
}

const WINDOWS_CLIPBOARD_SCRIPT = `
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
$img = [System.Windows.Forms.Clipboard]::GetImage()
if ($null -eq $img) { [Console]::Error.WriteLine('NO_IMAGE'); exit 2 }
$ms = New-Object System.IO.MemoryStream
$img.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png)
[Console]::Out.Write([Convert]::ToBase64String($ms.ToArray()))
exit 0
`;

async function readWindows(): Promise<Buffer> {
  try {
    const { stdout } = await execFileP(
      "powershell.exe",
      ["-NoProfile", "-NonInteractive", "-sta", "-Command", WINDOWS_CLIPBOARD_SCRIPT],
      { encoding: "utf8", maxBuffer: MAX_CLIPBOARD_BYTES }
    );
    return Buffer.from(stdout.replace(/\s+/g, ""), "base64");
  } catch (err) {
    if (isEnoent(err)) {
      throw new ClipboardError("powershell.exe not found.", "NO_TOOL");
    }
    if (isMaxBufferExceeded(err)) {
      throw new ClipboardError(
        `Clipboard image exceeds the ${MAX_CLIPBOARD_BYTES / 1024 / 1024}MB size limit. Copy a smaller image and try again.`,
        "CLIPBOARD_IMAGE_TOO_LARGE"
      );
    }
    if (typeof err === "object" && err !== null && (err as ExecError).code === 2) {
      throw new ClipboardError("No image found on the clipboard.", "NO_IMAGE");
    }
    throw new ClipboardError("Failed to read the clipboard via PowerShell.", "NO_IMAGE");
  }
}
