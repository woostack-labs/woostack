# Writing documentation

Apply these rules to pages chosen under the [one-page standard](documentation.md#one-page-standard).

## Pick one purpose

| Type | Reader need | Shape |
| --- | --- | --- |
| Tutorial | Learn by doing | One complete lesson with a chosen path and visible progress. |
| How-to guide | Complete a known task | Ordered steps from stated prerequisites to a useful result. |
| Reference | Look up an exact fact | Consistent entries for inputs, outputs, defaults, limits, and behavior. |
| Explanation | Understand a topic | Context, reasons, tradeoffs, and relationships. |

Navigation pages link these types. Follow required document schemas. Don't force a tutorial or
generic template onto reference entries, project records, or agent instructions.

## Write

1. **Lead with the reader's goal.** Say what the page enables and when it applies, specifically
   enough that readers know they are in the right place.
2. **Follow the reader's questions.** Order information by when it becomes useful. Give the
   shortest complete common path early, with setup before the steps that need it.
3. **Use concrete examples.** Small, realistic inputs; one scenario through a tutorial. Include the
   imports, setup, values, and working directory a code example needs. Mark placeholders and
   partial snippets.
4. **Make results visible.** Show outputs, confirmations, saved locations, and timing so readers
   recognize success.
5. **Explain decisions.** Recommend a default where a choice is needed, say when an alternative
   applies, and tie it to an observable consequence.
6. **Keep useful detail.** Keep defaults, permissions, limits, side effects, and conditions that
   help someone act, choose, predict, or diagnose. Simpler prose must still match actual behavior.
7. **Write plainly and precisely.** Active voice, concrete verbs, familiar words. Address the reader.
   Use one term per concept and define unfamiliar terms. Match interface labels, commands, and API
   names exactly; cut filler and unsupported claims.
8. **One idea at a time.** Give each paragraph or step one job; basic behavior before variations.
9. **Keep the main path focused.** Descriptive headings, numbered steps for sequences, bullets for
   parallel items, tables for comparisons. Link to depth and alternatives instead of copying them.
10. **Put conditions at the point of use.** State the trigger and the action before or beside the
    affected step; keep unrelated exceptions off the main path.
11. **Cover common failures.** Use the recognizable symptom as the heading, then how to check the
    cause, recover, and confirm the fix.

The principles draw on [Thinking in React](https://react.dev/learn/thinking-in-react),
[You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect), and
[Zod's Basic usage](https://zod.dev/basics) as examples, not dependencies.
