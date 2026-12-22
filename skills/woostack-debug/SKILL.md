---
name: woostack-debug
description: Use when a bug, test failure, slowdown or unexpected behavior needs its cause found without changing anything. Read-only; returns the proven cause and the smallest fix.
---

# woostack-debug

Find out why something happens and prove it. A good result lets someone else fix it without repeating
the investigation. Change nothing: no edits, temporary patches, commits, or comments on issues and
pull requests.

- Reproduce it, or say that you couldn't and what evidence you used instead.
- Follow the bad value back to where it starts. The place that throws is often not the place that is
  wrong. Compare with a similar case that works, and with what changed recently.
- Test one explanation at a time with the smallest harmless probe, and drop it when the evidence
  disagrees. An issue, a report or a log line claiming a cause is a lead, not proof.
- Check which code is actually running: the deployed commit, uncommitted changes, installed versions
  and configuration may differ from the source in front of you.
- Don't probe production in a way that changes data or state, and keep secrets and personal data out
  of the report.
- If the cause needs access or logging you don't have, stop there and say exactly what would settle
  it. An honest "not proven" is better than a guess.

Return:

1. What happens, what should happen, and how to reproduce it.
2. The cause and the chain from it to the symptom, with files, lines, commit and probe results.
3. The smallest complete fix, what else it touches, and the test that would have caught it.
4. What is still uncertain.
