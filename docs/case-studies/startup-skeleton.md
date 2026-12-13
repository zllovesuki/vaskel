# Case study: when a loading fix needed a smaller product problem

The original design from 17 September 2026 covered the entire workspace with a
skeleton until the first conversation was ready. The
[current startup design](../frontend.md#startup-and-reconnect) lets sections
load independently after the account check.

## The actual problem

During a warm reload of a DM deep link in local development, the screen went
from two loading messages to “This conversation isn't available” and a
reconnect banner, then a chat skeleton and finally the messages. The header
moved when the banner disappeared. An ordinary reload looked like a failure.

The report placed those changes roughly 0.8 to 2.4 seconds after navigation.
It came from the design discussion in Claude Code session
`d9a7eaa6-3410-4cf2-90f7-c2406ed12fca`. Cold production timing was unmeasured.

## How the discussion grew

The first proposal dismissed a loading overlay on the assumption that a timer
would hide the false messages. Yet the request left open what would dismiss
the overlay. A real readiness signal could serve that purpose.

The next design revealed the sidebar and header before the messages. To decide
when to show “unavailable,” the view tried to infer whether directory paging
had finished and whether a lookup was active or stalled. These checks disagreed
with automatic paging and could mistake retained data for a fresh result. A
network interruption could end the startup phase without resolving access.
One revision also disabled mobile navigation while waiting.

## The reset

Was early access to the sidebar worth a second set of readiness checks?
At the time the access coordinator already checked identity, authorized
navigation and loaded the selected conversation's initial snapshot. Waiting
for that result let the view drop its own directory and lookup checks.

The workspace stayed mounted under the cover so initialization could finish.
Hidden controls were inert and absent from the accessibility tree. Success
revealed both panes together. Failure offered Retry in the same frame.
Once the workspace opened, a lost connection left the conversation, draft,
navigation and call controls visible with connection feedback.

## Limits of the lesson

The cover made sense while the coordinator owned a bounded check for the whole
initial view. Today a known conversation can open while directory discovery
is still pending. Waiting for both would delay usable work. Each route owns
its data requirements, so the sidebar can load independently without deciding
whether the conversation exists.

The [cold deep-link test](../../tests/e2e/startup.spec.ts) holds the directory
response while the conversation opens and checks layout in the built app.
Static markup alone cannot establish that the header stays put. See
[frontend verification](../frontend.md#verification) for the limits of that evidence.
