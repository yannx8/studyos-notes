# StudyOS Notes

**Take lecture notes as fast as the teacher talks.** Type `/` for a definition, theorem or exercise block. Type `\sigma` for σ. Hit `##` and the headings number themselves. Tables grow as you write.

![StudyOS Notes: numbered headings, the / menu, symbols by name, arrows as you type](https://raw.githubusercontent.com/yannx8/studyos-notes/main/docs/demo.gif)

Made by a student, for students (maths, engineering, computer science, any course heavy on formulas and structure). Works on desktop and mobile. Everything stays plain Markdown, so your notes are yours.

## Start in 30 seconds

1. Settings > Community plugins > Browse > search **StudyOS Notes** > Install > Enable.
2. In any note, type `/` at the start of a line (blocks) or `\sigma` (symbols). That works everywhere.
3. For the class-note features below, give the note the property `type: lecture` (or `type: class-note`).

## What works where

**In every note:** the `/` blocks menu, symbols by name, arrows and signs as you type (`->`, `x^2`, `q_0`), tables you can grow, the formatting bar, lettered lists.

**In class notes** (a note with `type: lecture` or `type: class-note`): numbered headings that stay in order, line-start shortcuts, word completion and typo fixes learned from your own notes, Format note (AI), Pages per class day.

**In the StudyOS vault only:** Photos → notes (it files each photo into the right course and lecture, so it needs the StudyOS course structure), course-aware quick search, phone/PC sync merge. Outside that vault these commands tell you so and do nothing.

## What you get

### Write faster
- **`/` menu of study blocks.** Part, Section, Definition, Example, Important, Exam tip, Exercise (numbered), Solution (folded), Theorem, Method, Summary, Self-test, Table, Formula, Fraction, Matrix, System of equations, Sum, Integral, Limit, Truth table, lists, Code, Drawing (needs the free Excalidraw plugin), Mind map (canvas), Divider. A few letters filter it: `/def`, `/ex`, `/tab`, `/matrice`. Two letters of a symbol's name also list that symbol: `/union` gives ∪.
- **About 280 symbols by name, in English and French.** `\sigma` σ, `\in` ∈, `\to` →, `\reunion` ∪, `\pour-tout` ∀, `\appartient` ∈. Greek, arrows, logic, sets, relations, operators, fractions, units. `\` alone lists the symbols already in your note, then your recent ones. On a French keyboard, where `\` is AltGr+8, type `/` and the name instead.
- **Signs as you type.** `->` becomes →, `=>` ⇒, `<=` ≤, `>=` ≥, `!=` ≠, `x^2` x², `q_0` q₀, `x^{n+1}` xⁿ⁺¹. Ctrl+Z gives back what you typed.
- **Tables you can grow.** `/table` picks the size on a grid. Hover a table for a bar to add or delete rows and columns.
- **Formatting bar** over any selection: bold, highlight, italic, strike, code, superscript, subscript, math, and braces with a label on formulas.
- **Numbered headings** (class notes): `##` + space starts a part (I.), `###` a section (1.), `####` a subsection (1.1). Four numbering styles. Lettered lists: `a)` then Enter gives `b)`.
- **Writing help** (class notes): word completion in grey, next-word prediction and obvious typo fixes, learned from your own notes, offline, in any language. Each part can be turned off.
- **Format note** (class notes, needs your own Gemini or Groq key): tidies a messy lecture note. Leave a line like `@ai add a comparison table` to steer it.

### Capture and organise (StudyOS vault)
- **Photos → notes.** Photos of the board or a notebook page are saved at once, even offline. When online an AI model reads them and proposes where each part belongs, with sketches cropped out as images. You review, then insert.
- **Quick search** (Ctrl+Shift+K): courses, lectures, TD, TP, exams and assignments, English and French.
- **Phone and PC in sync.** With Syncthing, notes edited on both devices are merged instead of duplicated.

## Commands

Highlight selection, insert a table, add or delete a row or column, renumber headings, insert a block, quick search. Defaults: Ctrl+Shift+K quick search, Ctrl+Alt+T insert a table. Set your own in Settings > Hotkeys.

## Screenshots

| | |
| --- | --- |
| ![Numbered heading](https://raw.githubusercontent.com/yannx8/studyos-notes/main/docs/shot-1-numbered-heading.png) | ![The / menu](https://raw.githubusercontent.com/yannx8/studyos-notes/main/docs/shot-2-slash-menu.png) |
| `##` + Space: a numbered part | `/def`: the blocks menu |
| ![Symbols by name](https://raw.githubusercontent.com/yannx8/studyos-notes/main/docs/shot-3-symbols.png) | ![A finished note](https://raw.githubusercontent.com/yannx8/studyos-notes/main/docs/shot-4-finished-note.png) |
| `\Sigma`: Σ and its neighbours | A finished note |

## Privacy and network use

Typing features, symbols, tables and writing help run on your device and send nothing anywhere. Only **Format note** uses the network (and **Photos → notes** in the StudyOS vault edition), and only if you add your own API key in the plugin settings: the note text (or photos) you choose goes to Google Gemini or Groq (or Anthropic if you use that key), under your own account. Keys are stored in the plugin settings (an option keeps them on each device only, not in the synced settings file). I run no server and need no account.

## StudyOS

StudyOS Notes is the note-taking engine of **StudyOS**, a complete Obsidian vault for students (timetable, deadlines, marks, reviews, NotebookLM per course). The plugin works on its own in any vault.

## Support

StudyOS Notes is free. If it saves you time in class, [buy me a coffee](https://buymeacoffee.com/yanndjoko18).

## License

Source available under the [PolyForm Noncommercial License 1.0.0](LICENSE): free for personal, study and other noncommercial use, including changing it for yourself. Selling it, or using it in a paid product, is not allowed without written permission from Y-Labs.

## Build

`npm run build` writes the store `main.js` from `notes.src.js`, `photos.src.js`, `photos.store.js`, `sync.src.js`, `search.src.js` and `symbols.js` (no dependencies). `npm run build:vault` writes the full StudyOS vault build (Photos → notes, Hivi bridge, timetable import) to `dist-vault/main.js`.
