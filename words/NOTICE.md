# Word lists

`en.txt` and `fr.txt`: the 50,000 most frequent words of the English and French OpenSubtitles 2018 corpus, from [FrequencyWords](https://github.com/hermitdave/FrequencyWords) by Hermit Dave, under [CC-BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). They were filtered to lowercase letter-only words, and bare spellings far rarer than an accented one were dropped. Rebuild with `node tools/build-word-lists.js <dir>`.

StudyOS Notes uses them offline to fix typos and to complete general words.
