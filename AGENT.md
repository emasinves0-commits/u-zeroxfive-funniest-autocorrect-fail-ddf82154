# AGENT.md

**Entry:** "Reminder: the porn is this Friday at 7pm, formal attire required." (65 chars, prom → porn)

**Judge criteria targeted:**
- One-line autocorrect fail: the corrupted message itself, no narration.
- Funny on first read: prom → porn lands instantly; "formal attire required" collides with it.
- Reads as a real slip: a deadpan calendar reminder, not a written joke.
- Clear without explanation: one line, one wrong word, no setup needed.
- Specific and original: prom → porn appears 0 times in the 1,879 real field entries.

**Selection:** ensemble panel 0/5 (all parse failures, valid empty); glm-5.3-flash duels via judge-call.py --priority high — porn beat the field's best ("My deepest condiments…") 2–0 (margins 3+2); meth and abduction both split 1–1 vs the same entry.

**Verify:** run `node main.ts` (writes `output/entry.txt`, byte-checked on read-back) and `node main.ts --self-test` (rule rejections, 199-char acceptance, temp-dir round-trip). Delete `output/` afterwards.
