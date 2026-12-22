---
name: woostack-whiteboard
description: Use when a goal, idea or design needs thinking through before it is built, when a specification needs checking against the code, or when a plan should be filed as issues. Never implements.
---

# woostack-whiteboard

Work out what should be built and why. A good result is a clear recommendation that someone else
could build from without this conversation. Nothing is implemented here.

## Think it through

- Start from who has the problem, what they do today and what should get better. Treat a requested
  feature as one candidate: removing something, reusing what exists or a smaller change may do more.
- Look up facts in the code and documents instead of asking. Ask only what changes what people get,
  what it costs, or what happens to their data, and give your recommendation with each question.
- Lead with one direction and the reasons. Mention an alternative only when it is a real contender.
- Walk one concrete case through to the end, including what happens when it fails or is interrupted.
- Say what you verified, what you assume, and what would prove the idea wrong.

Match the size of the answer to the question. A small change needs a few lines, or just "this is
clear, go build it".

## What a plan holds

The outcome and why, what is out of scope, decisions with their reasons, the behavior people will
see, how to tell it works, and real dependencies. List open questions with who can answer them and
what waits on them. Add a diagram when it explains something faster than words.

Leave out implementation steps, file lists and worker assignments, unless one of them is itself a
decision. New visible UI needs a prototype the user approves; say so rather than describing pixels.

Answer in the conversation. Save a file when asked, or when the plan is too long to read there, and
keep it outside the repository unless given a path.

## Check a specification

Compare it with the code and with itself. Report only what would change the result, each with
evidence and the smallest correction. Don't rewrite it. "No material problems" is a valid answer.

## File issues

Only when asked, in the repository the user means.

- One issue per outcome that could ship, or per decision that must be made. Implementation steps
  don't get their own issues. Reuse open issues that already cover the work.
- Each stands alone: outcome, why, limits, how to know it's done.
- `gh issue create` can set real relationships with `--parent` and `--blocked-by`. Add an issue to a
  Project only when the user names it.
- If a write fails or its result is unclear, look for the issue before creating it again.

Finish with the links and what you left undecided. Starting the work is a separate request.
