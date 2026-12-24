# মিতু সেলাইঘর — Remotion film (ছায়া-কাট Studio v18 engine)
- `audio/mitu_selaighor_final.mp3` — supplied final audio (not modified; muxed once at the end)
- `storyboard/` — FINAL_STORYBOARD docx + parsed `blocks.json`
- `tools/align.py` — sentence timestamps from the REAL audio (energy speech/pause segmentation of the audio + monotone DP against the storyboard sentences; storyboard times only a soft prior) -> `src/film/cues.json`
- `src/film/build.ts` — storyboard rows + cues -> 28 scene Stories (one `say`/`narrate` cue per sentence, in audio order)
- `.github/workflows/render.yml` — 40-job matrix, 29,925 frames split exactly (floor(i*N/40)), muted parts, final job concatenates in order and muxes the audio once
- `scripts/thumbs.tsx` — 10 thumbnails, each a new composition (1280x720)
