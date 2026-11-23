# The 12 styles: rule sheets

Each sheet is the contract for that style. "Palette" describes how to map the user's brand colors (60-30-10 from SKILL.md) into the style, not fixed colors (Retro is the one exception). "Images" says which elements must come from a real or generated image rather than drawn in code. Durations assume 30 fps.

## Contents
1. Flat Design · 2. Minimal · 3. Kinetic Typography · 4. Animated Infographic · 5. Character Animation · 6. 3D Motion · 7. Collage · 8. Whiteboard · 9. UI Animation · 10. Glitch · 11. Retro · 12. Liquid Motion · Mixing styles

---

## 1. Flat Design (المسطح)
- **Look:** a full-frame illustrated scene of simple geometric shapes, solid fills, no gradients, no shadows, no 3D. The subject lives inside the scene (on a screen, a sign, a product), not in a text column beside it.
- **Images:** none needed; flat illustration is drawn in code.
- **Palette:** 3 to 4 flat colors from the brand plus one neutral. Few colors, high contrast.
- **Type:** bold geometric sans; titles short.
- **Motion:** snappy and clean. Scale pops with a small overshoot (`back.out(1.6)`, 0.35 to 0.5 s), slides and morphs between shapes; one element becomes the next. The scene builds piece by piece with the voice.
- **Wow moment:** a shape morphs into the subject, or the scene builds itself in under 2 s.
- **Avoid:** split layouts (half drawing, half text block) that read like a slide, gradients, drop shadows, more than 4 colors, tiny text, objects unrelated to what is being said.
- **Best for:** app ads, short explainers, social content.

## 2. Minimal (البسيط)
- **Look:** very few elements, large negative space, one accent. One premium product photographed on a plain background.
- **Images:** the product (for example a watch) as a real or generated studio photo on a plain light-grey background. Never draw the product in code.
- **Palette:** a neutral ground (off-white, light grey or near-black) with the brand accent used once.
- **Type:** thin or light weight; for Arabic, a clean light or regular weight with no letter-spacing, line-height 1.7+.
- **Motion:** slow and deliberate (`power2.inOut`, 0.8 to 1.5 s), but each idea finishes before the next sentence. Lines draw themselves, a single accent dot grows into the product, a light glint passes over glass.
- **Wow moment:** one accent dot travels and grows into the product's most recognisable round or central part (a watch dial, the surface of a coffee cup, a bottle cap), and the product completes around it.
- **Avoid:** busy backgrounds, fast cuts, more than one accent color, particles, a small product lost in empty space, logos or watermarks in the corner (on a light ground they read as scribbles).
- **Best for:** premium brands (watches, perfume, jewelry), a single strong message.

## 3. Kinetic Typography (الحروف الحركية)
- **Look:** words are the design. Huge type, tight composition, a giant outlined word in the background behind a solid word in front.
- **Images:** none needed.
- **Palette:** near-black or off-white ground; text in white/black; one key word in the brand accent.
- **Type:** one heavy display face; mix sizes dramatically (a 3 to 5x jump between levels).
- **Motion:** fast and rhythmic, on the voice. Words slam in (`expo.out`, 0.25 to 0.4 s), scale, slide, rotate 90°, get underlined or crossed out. Each word moves according to its meaning (fast words arrive fast, heavy words drop).
- **Wow moment:** the key word arrives on the exact syllable it is spoken, with a camera punch-in.
- **Avoid:** Arabic letter-by-letter animation, centered blocks of small text, more than two words animating at once, words that are not in the voice-over.
- **Best for:** reels, quotes, text-led ads.

