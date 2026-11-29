# Ostler Glance: Even Realities G2 ("Heads Up" hackathon, 23–29 Nov 2026)

A first-meeting memory for G2 smart glasses: catch a new person's
name/company/role from conversation, farm a person card at the end of the
meeting, and recall it the next time you meet them.

## Pitch

"Names are everyone's nemesis. Ostler Glance never forgets one."

## The demo (G2 display, captured on the Even simulator)

Live catch of a first meeting, held on screen:

![Caught name: Eleanor Marsh, a first meeting caught mid-introduction](shots/catch-eleanor-marsh.png)

The promise ledger: what you owe, with absolute dates:

![Promise ledger: "→ you owe: Talk abstract, DUE 14 NOV"](shots/promise-ledger.png)



## Quickstart (fixture mode, no keys)

Prerequisites: Node 22+, npm, and the Even Hub simulator
(`npm install -g @evenrealities/evenhub-simulator`). Three terminals:

1. Backend (port 8471, fictional fixture, no keys needed):
   `cd backend && node server.js`
2. App (Vite dev server):
   `cd glasses-app && npm install && VITE_API_BASE=http://localhost:8471 npm run dev`
   (add `VITE_STT_BASE=<your-whisper-service>` to enable live capture
   windows; without it, pairing and cards still work)
3. Simulator:
   `evenhub-simulator http://localhost:5173 --automation-port 9898`

Pairing code: `7391-2248` (env `PAIR_CODE`). With only step 1+2+3 the
app shows the glance card and ledger; capture requires a faster-whisper
service behind `VITE_STT_BASE` (the `stt/` reference server is
Studio-side). `npm test` in `backend/` runs the contract suite.

## Runtime honesty: mock vs live

The default mode is a labeled MOCK of the Google Workspace APIs so the
full loop (Calendar recall, Gmail one-tap act, Contacts farming write)
runs anywhere with no keys: `backend/integrations/google.mock.js`
returns canned responses in the real Google API shapes, dressed in the
project's fiction. `GET /v1/integrations/status` reports `mock`.
Live mode is one step: put OAuth credentials in `.env`
(`GOOGLE_OAUTH_REFRESH_TOKEN`, `GOOGLE_CLIENT_ID`,
`GOOGLE_CLIENT_SECRET`) and `backend/integrations/google.js` makes the
real calls (Calendar `events.list`, Gmail `drafts.create` + send,
People API `createContact`); the status endpoint then reports `live`.
The film shows product intent; this section and the status endpoint
carry the runtime truth.

## Setup: live integrations vs fixture mode

The backend runs real Google Workspace code paths, env-keyed. Without
keys it serves the fictional fixture and labels every write as such on
screen.

- Google Workspace (Calendar, Gmail, Contacts): set
  `GOOGLE_OAUTH_REFRESH_TOKEN`, `GOOGLE_CLIENT_ID`,
  `GOOGLE_CLIENT_SECRET`. With keys, the next-event recall reads
  Calendar `events.list`, the one-tap act runs Gmail
  `drafts.create` then `drafts.send` from the owner's account, and a
  caught name writes a People API contact with a "first met" note.
  Without keys, all three run the fixture (recorded as mock).
  `GET /v1/integrations/status` reports live vs fixture.
- Extraction (farming): local ollama by default
  (`OLLAMA_BASE`, model `qwen2.5:7b`; no vendor cloud required).
  `PROVIDER=openrouter` plus `OPENROUTER_API_KEY` routes the same
  two-call prompts through OpenRouter with an open-weights model: a
  one-env-var fallback for hardware that cannot run the tier model.
  Inference only; OpenRouter is never used for STT.
- Speech-to-text: local faster-whisper (BYO tool). Audio is
  transcribed and deleted; the API is text-in only.

## Architecture (this week)

- `glasses-app/`; G2 app (Even Hub SDK, TypeScript, Vite), scaffolded from
  the official `evenhub-templates/minimal`. Pairing-code sign-in (Google
  sign-in does not work in the WebView). Tap-to-start capture only, with a
  visible "Transcribing…" cue while capturing.
- `backend/`; text-in HTTP API (`API_CONTRACT.yaml`, OpenAPI 3.1). The
  backend contract is **text-only**: no raw audio endpoint exists; any
  audio content-type is refused.
- `stt/`; Studio-side faster-whisper service. The WebView streams
  16 kHz PCM from the mic; Whisper transcribes it; **audio is held in
  memory only and released after each request; never written to disk.**

## Models; all local, no cloud in the loop

- Speech-to-text: faster-whisper **base** on the Studio's MPS backend for
  live capture windows; small available for offline/farming-quality runs.
- Extraction (farming meeting artefacts): **qwen2.5:7b via local ollama**,
  two-call architecture; a promises-only call (the promise ledger is the
  differentiator, so it gets a dedicated, verifiable extraction) plus a
  four-artefact call (summary, to-dos, cleaned transcript, details).
  Extraction runs on qwen2.5:7b locally via ollama; no cloud model in the
  loop.

## Privacy

Nothing in this demo touches a cloud model; both Whisper and the
extraction model run on the owner's own machine. Audio is transcribed and
deleted; the STT service writes nothing to disk (tested). Notes live in
files the owner controls. Capture is tap-to-start, never always-on, with a
visible transcribing indicator. No voice print / speaker identification:
recall triggers are calendar/event match and name-said only.

## Fictional demo world

All people, companies and meetings are invented. See `FICTIONAL_WORLD.md`
for the canonical fixture. No real data is used anywhere in tests or demos.

## Development status

Built during the hackathon week (23–29 Nov 2026). Pre-existing tooling
(ollama runtime, faster-whisper libraries, Even Hub SDK packages) is
installed from public registries; all application code here was written
during the week. Backend tests: `node --test` in `backend/`.

## Rights

Open repo; viewing for judging; all rights reserved. No open-source
licence is granted, no licence file is included, and outside contributions
are not accepted. All fictional people, companies and meetings are
inventions; any resemblance to real persons or businesses is coincidental.
