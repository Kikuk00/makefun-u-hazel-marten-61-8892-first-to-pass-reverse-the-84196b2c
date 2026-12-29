// Reverse the lines of a file, byte for byte.
//
// Only LF (0x0A) ends a line. Every other byte -- CR, NUL, control
// characters, a leading BOM (U+FEFF), multibyte UTF-8 -- belongs to
// its line and is copied exactly where it was. The input is handled
// purely as a Buffer, never decoded to text, so nothing can be
// repaired, trimmed, normalized or dropped on the way through.
//
// A trailing LF ends the last line; it does not start an extra empty
// one. A last line with no LF after it is still a line and gains an
// LF in the output. An empty input gives an empty output.
//
// Method: read the whole input once, record the offset where each
// line starts in one pass, then copy each line's bytes into a single
// preallocated output Buffer in reverse order, writing an LF after
// each. That is O(n) time and O(lines) extra offsets -- no unshift,
// no per-line Buffer, no per-line write -- so 1,000,000 lines and
// 10,000,000 bytes finish far inside the time caps.
const fs = require("node:fs");

const LF = 0x0a; // the only byte that ends a line

function reverseLines(buf) {
  const len = buf.length;
  if (len === 0) return Buffer.alloc(0);

  const hasTrailingLf = buf[len - 1] === LF;

  // Offset of the first byte of every line. A line starts at 0 and
  // right after each LF that is not the file's final byte, so a
  // trailing LF never invents an extra empty line, while an LF in
  // the middle (even two in a row) always starts the next line.
  const starts = [0];
  for (let i = 0; i < len - 1; i++) {
    if (buf[i] === LF) starts.push(i + 1);
  }

  // The answer is the same length as the input, plus one LF when the
  // last line had none.
  const out = Buffer.alloc(len + (hasTrailingLf ? 0 : 1));
  let pos = 0;
  for (let k = starts.length - 1; k >= 0; k--) {
    const start = starts[k];
    // This line ends just before the LF that precedes the next
    // line's start; the final line ends at the trailing LF, or at
    // the end of the file when there is none.
    const end =
      k + 1 < starts.length
        ? starts[k + 1] - 1
        : hasTrailingLf
          ? len - 1
          : len;
    if (end > start) {
      buf.copy(out, pos, start, end);
      pos += end - start;
    }
    out[pos++] = LF;
  }
  return out;
}

const argPath = process.argv[2];
if (argPath) {
  // Local testing only: read the named file, write the answer to
  // stdout, and let the process end by itself so the write flushes.
  process.stdout.write(reverseLines(fs.readFileSync(argPath)));
} else {
  // Grader mode: read the only file in /input, write /output/<id>.out
  // with the same id, synchronously, before ending.
  const names = fs.readdirSync("/input");
  const name = names.find((n) => n.endsWith(".in")) || names[0];
  const answer = reverseLines(fs.readFileSync("/input/" + name));
  fs.mkdirSync("/output", { recursive: true });
  fs.writeFileSync("/output/" + name.replace(/\.in$/, "") + ".out", answer);
}
