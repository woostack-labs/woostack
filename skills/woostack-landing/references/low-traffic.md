# Low traffic

Read before choosing how to test a change to the page. Most landing pages don't get enough visitors
for a reliable A/B test of small changes. Pick the method from the traffic you have.

## Sample size

Total visitors across two variants needed to detect a relative lift at 95% confidence and 80%
power. Each variant needs n = 16 × p × (1 − p) / d², where p is the baseline rate and d the
absolute difference (a 20% lift on 2% is d = 0.004).

| Baseline rate | 10% lift | 20% lift | 50% lift |
| --- | --- | --- | --- |
| 1% | about 317,000 | about 79,000 | about 12,700 |
| 2% | about 157,000 | about 39,000 | about 6,300 |
| 5% | about 61,000 | about 15,000 | about 2,400 |
| 10% | about 29,000 | about 7,200 | about 1,200 |

This is the common rule of thumb; exact calculators differ by a few percent. Treat the figures as
orders of magnitude: a small lift on a small page is out of reach. Decide the size before the test
and don't stop early because one variant looks ahead.

## Choosing a method

| Traffic | Method |
| --- | --- |
| Enough for the lift you expect | A/B test very different page concepts, not button colours. |
| Not enough | Compare before and after over equal periods, using micro-conversions with a guardrail. |
| Very little | Run the [five-second test](five-second-test.md) and desirability test with people, and read the funnel qualitatively. |

## A/B tests

- Test concepts that differ a lot: a different headline promise, hero, or page structure.
- Assign the variant on the server with a feature flag evaluated before the page renders, so
  there is no flicker and no swap after load.
- Keep each visitor in one variant, decide the sample size and end date first, and read the result
  once at the end.

## Before and after

Change one thing, then compare equal periods before and after: the same weekdays, no campaign
launch in one period only. Note other changes in the same window. The result is an observation,
not proof.

## Micro-conversions with a guardrail

When completions are too rare to read, measure an earlier step that moves more often, such as the
primary action click rate. Pair it with a guardrail metric that must not get worse, such as the
completion rate or the share of signups that become active. A click-rate gain with a worse
guardrail is not a win.
