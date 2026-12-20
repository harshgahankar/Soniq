# SONIQ reel

A 35-second vertical film of the SONIQ website. 1080 × 1920, 60 fps, 2,100 frames.

## Run it

You need Node 22 or newer, Google Chrome and FFmpeg. Open a terminal in this folder.

```powershell
npm install
npm run studio    # preview in Remotion Studio; choose SoniqReel or Cover
npm run proof     # stills from every scene, in proof/
npm run render    # both films and the cover, in output/
```

Rendering draws real 3D on every frame, so it takes a while and uses the graphics card. If frames time out, use fewer workers:

```powershell
$env:JOBS = '2'; npm run render
```

To change only the sound, edit `tools/score.mjs` and run `node tools/render.mjs --mix`. It keeps the rendered picture.

## Where things are

| Path | Contents |
| --- | --- |
| `src/SoniqReel.tsx` | The ten scenes, in order, and the cover |
| `src/components/stage.ts` | Choreography for the headphone: position, rotation, explode, light and colour by frame |
| `src/components/ProductScene.tsx` | The 3D canvas and the moving studio lights |
| `src/components/ui.tsx` | Type, browser, phone, annotation, waveform and light sweep |
| `src/site/` | The headphone model and materials copied from the website |
| `src/theme/brand.tsx` | Colours, logo and the Instagram handle |
| `tools/capture.mjs` | Records the website |
| `tools/score.mjs` | Composes the music and effects, and mixes the narration |
| `tools/narration.mjs` | Narration lines and their timings |

## Timeline

At 120 BPM every scene starts on a beat.

| Seconds | Frames | Scene | Narration |
| --- | --- | --- | --- |
| 0–3 | 0–179 | Silhouette | Sound. Redefined. |
| 3–6 | 180–359 | Product reveal | Feel every frequency. |
| 6–10 | 360–599 | The product lands inside the real homepage | Beyond a website. An experience. |
| 10–14 | 600–839 | The site's scroll story | Every angle. Every detail. |
| 14–18 | 840–1079 | Exploded view | Precision in every layer. |
| 18–22 | 1080–1319 | Configurator, with colour changes on the beat | Choose your colour. Make it yours. |
| 22–25 | 1320–1499 | Spectrum and listening modes | This is sound, visualized. |
| 25–29 | 1500–1739 | Shop, product, specifications, comparison, bag, phone | Designed for every interaction. |
| 29–32 | 1740–1919 | Finale | Beyond sound. Beyond ordinary. |
| 32–35 | 1920–2099 | Credit, then black for the loop | Designed and developed by Harsh Gahankar. |

## Recording the site again

Start the website in the SONIQ project with `npm run dev`, then run this here:

```powershell
npm run capture            # everything
npm run capture -- config  # one clip
```

The recorder moves the page's clock forward one video frame at a time, so motion is smooth however long each capture takes.

## Changing the voice

The narration files are in `public/audio/voice`. Replace any of them with your own recording, using the same file name, and run `node tools/render.mjs --mix`. To speak new lines with the same AI voice:

```powershell
npm install --no-save kokoro-js
npm run voice
```

In `narration.mjs`, `say` is spelled for pronunciation and `text` is the real wording.

## Rights

- Music and sound effects are original, synthesised by `score.mjs`.
- The voice is Kokoro-82M, Apache 2.0.
- Space Grotesk, Inter and IBM Plex Mono are under the SIL Open Font License.
- Remotion is free for individuals and small companies. Larger companies need a licence from remotion.dev.

## Notes

- Sound and noise cancellation scenes show the website's illustrations, not measurements of a product.
- Macro shots do not use depth of field.
