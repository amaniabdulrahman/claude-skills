# reel.json

One folder holds `reel.json` and every file it names. Times are seconds.

```json
{
  "product": "product.png",
  "palette": ["#0d3532", "#f2e6d4", "#f27405"],
  "logo": "logo.png",
  "handle": "@shop",
  "voice": "voice.mp3",
  "duration": 25,
  "scenes": [ ... ]
}
```

- **palette**: `[dark, light, accent]`, or a ready name: `orange` (dark green, beige, orange), `rose`, `ocean`, `gold`, `olive`, `violet`, `berry`, `sky`. The engine works out every other shade and keeps text readable. Dark should be really dark, light nearly white, accent the brand's strong colour. If the accent is close to the product's own colour the product gets lost: pick another one.
- **logo**: PNG with transparency. It sits small and faint at the bottom and grows at the end. It is painted in one colour that suits each background; `"logo_mono": false` keeps its own colours. Without a logo, `handle` is written instead.
- **sticker**: `true` gives the product a thick white die-cut edge and full turns, a playful look. Leave it out normally: the cut-out photo is turned into a solid object with rounded sides in its own colours, so the camera can go all the way round and it looks like the real product. The back shows the front mirrored, and it passes quickly. This needs a clean cut-out: with `--keep` (a rectangular photo card) the camera only swings, so leave out `spin`.
- **sfx**: `false` for silence, or a number for loudness (1 is normal). With `voice`, effects drop under the speech by themselves.
- **duration**: optional total. The last scene holds until then.

## Fields every scene can have

`type` · `dur` (length) or `start` (absolute, for voice sync) · `tone`: `light`, `dark`, `accent` · `source` (small label, for a claim with a source) · `text`: list of lines shown one after another:

```json
{"small": "وصلت *أخيرًا*", "big": "الشنطـة", "at": 3.4}
```

`small`: 2 to 5 words; words between `*` are heavy, the rest thin. `big`: 1 to 3 words. `at`: absolute second, optional. Either one can be used alone. Long lines shrink to fit, but short ones look better.

## Scene types

**drop** (3.2 s): a pearl falls and a thick 3D word springs up, then the pearl flies into the camera. `word` (required, one short word, Arabic or Latin), `sub` (second 3D word, optional). Strongest opening for a launch.

**product** (3 s): the product lands on a podium with a squash. `podium: "round"` for a disc. One or two text lines.

**prompt**: a typing bar gives orders and the product obeys at once. The most surprising scene, good as an opening. No `text`; use `commands`, 3 to 6:

```json
"commands": [
  {"type": "حطّ الشنطة هنا", "do": "drop"},
  {"type": "غيّر الخلفية", "do": "color"},
  {"type": "لا لا، رجّعها", "do": "undo"},
  {"type": "لفّ الكاميرا حولها", "do": "spin"},
  {"type": "خلّيها تطير", "do": "fly"},
  {"type": "حطّ صورتها الحقيقية", "do": "photo", "image": "photo.jpg"}
]
```

Start with `drop`. `photo` goes last because it fills the screen. Match the grammar to the product (عطر: لونه، شنطة: لونها). `color` changes the background, not the product, so write «غيّر الخلفية» and never promise a product colour that does not exist. Up to about 20 letters each. Allow 1.2 s per command and 2 s for `spin`.

**photos**: real photos full screen with slanted cuts. `images`: 1 to 4 files, vertical ones fit best. The top is darkened for the text, so choose photos whose upper third is calm.

**colors** (3.4 s): the background changes colour by colour while the product turns. `colors`: 3 or 4 hex values. Use it for a range of moods or, when the shop really sells them, the available colours.

**point** (2.6 s): one benefit with a 3D icon. `icon`: `check`, `star`, `heart`, `bolt`, `clock`, `gift`, `cursor`.

**number** (2.8 s): a number counts up while coins stack. `value`, `prefix`, `suffix` («درهم»، "%"), `decimals`. For something that is not money set `"coins": false` or give an `icon`. Text: `small` only.

**shot** (3.2 s): a screenshot in a browser card, for a review, a page or a source. `image`, `host` (address on the bar), `marks`: `[[x,y,w,h]]` in image pixels to highlight, `crop`: `[x,y,w,h]`. Real screenshots only. Text: `small` only.

**end** (5 s): a box lands and the product jumps out. `text` with the ask («اطلبوها الحين» / «متوفـرة»), `pill` with where («الرابط في البايو»، «واتساب»، «في المتجر»). Always last.
