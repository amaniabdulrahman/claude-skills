# Arabic fonts (all SIL Open Font License 1.1)

Twelve families, bundled in `assets/fonts/<Family>/` each with its own `OFL.txt` (from the Google Fonts repository,
github.com/google/fonts; Tajawal's licence from github.com/googlefonts/tajawal). Ids, descriptions and weights live in
`assets/lib/arabic-text.js` (`FONTS`, `CATEGORIES`): change them there, not here.

| Content kind (button) | id | Font | Button description | Note |
|---|---|---|---|---|
| قصة أطفال | `baloo` | Baloo Bhaijaan 2 | مدوّر ومرح | **default** |
| قصة أطفال | `marhey` | Marhey | مرسوم باليد وطفولي | |
| قصة أطفال | `lalezar` | Lalezar | عريض وكرتوني | |
| وثائقي | `amiri` | Amiri | كلاسيكي فخم بروح الكتب | **default** |
| وثائقي | `elmessiri` | El Messiri | أنيق وهادئ | |
| وثائقي | `arefruqaa` | Aref Ruqaa | خط رقعة تقليدي | |
| درس | `cairo` | Cairo | واضح وعصري | **default** |
| درس | `tajawal` | Tajawal | بسيط وخفيف | |
| درس | `almarai` | Almarai | مرتّب وسهل القراءة | |
| عنوان جريء | `changa` | Changa | قوي ومربّع | **default**, short titles only |
| عنوان جريء | `reemkufi` | Reem Kufi | كوفي هندسي | short titles only |
| عنوان جريء | `rakkas` | Rakkas | جريء ودرامي | short titles only |

- Button label format: `<description> (<Font name>)`, e.g. «مدوّر ومرح (Baloo Bhaijaan 2)»; a fourth button
  «اختاري لي الأنسب» picks the default.
- Short titles only: 5 words or fewer (`SHORT_MAX_WORDS`). The body text of a «عنوان جريء» book is Tajawal.
- Every other kind prints its body text in the same family, lighter weight.
- The preview (`scripts/font_preview.py`) puts the user's own sentence in the kind's three fonts, numbered 1-3, as
  one PNG, and checks that the letters joined in each.

## Why the letters stay joined

Arabic letters change shape with their neighbours; the browser picks those shapes only when it draws a whole word or
line in one call. `arabic-text.js` therefore draws one string per line (`fillText` once, `direction = 'rtl'`,
`letterSpacing = 0`), wraps only at spaces, and proves the result with `checkJoined()`: the line measured as one
string is clearly narrower (ratio ~0.65-0.88 in the bundled fonts) than the same letters forced apart with ZERO WIDTH
NON-JOINER. A ratio near 1 means the letters fell apart; the book page then throws a page error.

Never: per-letter cards, per-letter animation, typewriter reveals by character, letterSpacing, a font that did not
load (it falls back to a system font), or text drawn on a canvas that is flipped without `printText` (it mirrors).
