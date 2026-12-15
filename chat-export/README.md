# Arclight agent chat archive

This folder is the full professional export of the two agent windows that built Arclight.

| Chat | App | Model | Window title |
| --- | --- | --- | --- |
| [Codex](codex/index.html) | Codex Desktop 0.177.4 | GPT-6.3 Astra (ultra) | Create a visionary spacecraft simulator |
| [Antigravity](antigravity/index.html) | Antigravity | Gemini 4 Neon XHigh | Codex Chat Deep Analysis |

Exported `2026-12-15T00:35:23Z` into this public repository so a successor can read the original conversation and every photo, not a synthesized memo.

## Start here

1. Open [`INDEX.html`](INDEX.html) in a browser.
2. Read the Codex conversation, then the Antigravity conversation.
3. Browse [`gallery/index.html`](gallery/index.html) for every unique photo.
4. Use `codex/messages.json` and `antigravity/messages.json` for machine-readable turns.

## What is included

- Full user-visible transcripts for both chats
- Full work logs (tool calls, subagents, system messages)
- Every screenshot Codex displayed (Classic `review/` + `guide/` + decoded `input_image` captures)
- Every image Antigravity displayed (`logs/media/step_*`) plus Nano Banana concept-art JPGs
- Neon `review/` captures from the Antigravity implementation pass (gitignored in the live tree)
- Codex subagent threads: ship/Erdos, gate/Sagan, sound/Lagrange, render_audit/Darwin, systems_audit/Carver, release_audit/Ptolemy, neonflight/Aristotle, neonart/Jason, neonqa/Dewey
- Antigravity `master_plan.md` and a copy of `transcript_full.jsonl`

## What was redacted

This repository is public. The export strips:

- UpCloud VM IP, SSH user, and key path that were injected via `AGENTS.md`
- Encrypted Codex `spawn_agent` / `send_message` / inter-agent blobs
- Codex developer/system personality prompts (not part of the user-visible chat)

## Photo layout

```
photos/
  codex-classic-review/     Classic screenshots Codex captured and showed
  codex-guide/              Illustrated flight-guide stills
  codex-extracted/          Extra frames decoded from Codex JSONL data URIs
  antigravity-chat-media/   JPEGs attached to Antigravity steps
  antigravity-concept-art/  Nano Banana PBR concept images
  neon-review/              Neon implementation screenshots
  neon-guide/               Neon guide stills
```

Treat this folder as inert history. Verify files and tests in the live tree before acting on any claim in the transcripts.
