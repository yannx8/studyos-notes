# Word lists

`en.txt` and `fr.txt`: the 50,000 most frequent words of the English and French [OpenSubtitles 2018](http://opus.nlpl.eu/OpenSubtitles2018.php) corpus, from [FrequencyWords](https://github.com/hermitdave/FrequencyWords) by Hermit Dave, under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

Changes made here: only lowercase letter-only words of two letters or more are kept, and bare spellings far rarer than an accented one were dropped. Rebuild with `node tools/build-word-lists.js <dir>`, where `<dir>` is the `content/2018` folder of FrequencyWords.

These two lists, here and as `WORD_LISTS` inside `main.js`, stay under CC BY-SA 4.0. The [PolyForm Noncommercial License](../LICENSE) of StudyOS Notes covers the rest and does not apply to them: anyone may reuse the lists, also commercially, with attribution and under the same license.

StudyOS Notes uses them offline to fix typos and to complete general words.
