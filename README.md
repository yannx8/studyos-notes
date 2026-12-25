# StudyOS Notes

**Take lecture notes as fast as the teacher talks.** Type `/` for a definition, theorem or exercise block. Type `\sigma` for σ. Hit `##` and the headings number themselves. Tables grow as you write.

![StudyOS Notes in Obsidian: a numbered heading, the / menu, symbols by name, arrows and powers as you type](https://raw.githubusercontent.com/yannx8/studyos-notes/main/docs/demo.gif)

Made by a student, for students (maths, engineering, computer science, any course heavy on formulas and structure). Works on desktop and mobile. Everything stays plain Markdown, so your notes are yours.

**Current version: 1.1.7** (December 2026). [What's new](#whats-new) · [All releases](https://github.com/yannx8/studyos-notes/releases)

## Start in 30 seconds

1. Settings > Community plugins > Browse > search **StudyOS Notes** > Install > Enable.
2. In any note, type `/` at the start of a line (blocks) or `\sigma` (symbols). That works everywhere.
3. For the class-note features below, give the note the property `type: lecture` (or `type: class-note`).

## What works where

**In every note:** the `/` blocks menu, symbols by name, arrows and signs as you type (`->`, `x^2`, `q_0`), tables you can grow, the formatting bar, lettered lists.

**In class notes** (a note with `type: lecture` or `type: class-note`): numbered headings that stay in order, line-start shortcuts, word completion and typo fixes learned from your own notes, Format note (AI), Pages per class day, compact tables and a highlight that stays readable on the dark theme.

## What you get

### Write faster
- **`/` menu of study blocks.** Part, Section, Definition, Example, Important, Exam tip, Exercise (numbered), Solution (folded), Theorem, Method, Summary, Self-test, Table, Formula, lists, Code, Drawing (Excalidraw), Mind map (canvas), Divider. A few letters filter it: `/def`, `/ex`, `/tab`.
- **About 280 symbols by name.** `\sigma` σ, `\in` ∈, `\to` →. Greek, arrows, logic, sets, relations, operators, fractions, units. `\` alone lists the symbols already in your note, then your recent ones.
- **Signs as you type.** `->` becomes →, `=>` ⇒, `<=` ≤, `>=` ≥, `!=` ≠, `x^2` x², `q_0` q₀, `x^{n+1}` xⁿ⁺¹. Ctrl+Z gives back what you typed.
- **Tables you can grow.** `/table` picks the size on a grid. Hover a table for a bar to add or delete rows and columns.
- **Formatting bar** over any selection: bold, highlight, italic, strike, code, superscript, subscript, math, and braces with a label on formulas.
- **Numbered headings** (class notes): `##` + space starts a part (I.), `###` a section (1.), `####` a subsection (1.1). Four numbering styles. Lettered lists: `a)` then Enter gives `b)`.
- **Writing help** (class notes): word completion in grey, next-word prediction and obvious typo fixes, learned from your own notes, offline, in any language. Each part can be turned off.
- **Format note** (class notes, needs your own Gemini or Groq key): tidies a messy lecture note. Leave a line like `@ai add a comparison table` to steer it.
- **Move dropped files** (computer only, off by default): when you turn it on, a file you drop or paste into Obsidian from your computer is copied into the vault, then the original goes to the Recycle Bin.

## Commands

Highlight selection, insert a table, add or delete a row or column, renumber headings, insert a block, quick search. Defaults: Ctrl+Shift+K quick search, Ctrl+Alt+T insert a table. Set your own in Settings > Hotkeys.

## Screenshots

| | |
| --- | --- |
| ![The / menu](https://raw.githubusercontent.com/yannx8/studyos-notes/main/docs/shot-1-slash-menu.png) | ![Symbols by name](https://raw.githubusercontent.com/yannx8/studyos-notes/main/docs/shot-2-symbols.png) |
| `/`: the blocks menu | `\in`: symbols by name |
| ![A finished lecture note](https://raw.githubusercontent.com/yannx8/studyos-notes/main/docs/shot-3-finished-note.png) | ![Quick search](https://raw.githubusercontent.com/yannx8/studyos-notes/main/docs/shot-4-quick-search.png) |
| A finished lecture note | Quick search (Ctrl+Shift+K) |

## Privacy and network use

Typing features, symbols, tables and writing help run on your device and send nothing anywhere. Only **Format note** uses the network, and only if you add your own API key in the plugin settings: the note text (or photos) you choose goes to Google Gemini or Groq, under your own account. Keys are stored in the plugin settings (an option keeps them on each device only, not in the synced settings file). I run no server and need no account.

## StudyOS Core

**It is not on sale yet.** [Join the waiting list](https://tally.so/r/BEBA9A) (a form on Tally) if you want it. The planned price is $10, paid once, with no subscription and no account. So far it has been tested on Linux only, and it is made for a computer, not a phone.

StudyOS Core is a ready-made Obsidian vault for university students, built around these note tools. You pick your language and field of study, then you have:

- your week and classes, assignments and exams in one place, and a study timer;
- spaced-repetition revision (answer from memory, then compare);
- the mark you need on the exam, with several grading scales (no GPA or letter grades);
- optional AI photo reading with your own Gemini or Groq key (18 and over).

Three screens of StudyOS Core (the separate paid vault, not this plugin; courses and names are invented):

![StudyOS Core home page: the class in progress, today's schedule and what to do](https://raw.githubusercontent.com/yannx8/studyos-notes/main/docs/core-home.png)
Open it in the morning: today's classes, what is due and what to review, on one page. <sub>Background photo: "[Under the giant's gaze](https://www.eso.org/public/images/potw2540a/)", Y. Villalon/ESO, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), cropped, resized and darkened.</sub>

![StudyOS Core lecture note: a definition, a property, a method and an exercise, each in its own box](https://raw.githubusercontent.com/yannx8/studyos-notes/main/docs/core-lecture-note.png)
Your notes sit in the right course, with definitions, methods and exercises set apart so you can find them again.

![StudyOS Core recall screen: a question from a lecture, a written answer, cues from the note](https://raw.githubusercontent.com/yannx8/studyos-notes/main/docs/core-recall.png)
Test yourself instead of rereading: each lecture comes back as a question you wrote, with your notes as cues to check against.

This plugin is free and works on its own in any vault. It mentions StudyOS Core in two places: its settings, and the bottom of Quick search in vaults that are not StudyOS. That mention is a fixed line with a link (in settings, also a button that opens the waiting list form on tally.so in your browser): nothing is loaded from the internet, nothing pops up, and nothing is shown while you write.

## What's new

- **1.1.7** (25 Dec 2026): safer editing: an unfinished AI answer never replaces a note, and tables, formatting and typing no longer mangle text; day pages and table styling stay in class notes; better writing help and symbol names; dark highlights and Quick search fixed.
- **1.1.6** (23 Dec 2026): the free plugin only talks to Gemini and Groq, unused code removed; link to the StudyOS Core waiting list.
- **1.1.5** (23 Dec 2026): the plugin no longer changes or removes your files unasked: sync conflict merging is gone, and "Move dropped files" is off by default.
- **1.1.4** (23 Dec 2026): Quick search (Ctrl+Shift+K) opens again and displays properly in any vault; feedback link; simpler settings.
- **1.1.3** (21 Dec 2026): reads no files outside your vault; photo and attach features are no longer part of the free plugin.
- **1.1.2** (6 Dec 2026): outside the StudyOS vault, the plugin no longer opens a settings file in your home folder.
- **1.1.1** (6 Dec 2026): the English and French word lists are built into the plugin, so word completion works from a normal install.
- **1.1.0** (6 Dec 2026): word completion and typo fixes, Format note with your own AI key, Tidy, Quick search.
- **1.0.2** (30 Oct 2026): fixes from the Obsidian store review.

Full list on [GitHub releases](https://github.com/yannx8/studyos-notes/releases).

## Feedback

What gets in your way in class, what is missing, what broke: [open an issue on GitHub](https://github.com/yannx8/studyos-notes/issues/new) (needs a free GitHub account). Say which device you use and what you typed. The plugin sends nothing by itself.

## Support

StudyOS Notes is free. If it saves you time in class, [buy me a coffee](https://buymeacoffee.com/yanndjoko18).

## License

Source available under the [PolyForm Noncommercial License 1.0.0](LICENSE): free for personal, study and other noncommercial use, including changing it for yourself. Selling it, or using it in a paid product, is not allowed without written permission from Y-Labs.

One part has its own license: the English and French word lists (`words/`, and `WORD_LISTS` inside `main.js`) come from [FrequencyWords](https://github.com/hermitdave/FrequencyWords) by Hermit Dave and stay under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). See [words/NOTICE.md](words/NOTICE.md).

## Build

`npm run build` writes `main.js` from the source files (no dependencies). `npm test` runs the checks.
