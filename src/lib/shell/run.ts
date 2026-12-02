import { execFile } from "node:child_process";
import { isAbsolute } from "node:path";
import { FileKitError } from "../errors";

export interface RunOptions {
  timeoutMs?: number;
  cwd?: string;
  signal?: AbortSignal;
  maxBuffer?: number;
}

export interface RunResult {
  stdout: string;
  stderr: string;
}

export class CommandError extends FileKitError {
  readonly exitCode: number | null;
  readonly stderr: string;

  constructor(message: string, exitCode: number | null, stderr: string) {
    super("command-failed", message);
    this.exitCode = exitCode;
    this.stderr = stderr;
  }
}

/**
 * Runs an executable by absolute path with an argument array. No shell is involved, so
 * arguments are never interpreted.
 */
export function runFile(file: string, args: readonly string[], options: RunOptions = {}): Promise<RunResult> {
  if (!isAbsolute(file)) {
    return Promise.reject(new Error(`runFile needs an absolute path, got ${file}`));
  }
  const timeout = options.timeoutMs ?? 15_000;
  return new Promise((resolve, reject) => {
    execFile(
      file,
      args,
      {
        timeout,
        cwd: options.cwd,
        signal: options.signal,
        maxBuffer: options.maxBuffer ?? 10 * 1024 * 1024,
        encoding: "utf8",
      },
      (error, stdout, stderr) => {
        if (!error) {
          resolve({ stdout, stderr });
          return;
        }
        if (error.name === "AbortError") {
          reject(new FileKitError("aborted", "Cancelled"));
          return;
        }
        if ((error as { killed?: boolean }).killed && (error as { signal?: string }).signal === "SIGTERM") {
          reject(new FileKitError("timeout", `${file} took longer than ${Math.round(timeout / 1000)} s`));
          return;
        }
        const code = typeof (error as { code?: unknown }).code === "number" ? (error as { code: number }).code : null;
        reject(new CommandError(stderr.trim() || error.message, code, stderr));
      },
    );
  });
}

export const OSASCRIPT = "/usr/bin/osascript";

/** Runs AppleScript. Values go in as `argv` (read with `on run argv`), never spliced into the source. */
export function runAppleScript(source: string, argv: readonly string[] = [], options: RunOptions = {}) {
  return runFile(OSASCRIPT, ["-e", source, ...argv], { timeoutMs: 10_000, ...options }).then((r) => r.stdout.trim());
}
