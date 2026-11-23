# Quality checklist (run before every delivery)

Extract a contact sheet and look at it:
`ffmpeg -i out.mp4 -vf "fps=2,scale=480:-2,tile=6x6" sheet.png`
Then look closely at any frame where text appears, at full size.

**Text**
- [ ] Arabic reads right to left with all letters joined; no isolated letters, no reversed words.
- [ ] No letter is cut by a mask or the frame edge (check tails like غ ع ر و ي), unless it is a deliberate oversized crop.
- [ ] The automatic text check passed: every text stays 60 px inside the frame and inside its card.
- [ ] No text overlaps other text, images or punctuation (watch «؟» and «!»).
- [ ] Every word on screen comes from the user's script or voice-over; nothing invented (names, taglines, prices, numbers).
- [ ] Spelling matches the approved script exactly.
- [ ] Text is readable at phone size (28 px or more at 1080 p).

**Images**
- [ ] Real objects (products, people, places, hands) are real or generated images, not drawings in code.
- [ ] No image is used in two different styles.
- [ ] No real brands, characters or people the user does not own.

**Design**
- [ ] The main element fills about 60 to 70% of the frame height; no empty half-screens.
- [ ] One focal point per frame; no more than three text levels.
- [ ] Brand accent stays near 10% of the frame (Retro uses real 90s colors instead).
- [ ] No logo inside the style scenes; only in the intro, the ending or as a small watermark.
- [ ] The style's rule sheet was followed, and nothing on its avoid list appears.
- [ ] Safe margins respected (about 8% per side).
- [ ] Every visual matches what is being said at that moment.

**Motion and sound**
- [ ] Each sentence's visual starts within 0.1 s of the sentence in the voice-over.
- [ ] No frozen frames longer than intended; the camera keeps moving.
- [ ] No stray lines, marks or leftover elements from transitions.
- [ ] Sound effects are clearly quieter than the voice; no clipping; no music unless the user asked.
- [ ] Video plays from first to last frame with no black or empty frames.

**Respect**
- [ ] Religious text, if any, is whole and undistorted.

If anything fails and you cannot fix it, tell the user plainly in your delivery message.
