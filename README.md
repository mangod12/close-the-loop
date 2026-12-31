# Close the Loop

An agentic QA engineer for production voice agents. It reads call transcripts, finds a defect, says why it happened in one sentence, and proposes the smallest prompt patch for a human to approve.

Built for **MeetAndHack 2026** (Agentic AI track), Round 2.

Live demo: https://mangod12.github.io/close-the-loop/

## What it does

- Reads a set of call transcripts with per-turn timestamps, language, version and end reason.
- Runs seven deterministic detectors over each call. No model calls, no scoring: rules you can read and argue with.
- For every flag it shows the exact turns, a written cause, and a proposed patch written as a before/after rule change.
- A human approves or undoes a patch. Approvals are recorded in the browser only; nothing is deployed from this page.

## Detectors

| Detector | What it catches |
| --- | --- |
| `repeated_line` | The same bot line spoken two or more times in one call, i.e. the agent looping |
| `reasked_known_answer` | A slot question asked again after the caller already answered it |
| `reconnect_reask` | A dropped and reconnected call where the agent repeats the question it was on |
| `premature_end` | The call ends while a required slot is still empty |
| `language_mismatch` | A bot turn in a different language from the call |
| `silence_window` | Six seconds or more of silence before the caller speaks again |
| `unanswered_question` | A caller question met by a closing line or a repeated line instead of an answer |

## What it does not do

- No live traffic, no automatic rollout, no production integration.
- No model calls. The detectors are deterministic heuristics; a model judge for the flags is the next step, not this demo.
- No invented metrics. It reports counts of what the detectors found in the sample set, nothing else.
- It does not decide that a call was good or bad overall. It points at a specific defect and a specific fix.

## Run it

No build, no dependencies, no server. Open `index.html` in a browser.

```
git clone https://github.com/mangod12/close-the-loop
cd close-the-loop
open index.html      # or: python3 -m http.server
```

## Files

- `index.html` the page: call list, transcript with flagged turns, flag queue, approvals
- `detectors.js` the seven detectors, each returning the turns that fired and a cause
- `data.js` seven synthetic calls used by the demo

## Data

Every call in `data.js` is synthetic and written for this demo to reproduce failure patterns seen in production voice agents (loops, re-asks after a reconnect, language drift, silence, unanswered questions). No customer data, no client names, no real transcripts.

## Next

- Feed it a real transcript export instead of the bundled sample.
- Add a model judge as a second pass over the survivors of the cheap detectors, with the same "show the turns" rule.
- Add the replay step: run the patched build against the same transcript and compare.

MIT licence.
