# Measurement

Read when planning launch tracking or reading results. Agree the success measure in the
[brief](brief.md) first. Adding tracking is a project change and needs a request; it follows the
project's existing analytics tool and consent rules.

## Funnel events

Track three steps, each tagged as coming from the landing surface:

| Event | When it fires | Properties |
| --- | --- | --- |
| `landing_action_clicked` | The primary action is clicked or tapped. | `surface: "landing"`, `page`, `variant` when testing |
| `signup_started` or `contact_started` | The signup or contact flow opens. | `surface: "landing"` |
| `signup_completed` or `contact_completed` | The flow finishes, confirmed on the server. | `surface: "landing"` |

Use the project's event names if it has them. Fire completion on the server where possible, so
blockers and closed tabs don't lose it. Read the funnel as rates between steps, not raw counts.

## Privacy-first defaults

- No session replay and no heatmaps.
- Respect the project's consent setting; without consent, send nothing that identifies a person.
- Send no form contents, emails, names, or free text in events.
- Keep campaign parameters (`utm_*`) only as event properties, not as a personal profile.
- Keep retention to what the project already allows.

## Reading results

Wait for the date set in the brief, and for enough visitors (see [low traffic](low-traffic.md)).
Report the success measure against its baseline, with the visitor count and the dates. Note anything
else that changed in the same period, such as a campaign, a price change, or an outage. These are
observations, not proof that the page caused the change.

## Speed after launch

Watch real-user Largest Contentful Paint and Cumulative Layout Shift alongside the lab budgets in
[checks](checks.md). Lab scores can pass while real phones on slow networks don't.
