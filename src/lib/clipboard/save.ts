import { stat } from "node:fs/promises";
import { performCreate } from "../create-flow";
import { FileKitError } from "../errors";
import { extensionOf } from "../filesystem/names";
import type { Preferences } from "../prefs";
import type { FileTemplate } from "../templates/types";
import { type ClipboardSnapshot, type Detection, suggestBaseName, weblocContent } from "./detect";
import { writeClipboardImage } from "./read";

export interface SaveClipboardOptions {
  /** What the user typed. If it has an extension, it is used as is. */
  typedName?: string;
  /** "As…" override: write the clipboard text as this type instead of the detected one. */
  template?: FileTemplate;
}

function withExtension(base: string, ext: string): string {
  return ext && !extensionOf(base) ? `${base}.${ext}` : base;
}

/** Saves the clipboard into `dir`. Clipboard files are never marked executable. */
export async function saveClipboard(
  snapshot: ClipboardSnapshot,
  detection: Detection,
  dir: string,
  prefs: Preferences,
  options: SaveClipboardOptions = {},
) {
  const typed = options.typedName?.trim();

  if (options.template) {
    const text = snapshot.text?.trim() ? snapshot.text : snapshot.html;
    if (!text) {
      throw new FileKitError("clipboard-empty", "The clipboard has no text to save as that type");
    }
    const tpl = options.template;
    const name = typed
      ? withExtension(typed, tpl.extension ?? "")
      : (tpl.fixedName ?? withExtension(suggestBaseName(detection), tpl.extension ?? ""));
    return performCreate({ kind: "file", dir, name, content: text }, prefs, {
      fromClipboard: true,
      templateId: tpl.id,
    });
  }

  switch (detection.kind) {
    case "empty":
      throw new FileKitError("clipboard-empty", "The clipboard is empty", "Copy some text, an image, or a file first.");
    case "file": {
      const info = await stat(detection.path).catch(() => undefined);
      if (!info) {
        throw new FileKitError("clipboard-empty", "The copied file no longer exists");
      }
      const name = typed
        ? withExtension(typed, info.isDirectory() ? "" : detection.extension)
        : suggestBaseName(detection);
      return performCreate(
        { kind: "copy", dir, name, source: detection.path, isDirectory: info.isDirectory() },
        prefs,
        {
          fromClipboard: true,
        },
      );
    }
    case "image": {
      const name = withExtension(typed || suggestBaseName(detection), "png");
      return performCreate({ kind: "file", dir, name }, prefs, {
        fromClipboard: true,
        fill: async (path) => {
          if (!(await writeClipboardImage(path))) {
            throw new FileKitError("clipboard-empty", "The clipboard image couldn't be read");
          }
        },
      });
    }
    case "url": {
      const name = withExtension(typed || suggestBaseName(detection), "webloc");
      return performCreate({ kind: "file", dir, name, content: weblocContent(detection.url) }, prefs, {
        fromClipboard: true,
      });
    }
    default: {
      const name = withExtension(typed || suggestBaseName(detection), detection.extension);
      return performCreate({ kind: "file", dir, name, content: detection.content }, prefs, { fromClipboard: true });
    }
  }
}
