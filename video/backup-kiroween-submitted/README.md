# BackUp: Posture to Die For, Kiroween demo video (Remotion source)

Editable source of the demo video submitted to Kiroween 2026 (YouTube: https://youtu.be/wo64y94Xm9k). 1280x720, 25 fps, about 100 s.

## Render

    npm install
    npm run render        # out/backup-kiroween.mp4
    npm run still         # out/frame.png

## Layout

- `src/Root.tsx`: the whole composition (opening title over footage, cue/recovery, eye break, breathing, stitch diagram, Kiro slide, closing page, word-highlight captions).
- `src/words.json`: per-clip word timings from faster-whisper (`scripts/transcribe-words.py`). The caption text comes from the script in `Root.tsx`; timings are aligned to it.
- `public/a/*.wav`: narration and app-voice audio. `public/v/*.mp4`: app footage. `public/img/mediapipe.png`: MediaPipe logo shown in the stitch slide.
- `scripts/narration-script-v59.txt`: earlier narration script. The submitted script is the SCRIPT table in `Root.tsx`.

## Caption rules

44 px Inter, white on a solid bar; the word being spoken is #B0DDFF (color only); phrases break at punctuation or 8 words.

## Reproducibility note

Reconstructed from the working project after submission: the MediaPipe logo tile was restored to match the uploaded video. A full render of this folder matched the submitted-cut reference (the file uploaded to YouTube) at SSIM 0.996 over all frames, with the closest frames above 0.999. Full recipe: the "Production recipe" section of the Winner Research Base Google Doc.