## 4. Animated Infographic (الإنفوجرافيك)
- **Look:** clean data visuals: bars, lines, rings, counters, comparison cards, on a subtle grid.
- **Images:** none needed.
- **Palette:** dark or light ground; brand accent for the highlighted data only; other data in neutral tones.
- **Type:** tabular numerals for counters; labels small and quiet but still 28 px or more.
- **Motion:** precise. Bars grow from the baseline in sequence (0.6 s each, 0.08 s stagger), lines draw across points, counters roll up to the final value with `power3.out`.
- **Wow moment:** a counter races to the real number from the script and locks with a subtle flash.
- **Avoid:** invented or random numbers (use only the user's data), showing the same counter twice, 3D charts, legends that need reading.
- **Best for:** stats, reports, comparisons, simplifying complex information.

## 5. Character Animation (الشخصيات)
- **Look:** a character living a tiny story the viewer recognises, with a clear beginning and end.
- **Images:** one character sheet (generated or the user's own) with 2 to 3 poses on a plain background; cut each pose into its own layer. Do not draw a complex character in code. Keep the same character in every shot.
- **Palette:** the character's colors plus the brand accent in props or background.
- **Motion:** expressive, with anticipation and follow-through (`back.out`, `elastic.out(1,0.6)` for small reactions). Swap poses on story beats, add blinks and small loops.
- **Story clarity:** make the problem and the turn obvious with one big visual (for example a phone post with a counter at «٠», then the counter rising). A mood the viewer cannot read (a sad face tapping «like» repeatedly) confuses instead of telling.
- **Wow moment:** the character's emotion changes at the turn of the story.
- **Avoid:** generic clip-art mascots, characters that change design between shots, known characters from other brands.
- **Best for:** stories, emotional ads, relatable content.

## 6. 3D Motion (ثلاثي الأبعاد)
- **Look:** objects with volume, lighting and soft shadows; the camera orbits.
- **Images:** real product photos (for example a phone, headphones) placed as textured planes or cut-outs inside a three.js scene, so the product looks real while the space moves in 3D. Simple primitives (spheres, cubes, rings) can be built in three.js.
- **Approach:** three.js (ask before downloading it) or CSS 3D for simple cases.
- **Palette:** neutral studio backdrop; brand color as the material of the primitives; one rim light.
- **Motion:** slow orbit, float, parallax between depth layers, exploded view that separates and reassembles (`power3.inOut`).
- **Wow moment:** the product turns toward the camera as a light sweep crosses it.
- **Avoid:** products drawn in code (they look cheap), cluttered scenes, harsh default lighting.
- **Best for:** product ads, devices, brand identity.

## 7. Collage (الكولاج)
- **Look:** paper cut-outs, torn edges, tape, stamps, halftone photos, hand-drawn marker strokes, layered like a desk.
- **Images:** real or generated photos of the story's subjects (a house, a grandmother, a coffee pot), each cut out with a torn paper edge. A flat drawing does not read as collage.
- **Palette:** kraft/off-white paper base, black type, brand accent as a marker or tape color.
- **Type:** for Arabic, keep words whole on a single paper strip each (never split letters onto separate pieces).
- **Motion:** stop-motion feel (hold frames on 2s or 3s), pieces snap on with a tiny rotation, a marker circle draws around a key word.
- **Wow moment:** the photos pile up into one composition while a marker underline strikes under the key word.
- **Avoid:** real people's photos without permission, perfectly smooth motion (it kills the handmade feel), text placed on top of a photo's face.
- **Best for:** stories, culture, warm handmade-feeling ads.

## 8. Whiteboard (السبورة)
- **Look:** clean white board, black line art, one accent for arrows and highlights.
- **Images:** a real or generated hand holding a marker (cut out), which follows the line being drawn.
- **Writing direction:** Arabic text is revealed from right to left, word by word, and the hand sits at the leading edge of the writing. Never cut letters while revealing; check every word at full size.
- **Motion:** progressive stroke reveal synced to the voice (stroke-dashoffset), new ideas branch off with arrows.
- **Wow moment:** a single continuous line becomes the key idea's drawing.
- **Avoid:** filled shapes, many colors, drawing everything at once, the hand on the wrong side of the writing.
- **Best for:** education, step-by-step explanations.

## 9. UI Animation (الواجهات)
- **Look:** app screens, cards, buttons, notifications, and a finger tapping, in a real device.
- **Images:** a real or generated photo of hands holding a phone with a plain green screen; replace the screen with the UI built in HTML/CSS. Cut the thumb into its own layer that sits above the screen, so the tap looks real.
- **Approach:** the interface is built in HTML/CSS. Use the user's real app screenshots if they have them; never fake another company's interface.
- **Palette:** the app's own colors; brand accent on the primary button. The UI is rich and saturated enough to read, not pale.
- **Motion:** a guided user journey: the thumb moves and taps, buttons press (scale 0.96 then back), cards transition, a toast slides down, the camera zooms to the feature being described.
- **Wow moment:** a tap triggers a satisfying state change (button becomes a check, screen transitions with depth). One confirmation only, not two.
- **Avoid:** flat static phone mockups, the thumb hidden under the screen, unreadable tiny UI text, real third-party logos.
- **Best for:** app and website ads, AI tools, SaaS.

## 10. Glitch (التشويش الرقمي)
- **Look:** RGB split, scanlines, digital blocks, displacement, flicker.
- **Images:** a strong subject photo of its own (for example a portrait with screen reflections in sunglasses). Do not reuse an image already used in another style.
- **Palette:** near-black base, white type, brand accent plus its complementary as the RGB split colors.
- **Motion:** short bursts (0.1 to 0.4 s) between clean holds. Glitch on transitions and accents only.
- **Wow moment:** the subject resolves out of noise into a clean, stable frame.
- **Avoid:** glitching for more than a second at a time (it tires the eye), glitching Arabic letters apart, any distortion of religious text.
- **Best for:** tech, gaming, bold ads, transitions.

## 11. Retro (الريترو)
- **Look:** 90s computer and game nostalgia: old window frames, pixel fonts, CRT scanlines, chunky buttons, desktop icons, a cursor.
- **Images:** the product (for example a cassette or a game cartridge) as a real or generated photo, optionally pixelated.
- **Palette (exception to the brand rule):** real 90s colors so the style is recognised instantly: desktop teal `#008080`, window grey `#C0C0C0`, title-bar navy `#000080`, white and black. The brand color appears only on the product.
- **Type:** pixel or bitmap face for Latin; for Arabic, a bold face inside pixel-styled frames (do not pixelate Arabic glyphs into illegibility).
- **Motion:** steppy (hold frames, `steps()` easing), windows pop open, a loading bar fills, a cursor clicks.
- **Wow moment:** a loading bar completes and the product appears.
- **Avoid:** retro rebuilt in brand colors (it stops looking retro), copying real operating-system or game logos.
- **Best for:** nostalgia, gaming, youth brands.

## 12. Liquid Motion (الأشكال السائلة)
- **Look:** soft blobs that melt, merge and re-form; glossy or matte, often with a glass feel, around a beauty or tech product.
- **Images:** the product (for example a serum bottle, earbuds) as a real or generated photo; the liquid shapes are built in code around it.
- **Approach:** SVG metaballs (gooey filter: blur + color-matrix threshold) or a shader for advanced cases.
- **Palette:** gradients within the brand family on a calm neutral ground.
- **Motion:** slow and organic (`sine.inOut`, 2 to 4 s). One main shape at a time: it stretches, pinches, splits or wraps the product. Soft edges.
- **Wow moment:** a blob flows in and reveals the product as it melts away.
- **Avoid:** many blobs moving at once (it reads as a mess), harsh edges, fast motion, melting text or religious text.
- **Best for:** beauty and care brands, modern tech, transitions between scenes.

---

## Mixing styles
Mix at most two, and give each a clear job: for example UI Animation for the product, Kinetic Typography for the message. Keep one palette and one font system across both so it reads as one piece.

## Showing several styles in one video
Give each style its own subject and image, its own title card, and a short transition (under 1 s) between them. Nothing (image, product, character) repeats between two styles.
