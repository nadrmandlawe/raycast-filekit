import { Icon } from "@raycast/api";
import { runProcessTask } from "../../lib/actions/process-flows";
import { mergePdfs } from "../../lib/pdf/kit";
import type { FileAction, SelectionInfo } from "../file-action-types";
import { ImagesToPdfForm, RecognizedTextView } from "./PdfForms";
import { isOcrImage, isPdf, PdfToolkit } from "./PdfToolkit";

const files = (i: SelectionInfo) => i.folders === 0;

/** Document actions for File Actions and Home. */
export function pdfFileActions(): FileAction[] {
  return [
    {
      id: "pdf-toolkit",
      section: "Convert & Compress",
      title: "PDF Toolkit…",
      icon: Icon.Document,
      keywords: ["pdf", "merge", "split", "compress", "watermark", "password", "ocr"],
      applies: (i) => files(i) && i.paths.some(isPdf) && i.paths.every((p) => isPdf(p) || isOcrImage(p)),
      view: (p, prefs) => <PdfToolkit paths={p} prefs={prefs} />,
    },
    {
      id: "merge-pdfs",
      section: "Convert & Compress",
      title: "Merge PDFs",
      icon: Icon.Layers,
      keywords: ["pdf", "combine", "join"],
      applies: (i) => files(i) && i.paths.length >= 2 && i.paths.every(isPdf),
      run: async (p, prefs) => {
        await runProcessTask("Merge PDFs", prefs, (ctx) => mergePdfs(p, ctx));
      },
    },
    {
      id: "images-to-pdf",
      section: "Convert & Compress",
      title: "Images to PDF…",
      icon: Icon.Document,
      keywords: ["pdf", "combine", "scan"],
      applies: (i) => files(i) && i.paths.every(isOcrImage),
      view: (p, prefs) => <ImagesToPdfForm paths={p} prefs={prefs} />,
    },
    {
      id: "recognize-text",
      section: "Convert & Compress",
      title: "Recognize Text",
      icon: Icon.Eye,
      keywords: ["ocr", "scan", "text", "vision"],
      applies: (i) => files(i) && i.paths.every((p) => isOcrImage(p) || isPdf(p)),
      view: (p, prefs) => <RecognizedTextView paths={p} prefs={prefs} passwords={{}} />,
    },
  ];
}
