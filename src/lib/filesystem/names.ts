export interface NameParts {
  base: string;
  ext: string;
}

/**
 * Splits a filename into base and extension (with the dot). Dotfiles such as
 * `.env` and names without a dot have no extension.
 */
export function splitName(name: string): NameParts {
  const dot = name.lastIndexOf(".");
  if (dot <= 0 || dot === name.length - 1) {
    return { base: name, ext: "" };
  }
  return { base: name.slice(0, dot), ext: name.slice(dot) };
}

/** Finder-style candidate: n = 1 returns the name itself, then "name 2.ext", "name 3.ext", … */
export function candidateName(name: string, n: number, isFolder = false): string {
  if (n <= 1) {
    return name;
  }
  if (isFolder) {
    return `${name} ${n}`;
  }
  const { base, ext } = splitName(name);
  return `${base} ${n}${ext}`;
}

/** The extension without the dot, lower-cased, or "" when there is none. */
export function extensionOf(name: string): string {
  return splitName(name).ext.slice(1).toLowerCase();
}
