# Case study: when a precaution becomes a product requirement

A request for a convenient client update turned into a proposal to coordinate
work across every open tab. The extra guarantee survived a redesign because
the review questioned the mechanism while taking the guarantee for granted.

## The original problem

After a deployment, a tab kept running the previous JavaScript until it was
closed and reopened. The service worker served the cached application while
its fully installed replacement waited for open tabs to close. The policy at
the time avoided forced reloads during calls.

The first proposal offered an update notice. Its reload action grew to include
saving drafts, checking calls and uploads, and accounting for work in other
tabs. This assumed that an intentional update had to leave every other tab
undisturbed.

## How the extra guarantee survived simplification

To simplify the reload action, the next proposal let tabs update independently.
Online navigation would fetch fresh HTML while the service worker kept its
usual waiting lifecycle. A page could then be current even though a new worker
was waiting. Detecting a stale page would have required another signal. The
proposal added a build ID and polling for `/version.json`.

A version file could support independent updates. But the original request
only required a convenient way to accept the deployed client. The standard
PWA prompt could offer a fully installed update and activate the waiting worker
on acceptance. The tradeoff was that other tabs could reload too.

## What changed the assessment

The first proposal treated calls as a blocker before checking
[call recovery](../media.md#user-visible-contract). The client already tried
to rejoin after revalidating access and preserved the mute preference. A person
might need to enable audio again and would have to restart camera or screen
sharing. Those interruptions had different consequences from losing unsaved
work. Someone choosing an update could accept them even when an automatic
background reload would be disruptive.

The two-tab example came from a Codex warning that the same session was open
elsewhere. In vaskel. the concern was conflicting work while composing or
sending. Giving each [saved draft](../client-storage.md#authored-drafts) one
editor protects its uploads and Send while allowing another tab to write an
independent draft in the same channel. An update can proceed without checking
every editor.

## Evidence and limits

This account draws on the design discussion and inspection of the application
and PWA library before implementation. The
[offline-shell contract](../client-storage.md#offline-application-shell)
describes the adopted update action, recovery and browser evidence. Local
fixtures do not establish how a deployed upgrade behaves during a live call.
