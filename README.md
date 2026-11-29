# Margin

A private writing coach for technical documents, as a macOS desktop app. You write on a blank dark page; the coach's comments sit in the margin beside the words they are about; the coach itself is a small box in the corner.

- **Templates (skeleton library):** one-pager, design doc, RFC, ADR, API specification, technical specification, PRFAQ, tech strategy, incident postmortem, launch readiness (ORR), runbook, status update, blog post, LinkedIn post, X thread. **Custom types:** define your own (name, panel personas, one line per section with its question and reviewer checks), stored in the workspace `templates.json`. Each section carries the question it must answer and what reviewers check. *Which type?* in the Library runs the document-type router (pick from the reader's next action).
- **Doc Brief:** under the title: the ask, the reader and what they should do, their likely objection, the decision deadline, known numbers, non-goals. The coach judges every review against it.
- **Panel review and rubric:** *Review document* convenes three reviewer personas chosen by document type (Skeptical VP, Staff peer, On-call SRE, Implementing engineer, Finance/capacity owner, Future maintainer, Dependent team lead); each note names its reviewer, and the reply scores the eight-dimension rubric (bottom line, evidence, options, risk honesty, audience fit, structure, economy, actionability) with a SHIP / REVISE verdict, shown in the status bar.
- **Rehearse:** a third coach mode. The reviewer panel asks its questions one at a time; you answer; each answer is graded 1–5 and a good answer that the document does not yet say becomes a draft for the right section. The running score sits in the status bar.
- **Read as my reader:** the coach reads once as the reader in the Brief and leaves first-person reader notes on the text (where they stop trusting a number, where they skip, where they decide), plus the decision they walk away with: yes, ask, or no.
- **30-second read:** the coach reads only the title, first paragraph and headings and says what it thinks you are asking for. If that is not your ask, the structure is wrong.
- **Claims:** every claim and number in a section goes into a ledger with its source (brief, attachment, document, or unsupported). Unsupported claims are underlined like any other note.
- **Auto-advance:** when a section passes all its checks, the coach says so and offers the weakest remaining section.
- **⌘K palette** for every action, a first-run tour, Undo after Accept, and a Library that shows each document's readiness and deadline.
- **Learn the house standard**: derive a document type and style rules from one to three exemplar documents.
- **Workspace memory** (the coach sees the openings of your other documents and flags contradictions) and **evidence per claim** (attach the file that proves a claim; the ledger and packet show it).
- **Review packet** export, **Record the real review** (1–5, shown per document and as a workspace average) and **Pull comments from Confluence** into Learn from feedback.
- **Review what changed**: after edits, only the changed sections go to the coach, which marks the earlier notes your edits settle as addressed. **Ship gate**: *Ship n/5* in the status bar and a checklist before copy/save/publish (high notes, unsourced claims, slop, panel verdict, reader verdict).
- **Draft the document** from notes: one draft per template section, facts kept exactly, `[TODO]` where a fact is missing, *Use all drafts* in one click. A no-slop rule set governs every draft and fix, and a model-free **Slop** meter in the status bar underlines machine-prose tells (jargon, filler, em dashes, binary contrasts) with plain replacements.
- **Options table** and **TL;DR** (20-second and 2-minute versions, with a "since the last review" line on re-runs) in interview mode.
- **Draw:** select a paragraph that describes a flow, press *Draw* in the toolbar, and the coach returns a diagram spec that the app lays out as an editable Excalidraw drawing.
- **Lessons that teach:** every repeated English rule has a *Teach me* button (three sentences and one exercise); the Lessons popover shows the English-note count per review so you can watch it fall.
- **Learn from feedback:** paste the comments real reviewers gave; the coach compares them with its own notes and writes calibration lines into the workspace `feedback.md`, which every later panel reads.
- **History:** a Markdown snapshot after every review, with a line diff against the current text and the rubric trend.
- **Publish to Confluence:** Export → *Publish to Confluence…* creates a page under a parent page (or updates the one it created). Diagrams and images stay in Margin.
- **Dictation:** macOS dictation works in the editor (press fn twice); *Reshape dictation* turns the rough spoken text into clean prose.
- **Style rules:** a workspace `style.md` (built-in default provided), editable in Settings, applied in every review; *Lint* checks the document against it. **Thesis** (interview mode) returns the bottom line, the ask and three claims, or THESIS BLOCKED with the questions to answer first.
- **Start anywhere:** a blank page, rough notes in the *Notes* tab, or a pasted draft. The bars in the left margin are the sections the chosen template usually needs: solid when written, dotted when not yet added; click one to add it.
- **Interview me:** the coach asks one question at a time and turns your answers into clean section drafts.
- **Coaching inside the document, Grammarly-style:** the text stays clean. Notes are underlines on the words; a small badge at the end of each heading shows the section's status and how many notes are open. Click, hover, or put the caret on an underline for that note's popup (with Accept for English fixes); click a badge for the section's goal, the reviewer checks (pass / partial / fail after a review), its section-level notes and the next action. Under the title, *For whom* and *so that they…* shape every review.
- **Lessons:** the English rules you keep hitting are tallied in the panel.
- **Review:** one request returns everything: each note pinned to the exact words it is about, with a severity and, where one exists, a replacement (`fix`). English notes show as wavy underlines; hover for the suggestion and press Accept to change the text in place. The app checks every quote against the document and sends the ones that do not match back once for correction, so notes stay grounded in your text.
- **Context:** drop or add files (notes, specs, tickets, CSV, code, PDFs, screenshots) in the panel; the coach reads them with your document. PDFs are text-extracted in the app; images go to the model as images.
- **Guide:** the *Guide* tab is the writing standard the coach reviews against (`static/guide.md`): audience first, lead with the point, numbers over adjectives, show the alternatives, be honest about risk.
- A Notion-style block editor:
  - hover a block for `+` (add below) and `⋮⋮` (drag to move; click for Turn into, Duplicate, Move, Delete)
  - `/` for blocks: text, section, subheading, lists, to-dos, code with highlighting, quote, table, divider
  - Markdown shortcuts as you type (`## `, `- `, `[ ] `, ```` ``` ````, `> `, `**bold**`), and pasted Markdown becomes blocks
  - keyboard: `⌘⇧↑/↓` move block, `⌘D` duplicate, `⌘⇧⌫` delete, `⌘⌥0-9` turn into, `Esc` select block then `↑/↓`, `⌘K` link
  - select text for a toolbar: turn into, bold, italic, underline, strike, code, link
- No side panels: the coach is a chat bar at the bottom (the conversation folds up above it and shows the current section's status), a Word-style status bar at the very bottom carries the insights (page, words, reading time, sections written and ready, open notes, last review, Lessons), and context files live in the **Context** tab or arrive by dropping files onto the document. `⌘\` hides the coach and the bars. Select any sentence and press *✦ Ask coach* to send just that part.
- Click a draft to put it into your doc (with undo). *Export* copies Markdown or saves a `.md` file to Downloads.

**Site and manual:** https://heapworks-in.github.io/margin (the same manual is in the app under *Help*). Local-model tuning: [docs/local-models.md](docs/local-models.md).

## Install

```bash
brew tap heapworks-in/tap
brew install --cask margin
```

Or download the `.dmg` from the [releases page](https://github.com/heapworks-in/margin/releases). Needs macOS on
Apple Silicon, Node.js, and Claude Code logged in (`claude`, then `/login`) for the bundled coach. The build is not
signed yet, so macOS warns once: right-click `Margin.app` and choose *Open*, or run
`xattr -dr com.apple.quarantine /Applications/Margin.app`.

## Workspaces

A workspace is a folder (default `~/Documents/Margin` (an existing `~/Documents/Margin` keeps being used)) with `workspace.json`, `documents/`, `diagrams/` and
`files/`. You can have several and switch between them from the Library (the Margin name or the workspace name
in the header takes you there). Each document is a folder under `documents/` holding `document.json` (text,
comments, check verdicts, chat, audience), `document.md` (a Markdown copy kept current) and `assets/` (its images
and diagrams). `diagrams/` holds standalone Excalidraw drawings (`.svg` + `.excalidraw`) you can edit and insert
into any document; `files/` holds shared context any document can attach.

## Import

From the Library, *Import…* creates a document from a Markdown, text or HTML file, a Word `.docx` (converted in
the app with mammoth), or a Confluence Cloud page by link with your Atlassian email and an API token (fetched on
the Rust side; page text, headings, lists, tables and code come across, images stay in Confluence). Pasting from
Confluence or Word into the editor also works.

## Diagrams and images

Type `/diagram` (or pick Diagram from the `/` menu) to draw in Excalidraw inside the app. *Insert into document*
places it as an SVG block; double-click it to edit again. Paste or drop image files into the text to insert them.
Images and diagrams are saved under the document's `assets/` folder and referenced from the Markdown copy.

## Settings (⚙ in the header)

- **Default data folder**: which workspace the app opens with.
- **Projects**: *New project…* creates the whole folder structure from a name; a **Context** tab manages the project's files (add files or folders, pin for every document, notes, previews) with per-document ticks and attachments in the same place.
- **Lead me (⌥L)**: when you are stuck, the coach asks one question at a time (aloud if you like), you answer by voice, and your answers become the document in your own words; it never writes content you did not say.
- **Write fast**: ⌥D dictation through whisper.cpp on your Mac, cleaned into prose by the quick coach; live English fixes underlined in the paragraph you pause on.
- **Quick and deep coach**: conversational turns can go to a fast or free coach (a local model, Haiku) while reviews, the panel, the reader and rehearsals stay on the main one; each turn sends only the section and history it needs.
- **Coach agent**: Claude Code (bundled, uses your Claude login), a **local model** through Ollama / LM Studio / llama.cpp / vLLM (OpenAI chat API; no tokens, nothing leaves the machine), or an agent Margin finds on your PATH at startup:
  Devin (`devin acp`), your own Claude Code ACP install (`claude-code-acp`), Codex (`codex-acp`), Gemini CLI
  (`gemini --acp`), Goose (`goose acp`). Nothing to configure: pick one. Anything else goes in as a custom command.
- **Model** (`claude-opus-5-5` by default), **effort** (low … max), **skills** to preload (Claude Code skill names),
  and whether to load your own Claude Code user settings (off by default: the coach stays isolated).

## Offline

Everything in the app is local except the coach itself, which talks to the agent you configured: the UI fonts,
Excalidraw and its fonts, the Word converter and the writing guide all ship inside the app. Excalidraw's shape
library is stored in the workspace (`diagrams/library.json`); load `.excalidrawlib` files from disk through its
library menu. The link to the public library site is removed.

## How it talks to Claude

No API key. The Rust backend (`src-tauri/src/acp.rs`) runs Claude Code's [Agent Client Protocol](https://agentclientprotocol.com)
adapter (`@agentclientprotocol/claude-agent-acp`, bundled in the app) and uses your Claude Code login. Each coach reply
runs in a fresh session with no tools, an empty working folder, and none of your Claude Code settings, hooks or CLAUDE.md files.

## Needs

- Node.js (found through your login shell, so nvm works; or set `DOCU_COACH_NODE=/path/to/node`)
- Claude Code logged in: run `claude`, then `/login`

## Develop and build

```bash
npm install                 # the editor's build tools
(cd agent && npm install)   # the ACP adapter, bundled into the app
npm run build               # editor (editor/main.js) and the Excalidraw modal (editor/diagram.jsx) -> static/vendor/
cd src-tauri
cargo tauri dev             # run with live reload of static/index.html
cargo tauri build           # -> target/release/bundle/macos/Margin.app and a .dmg under bundle/dmg/
cargo test                  # prompt tests; `cargo test -- --include-ignored` also runs a real Claude round trip
cargo test grounding -- --ignored --nocapture   # real review of a sample doc: every quote must exist in the text
```

Layout: `static/index.html` is the UI; `editor/main.js` is the document editor (Tiptap), bundled into `static/vendor/editor.js`. `src-tauri/src/` has `main.rs` (commands), `acp.rs` (ACP client),
`prompt.rs` and `coach_prompt.md` (what the coach is told).

The document and chat are saved in the app's local storage.
