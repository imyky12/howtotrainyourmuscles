# Train Your Muscles: promo video

A ~56-second, 1920×1080 promo for Product Hunt and social media, made with [Remotion](https://www.remotion.dev) (videos written in React).
Problem → solution, four times, cut on the beat of the music.

## Make it

```bash
# 0. the music (not in the repo: its licence allows use in the video, not passing the track around on its own)
curl -L -o public/music.mp3 "https://cdn.pixabay.com/download/audio/2026/06/09/audio_2ea7b1faca.mp3?filename=mondamusic-energetic-sport-sport-music-542550.mp3"
# 1. the site, running locally (from the repo root)
PORT=8796 node server.mjs
# 2. capture the app footage (Edge, frame by frame, smooth 30 fps) → public/footage/*.mp4
node capture/capture.mjs            # or: node capture/capture.mjs coach split
# 3. preview and edit
npm run dev
# 4. render
npx remotion render Promo out/train-your-muscles-promo.mp4 --codec=h264 --crf=18
```

`capture/get-plan.mjs` asks the live AI coach for a real plan ("legs, sore knee, 30 minutes") and saves it to
`capture/plan.json`; the coach scene plays that answer through the app's own UI.

## Structure

- `src/theme.ts`: colours, fonts, and the beat grid (152 BPM). `beat(k)` is the frame of beat k; every scene starts on a beat.
- `src/Promo.tsx`: the timeline (scene → beats), the music and the whooshes.
- `src/scenes.tsx`: problem cards, the tilted-screen footage scene, the wrong-rep shot, "MEET", the drop and the end card.
- `src/parts.tsx`: kinetic words, pills, backdrop.

## Music and sound

- Music: **"Energetic Sport" by MondaMusic**, from Pixabay: https://pixabay.com/music/electro-energetic-sport-sport-music-542550/
  Under the [Pixabay Content License](https://pixabay.com/service/license-summary/): free to use, including commercially, no attribution required
  (you may not sell or redistribute the track on its own). The video uses 26.5 s → 82.9 s of the track, so its drop lands on the logo.
- Sound effects (whoosh, whip): Remotion's sample sounds, https://remotion.media/.
- Fonts: Big Shoulders and Figtree (Google Fonts, Open Font License).

## Licences

Remotion is free for individuals and companies of up to 3 people; larger companies need a licence
(https://www.remotion.dev/docs/license).
