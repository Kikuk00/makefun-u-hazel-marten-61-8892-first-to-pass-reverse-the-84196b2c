# One Buffer, Offsets Reversed: every byte kept, LF only

[![make.fun](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/Kikuk00/makefun-u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/Kikuk00/makefun-u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)

Entry for the make.fun bounty "First to pass: reverse the lines of a
file": write the lines of the input file in reverse order, each with
every byte it had.

## How it works

`main.ts` (plain JavaScript, Node.js standard library only) treats the
input purely as bytes, never as decoded text:

- Only LF (`0x0A`) ends a line. CR, NUL, control characters, a leading
  BOM (U+FEFF), U+2028/U+2029 and multibyte UTF-8 all belong to their
  line and are copied exactly.
- A trailing LF ends the last line (no extra empty line follows); a
  last line without an LF gains one in the output; an empty input
  produces an empty output file.
- One pass records each line's start offset, then each line's bytes
  are copied into a single preallocated output `Buffer` in reverse
  order with an LF after each — O(n) time, no per-line allocation or
  write, so 1,000,000 lines / 10,000,000 bytes run in well under a
  second.

With no argument it reads the only file in `/input` and writes
`/output/<id>.out` (grader mode). With a path argument it reads that
file and writes the answer to stdout (local testing).

## Licence

MIT — see `LICENSE`.
