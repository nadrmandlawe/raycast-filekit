import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import pkg from "../../extension/package.json";

/**
 * What Raycast's Store guidelines and its automated review ask for, where a test can check it.
 * https://developers.raycast.com/basics/prepare-an-extension-for-store
 * https://github.com/raycast/extensions/blob/main/.greptile/config.json
 */
const ROOT = join(__dirname, "../../extension");
const read = (file: string) => readFileSync(join(ROOT, file), "utf8");

function views(dir = join(ROOT, "src")): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? views(join(dir, e.name)) : e.name.endsWith(".tsx") ? [relative(ROOT, join(dir, e.name))] : [],
  );
}

/** Each `<name …>` opening tag with the text after it. */
function tags(source: string, name: string): { tag: string; after: string; line: number }[] {
  return [...source.matchAll(new RegExp(`<${name.replace(".", "\\.")}(?=[\\s>])`, "g"))].map((m) => {
    let depth = 0;
    let i = m.index + m[0].length;
    while (i < source.length && !(source[i] === ">" && depth === 0)) {
      if (source[i] === "{") depth += 1;
      if (source[i] === "}") depth -= 1;
      i += 1;
    }
    return {
      tag: source.slice(m.index, i + 1),
      after: source.slice(i + 1).trimStart(),
      line: source.slice(0, m.index).split("\n").length,
    };
  });
}

describe("Store listing", () => {
  it("has a one-sentence description of 50 to 155 characters", () => {
    expect(pkg.description.length).toBeGreaterThanOrEqual(50);
    expect(pkg.description.length).toBeLessThanOrEqual(155);
    expect(pkg.description).toMatch(/^[A-Z][^.]*\.$/);
  });

  it("never says anything is kept in the Keychain: Raycast has its own encrypted database", () => {
    for (const file of ["package.json", "README.md", "CHANGELOG.md", ...views()])
      expect(read(file), file).not.toMatch(/keychain/i);
  });

  it("uses US English spelling", () => {
    const british =
      /\w*(?:(?:ogn|gan|tim|tom|mal|nim|xim|tial|rial|ron|mar|gor|tal|thor|cial|nal|sual|dard|rit|loc|til|nit|git|ken)is(?:e[ds]?|ing|ations?)|(?:anal|paral)ys(?:e[ds]?|ing)|(?:col|fav|behavi|neighb|hon|flav|lab)our\w*|(?:cancel|label|model|travel|signal|total)l(?:ed|ing))\b|\b(?:cent|met|lit|fib)res?\b|\b(?:catalogue|grey|licence|defence|whilst|artefact)\w*/gi;
    // The stored run status and the sync result field; renaming them would drop saved run history.
    const code = /"cancelled"|\.cancelled\b|\bcancelled\??:/g;
    const source = readdirSync(join(ROOT, "src"), { recursive: true, encoding: "utf8" })
      .filter((f) => /\.tsx?$/.test(f))
      .map((f) => join("src", f));
    const found = ["package.json", "README.md", "CHANGELOG.md", ...source].flatMap((file) =>
      (read(file).replace(code, "").match(british) ?? []).map((word) => `${file}: ${word}`),
    );
    expect(found).toEqual([]);
  });

  it("names only commands that exist in the README's list of what's on at first", () => {
    const listed = /Only these are on at first: (.*?)\./.exec(read("README.md"))?.[1].split(", ");
    const on = pkg.commands.filter((c) => !("disabledByDefault" in c && c.disabledByDefault)).map((c) => c.title);
    expect(listed?.map((t) => t.replace("FileKit (Home)", "FileKit")).sort()).toEqual(on.sort());
    expect(read("README.md")).toContain(`Any of the ${pkg.commands.length} commands`);
  });
});

describe("search bars and text fields", () => {
  it("all have a placeholder", () => {
    const missing = views().flatMap((file) => {
      const source = read(file);
      const lists = ["List", "Grid"].flatMap((n) =>
        tags(source, n)
          // Loading and error screens have nothing to search.
          .filter((t) => !t.tag.endsWith("/>") && !t.after.startsWith("<List.EmptyView"))
          .filter((t) => !t.tag.includes("searchBarPlaceholder")),
      );
      const fields = ["Form.TextField", "Form.TextArea", "Form.PasswordField"].flatMap((n) =>
        tags(source, n).filter((t) => !t.tag.includes("placeholder")),
      );
      return [...lists, ...fields].map((t) => `${file}:${t.line}`);
    });
    expect(missing).toEqual([]);
    for (const p of pkg.preferences.filter((x) => x.type === "textfield" || x.type === "password"))
      expect("placeholder" in p && p.placeholder, p.name).toBeTruthy();
  });
});

describe("AI tools", () => {
  it("explain every input", () => {
    for (const { name } of pkg.tools) {
      const lines = (/type Input = \{([\s\S]*?)\n\};/.exec(read(`src/tools/${name}.ts`))?.[1] ?? "").split("\n");
      const fields = lines.flatMap((l, i) => (/^ {2}\w+\??:/.test(l) ? [{ l, before: lines[i - 1] }] : []));
      expect(fields.length, name).toBeGreaterThan(0);
      for (const f of fields) expect(f.before.trimEnd(), `${name}:${f.l}`).toMatch(/\*\/$/);
    }
  });

  it("each have an eval that expects them to be called", () => {
    const called = pkg.ai.evals.flatMap((e) =>
      (e.expected as { callsTool?: string | { name: string } }[]).flatMap((x) =>
        x.callsTool ? [typeof x.callsTool === "string" ? x.callsTool : x.callsTool.name] : [],
      ),
    );
    for (const { name } of pkg.tools) expect(called, name).toContain(name);
  });
});
