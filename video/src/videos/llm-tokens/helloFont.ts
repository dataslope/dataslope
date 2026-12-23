import devanagari from "./fonts/hello-devanagari.woff2";
import korean from "./fonts/hello-korean.woff2";
import tifinagh from "./fonts/hello-tifinagh.woff2";
import { SANS, waitForFonts } from "../../theme/fonts";

// The three greetings the site's faces have no letters for, in Noto Sans.
// Each file is cut down to its one word (pyftsubset --text, every layout
// feature kept, which Hindi's joined letters need), so all three are 6 KB.
// They come from the regular weight in the npm packages
// @fontsource/noto-sans-kr, -devanagari and -tifinagh, under the SIL Open Font
// License: fonts/OFL.txt, which has to stay beside them.
const HELLO = "Hello Scripts";
const FACES = [
  [korean, "안녕하세요", "U+AC00-D7A3"],
  [devanagari, "नमस्ते", "U+0900-097F"],
  [tifinagh, "ⴰⵣⵓⵍ", "U+2D30-2D7F"],
] as const;
for (const [url, , unicodeRange] of FACES) {
  document.fonts.add(new FontFace(HELLO, `url(${url}) format("woff2")`, { unicodeRange }));
}
waitForFonts("hello in three scripts", [`400 48px "${HELLO}"`], FACES.map((f) => f[1]).join(""));

/** Inter for English; each other script's own letters. */
export const HELLO_FACE = `"${HELLO}", ${SANS}`;
