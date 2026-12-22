---
name: woostack-qa
description: Use to test a running web app in a browser, check a change for regressions, or retest a fix. Reports what it finds and changes no code.
---

# woostack-qa

Use a running app as its users would and report what breaks. A good report names real problems that
someone can reproduce, and is honest about what wasn't tested. Don't edit code, start or deploy the
app, or file issues.

## Before testing

- You need a URL. If the app isn't reachable, say so instead of trying other ports or starting it.
- Check that it is the version you were asked about. A page that loads doesn't prove which commit is
  running. If you can't tell, say so in the report.
- Expected behavior comes from requirements, an approved prototype or the user, not from what the
  code happens to do.
- Use test accounts and made-up data. Payments, messages to real people, deletions and changes to
  production data need explicit permission.
- If you have no account, ask or report the gap; never take credentials from source or environment
  files.

## Testing

Pick the journeys where failure is likely or expensive and go deep there, rather than clicking
everywhere. The bugs worth finding are usually these:

- Saved work that is missing or different after a reload, or an interrupted edit nobody can get back to.
- Duplicates after a double click, or a retry when the first response was slow.
- Values at and just past a limit, and empty versus zero.
- Back and forward, signing out and in, and switching accounts.
- Controls you can't reach by keyboard, on a small screen or at 200% zoom. Use real browser zoom in a
  desktop-sized window; CSS scaling and device-pixel-ratio changes don't test it.
- Neighboring features that share what changed.

Compare a UI with its approved prototype at the same size, theme and data, and report differences
separately from bugs.

A bug is confirmed when it happens a second time from a clean start. Otherwise list it as unconfirmed,
with how often it happened. Rule out your own test data and tools before blaming the app. With
`--stop-first`, stop at the first confirmed bug.

For a retest, repeat the original steps on the new version, then check what sits next to the fix.

## Report

Answer in the conversation, or write to a path you're given. Start with what was tested, on which
version and browser, and whether it works. Then the confirmed bugs, worst first, each with:

- what the user loses or can't do, and how bad it is (high, medium, low, and whether it blocks them)
- steps from a clean start, what was expected and what happened
- a screenshot or log with secrets and personal data removed
- how to know it's fixed

End with unconfirmed observations and what wasn't tested and why. "No bugs found" covers only what
you tested. Close what you opened, and leave other sessions and data as they were.
