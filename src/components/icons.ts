import { Icon, type Image } from "@raycast/api";
import type { FileTemplate } from "../lib/templates/types";

export function templateIcon(template: FileTemplate): Image.ImageLike {
  return (Icon as Record<string, Image.ImageLike>)[template.icon] ?? Icon.Document;
}
