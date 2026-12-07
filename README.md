# StudyOS Notes

**Take lecture notes as fast as the teacher talks.** Type `/` for a definition, theorem or exercise block. Type `\sigma` for σ. Hit `##` and the headings number themselves. Snap the board and get clean notes filed in the right lecture.

![StudyOS Notes: numbered headings, the / menu, symbols by name, arrows as you type](https://raw.githubusercontent.com/yannx8/studyos-notes/main/docs/demo.gif)

Made by a student, for students (maths, engineering, computer science, any course heavy on formulas and structure). Works on desktop and mobile. Everything stays plain Markdown, so your notes are yours.

## Start in 30 seconds

1. Settings > Community plugins > Browse > search **StudyOS Notes** > Install > Enable.
2. Open a note and add `numbered: true` (or `type: lecture`) to its properties. This turns on the class-note features. You can also turn them on for every note in the plugin settings.
3. Type `/` at the start of a line. Done.

## What you get

### Write faster
- **`/` menu of study blocks.** Part, Section, Definition, Example, Important, Exam tip, Exercise (numbered), Solution (folded), Theorem, Method, Summary, Self-test, Table, Formula, lists, Code, Drawing (Excalidraw), Mind map (canvas), Board photo, Divider. A few letters filter it: `/def`, `/ex`, `/tab`.
- **About 260 symbols by name.** `\sigma` σ, `\in` ∈, `\to` →. Greek, arrows, logic, sets, relations, operators, fractions, units. `\` alone lists the symbols already in your note, then your recent ones.
- **Signs as you type.** `->` becomes →, `=>` ⇒, `<=` ≤, `>=` ≥, `!=` ≠, `x^2` x², `q_0` q₀, `x^{n+1}` xⁿ⁺¹. Ctrl+Z gives back what you typed.
- **Numbered headings that stay in order.** `##` + space starts a part (I.), `###` a section (1.), `####` a subsection (1.1). Four numbering styles.
- **Tables you can grow.** `/table` picks the size on a grid. Hover a table for a bar to add or delete rows and columns.
- **Lettered lists.** `a)` then Enter gives `b)`.
- **Formatting bar** over any selection: bold, highlight, italic, strike, code, superscript, subscript, math.
- **Writing help that learns from your own notes**, offline, in any language: word completion, next-word prediction, obvious typo fixes. Each part can be turned off.

### Capture and organise
- **Photos → notes.** Take photos of the board or a notebook page, or import a friend's notes. The photos are saved at once, even offline. When you are online an AI model reads them and proposes where each part belongs: a section of an existing lecture, or a new lecture. You review, then insert. Needs your own free Gemini or Groq key (see Privacy below).
- **Format note.** Messy typed lecture notes become structured study notes in one command (same keys).
- **Quick search** (Ctrl+Shift+K): one window over courses, lectures, TD, TP, exams and assignments, in English and French.
- **Phone and PC in sync.** If you use Syncthing, notes edited on both devices are merged instead of duplicated.

## Commands

Highlight selection, insert a table, add or delete a row or column, renumber headings, insert a block, Photos → notes, attach a photo or file, quick search. Hotkeys are yours to set in Settings > Hotkeys (only quick search has a default).

## Screenshots

| | |
| --- | --- |
| ![Numbered heading](https://raw.githubusercontent.com/yannx8/studyos-notes/main/docs/1-numbered-heading.png) | ![The / menu](https://raw.githubusercontent.com/yannx8/studyos-notes/main/docs/2-slash-menu.png) |
| `##` + Space: a numbered part | `/def`: the blocks menu |
| ![Symbols by name](https://raw.githubusercontent.com/yannx8/studyos-notes/main/docs/3-symbols.png) | ![A finished note](https://raw.githubusercontent.com/yannx8/studyos-notes/main/docs/4-finished-note.png) |
| `\Sig`: Σ and its neighbours | A finished note |

## Privacy and network use

Typing features, symbols, tables and writing help run on your device and send nothing anywhere. Only **Photos → notes** and **Format note** use the network, and only if you add your own API key in the plugin settings: the photos or note text you choose go to Google Gemini or Groq (or Anthropic if you use that key), under your own account. Keys are stored in the plugin settings (an option keeps them on each device only, not in the synced settings file). I run no server and need no account.

## StudyOS

StudyOS Notes is the note-taking engine of **StudyOS**, a complete Obsidian vault for students (timetable, deadlines, marks, reviews, NotebookLM per course). The plugin works on its own in any vault.

## Support

StudyOS Notes is free. If it saves you time in class, [buy me a coffee](https://buymeacoffee.com/yanndjoko18).

## License

Source available under the [PolyForm Noncommercial License 1.0.0](LICENSE): free for personal, study and other noncommercial use, including changing it for yourself. Selling it, or using it in a paid product, is not allowed without written permission from Y-Labs.

## Build

`npm run build` writes the store `main.js` from `notes.src.js`, `photos.src.js`, `photos.store.js`, `sync.src.js`, `search.src.js` and `symbols.js` (no dependencies). `npm run build:vault` writes the full StudyOS vault build (Photos → notes, Hivi bridge, timetable import) to `dist-vault/main.js`.
