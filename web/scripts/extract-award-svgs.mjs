// One-off: pull the pre-generated engraved SVG art (Best research, People's choice)
// out of the prototype's index.html into TS modules. Usage: node scripts/extract-award-svgs.mjs ../index.html
import { readFileSync, writeFileSync } from "node:fs";
const html = readFileSync(process.argv[2], "utf8");
const grab = (cls) => {
  const card = html.indexOf(`class="acard ${cls}"`);
  const open = html.indexOf("<svg class=\"art", card);
  const start = html.indexOf(">", open) + 1;
  const end = html.indexOf("</svg>", start);
  return html.slice(start, end);
};
for (const [cls, name, file] of [["a-r", "contourArt", "contour-art"], ["a-p", "ropesArt", "ropes-art"]]) {
  const inner = grab(cls);
  writeFileSync(`components/awards/${file}.ts`,
    `// Generated from tools/award-cards-gen.py output. Static engraved SVG markup; motion comes from CSS.\nexport const ${name} = ${JSON.stringify(inner)};\n`);
  console.log(file, inner.length, inner.slice(0, 60));
}
