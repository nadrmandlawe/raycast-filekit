#!/bin/bash
# Builds a demo folder for Store screenshots, with generated content only (no personal files).
#
#   scripts/make-screenshot-demo.sh            # → ~/FileKit Demo
#   scripts/make-screenshot-demo.sh /some/dir
#
# Needs ffmpeg (brew install ffmpeg) for photos, audio and video.
set -euo pipefail

ROOT="${1:-$HOME/FileKit Demo}"
if [ -e "$ROOT" ]; then
  echo "$ROOT already exists; move it to the Trash first or pass another folder." >&2
  exit 1
fi
FF="$(command -v ffmpeg || true)"
[ -n "$FF" ] || { echo "ffmpeg is needed: brew install ffmpeg" >&2; exit 1; }
ff() { "$FF" -hide_banner -loglevel error -y "$@"; }

# A paginated PDF from HTML, made by macOS (the same way FileKit's Convert to PDF works).
pdf() { # pdf <output.pdf> <title> <paragraphs>
  local html
  html="$(mktemp -t filekit-demo).html"
  {
    echo "<html><body style='font-family: -apple-system'><h1>$2</h1>"
    for i in $(seq 1 "$3"); do
      echo "<h2>Section $i</h2><p>Revenue grew steadily across all regions this period, led by subscriptions and services. Costs stayed flat while the team shipped three major releases and expanded support hours.</p>"
    done
    echo "</body></html>"
  } >"$html"
  osascript -l JavaScript - "$html" "$1" <<'JS' >/dev/null
ObjC.import("AppKit");
function run(argv) {
  const attr = $.NSAttributedString.alloc.initWithURLOptionsDocumentAttributesError(
    $.NSURL.fileURLWithPath(argv[0]), $({ DocumentType: "NSHTML" }), null, $());
  const info = $.NSPrintInfo.sharedPrintInfo.copy;
  info.topMargin = 54; info.bottomMargin = 54; info.leftMargin = 54; info.rightMargin = 54;
  info.horizontalPagination = $.NSFitPagination;
  info.jobDisposition = $.NSPrintSaveJob;
  info.dictionary.setObjectForKey($.NSURL.fileURLWithPath(argv[1]), $.NSPrintJobSavingURL);
  const view = $.NSTextView.alloc.initWithFrame($.NSMakeRect(0, 0, Number(info.paperSize.width) - 108, 100));
  view.textStorage.setAttributedString(attr);
  view.sizeToFit;
  const op = $.NSPrintOperation.printOperationWithViewPrintInfo(view, info);
  op.showsPrintPanel = false; op.showsProgressPanel = false;
  op.runOperation;
}
JS
  rm -f "$html"
}

age() { touch -t "$(date -v-"$2"d +%Y%m%d%H%M)" "$1"; } # age <file> <days>

echo "Building ${ROOT}…"
mkdir -p "$ROOT"/{Photos,Downloads,PDFs,"Website","Documents"}

# 1. Photos: 8 colorful "camera" JPEGs for the Prepare Images for Web workflow.
for i in 1 2 3 4 5 6 7 8; do
  ff -f lavfi -i "gradients=s=4032x3024:seed=$((i * 7)):nb_colors=4" -frames:v 1 -q:v 2 \
    "$ROOT/Photos/IMG_04$((10 + i)).jpg"
done

# 2. A messy Downloads folder for Smart Organize and Ask FileKit.
D="$ROOT/Downloads"
pdf "$D/Invoice 2041.pdf" "Invoice 2041" 2
pdf "$D/Quarterly Report Q3.pdf" "Quarterly Report Q3" 8
pdf "$D/Lease Agreement.pdf" "Lease Agreement" 5
pdf "$D/Boarding Pass.pdf" "Boarding Pass" 1
age "$D/Invoice 2041.pdf" 64
age "$D/Lease Agreement.pdf" 120
age "$D/Boarding Pass.pdf" 45
for n in "Screenshot 2026-11-28 at 10.14.03" "Screenshot 2026-12-02 at 16.41.55" "Screenshot 2026-12-05 at 09.02.17"; do
  ff -f lavfi -i "gradients=s=2880x1800:seed=${#n}:nb_colors=3" -frames:v 1 "$D/$n.png"
done
# Two large images (over 5 MB) for "optimize images larger than 5 MB".
ff -f lavfi -i "gradients=s=3000x2000:seed=3:nb_colors=6,noise=alls=6:allf=t" -frames:v 1 -q:v 14 "$D/Banner Final.jpg"
ff -f lavfi -i "gradients=s=3000x2000:seed=9:nb_colors=6,noise=alls=6:allf=t" -frames:v 1 -q:v 14 "$D/Hero Photo.jpg"
ff -f lavfi -i "sine=frequency=330:duration=20" -c:a libmp3lame "$D/Podcast Intro.mp3"
ff -f lavfi -i "testsrc2=size=1280x720:rate=30:duration=4" -f lavfi -i "sine=duration=4" -c:v libx264 -pix_fmt yuv420p -c:a aac "$D/Screen Recording.mov"
printf 'name,amount\nAlpha,120\nBeta,340\n' >"$D/expenses.csv"
printf '{"theme":"dark","items":[1,2,3]}' >"$D/settings-export.json"
printf '<h1>Meeting Notes</h1><p>Agenda, decisions and next steps.</p>' >"$D/notes.html"
textutil -convert docx "$D/notes.html" -output "$D/Meeting Notes.docx" && rm "$D/notes.html"
(cd "$ROOT/Photos" && zip -q "$D/Holiday Photos.zip" IMG_0411.jpg IMG_0412.jpg)
mkfile -n 3m "$D/AppInstaller.dmg"
printf 'Remember to renew the domain.\n' >"$D/todo.txt"

# 3. PDF Toolkit: three documents.
pdf "$ROOT/PDFs/Annual Report.pdf" "Annual Report" 12
pdf "$ROOT/PDFs/Contract.pdf" "Service Contract" 6
pdf "$ROOT/PDFs/Brochure.pdf" "Product Brochure" 3

# 4. Compare & Sync: a project and an older backup of it.
W="$ROOT/Website"
mkdir -p "$W/src/components" "$W/public"
printf '# Website\n\nMarketing site.\n' >"$W/README.md"
printf '{ "name": "website", "version": "1.4.0" }\n' >"$W/package.json"
printf 'export const App = () => null;\n' >"$W/src/App.tsx"
printf 'export const Header = () => null;\n' >"$W/src/components/Header.tsx"
printf 'export const Footer = () => null;\n' >"$W/src/components/Footer.tsx"
printf 'body { margin: 0 }\n' >"$W/src/styles.css"
cp "$ROOT/Photos/IMG_0413.jpg" "$W/public/hero.jpg"
cp -Rp "$W" "$ROOT/Website Backup"
sleep 2
# Changes since the backup: edits, new files, and one file only in the backup.
printf '{ "name": "website", "version": "1.5.0" }\n' >"$W/package.json"
printf 'body { margin: 0; font-family: system-ui }\n' >"$W/src/styles.css"
printf 'export const Pricing = () => null;\n' >"$W/src/components/Pricing.tsx"
printf 'export const Banner = () => null;\n' >"$W/src/components/Banner.tsx"
rm "$W/src/components/Footer.tsx"

# 5. Documents to convert to PDF.
printf '# Project Plan\n\n- Research\n- Design\n- Launch\n' >"$ROOT/Documents/Project Plan.md"
cp "$D/Meeting Notes.docx" "$ROOT/Documents/Meeting Notes.docx"

echo "Done: $ROOT"
