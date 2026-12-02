import { createHash } from "node:crypto";
import { lstat, readFile } from "node:fs/promises";
import { errnoCode } from "../errors";

export const HASH_LIMIT_BYTES = 1024 * 1024;

export interface Fingerprint {
  size: number;
  mtimeMs: number;
  ino: number;
  dev: number;
  isDirectory: boolean;
  sha256?: string;
}

export async function fingerprint(path: string): Promise<Fingerprint | undefined> {
  let info;
  try {
    info = await lstat(path);
  } catch (error) {
    if (errnoCode(error) === "ENOENT") {
      return undefined;
    }
    throw error;
  }
  const result: Fingerprint = {
    size: info.size,
    mtimeMs: info.mtimeMs,
    ino: info.ino,
    dev: info.dev,
    isDirectory: info.isDirectory(),
  };
  if (info.isFile() && info.size <= HASH_LIMIT_BYTES) {
    result.sha256 = createHash("sha256")
      .update(await readFile(path))
      .digest("hex");
  }
  return result;
}

export type FingerprintDiff = "same" | "missing" | "replaced" | "modified";

export function compareFingerprint(expected: Fingerprint, actual: Fingerprint | undefined): FingerprintDiff {
  if (!actual) {
    return "missing";
  }
  if (actual.ino !== expected.ino || actual.dev !== expected.dev || actual.isDirectory !== expected.isDirectory) {
    return "replaced";
  }
  if (expected.isDirectory) {
    return "same";
  }
  if (actual.size !== expected.size || actual.mtimeMs !== expected.mtimeMs || actual.sha256 !== expected.sha256) {
    return "modified";
  }
  return "same";
}
