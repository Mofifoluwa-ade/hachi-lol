import { readFileSync, writeFileSync } from "node:fs";
const b64 = readFileSync("public/og.png.b64", "utf8").trim();
writeFileSync("public/og.png", Buffer.from(b64, "base64"));
