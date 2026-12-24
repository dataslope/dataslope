# Narration audio

One folder per narration script (`src/videos/<video>/script.ts`, its `id`),
holding one MP3 per beat and an `alignment.json` with each beat's ElevenLabs
character timestamps. When a folder exists, its video is timed from the audio
instead of the reading-speed estimate. `npm run narrate -- <video>` writes it;
the format is in `video/README.md`, under "Adding the voice-over later".

Every video is voiced, on `eleven_v4_turbo`, in takes that are cut into its
beats. Drew (`q0IMILNRPxOgtBTS4taI`) and Hope (`tnSpp4vdxKPjI9w0GnoV`) are the
two narrators. A course keeps one throughout: Hope reads Statistics, for
example.

Each script names its narrator (`voice` in its `script.ts`), and the take
each folder was cut from is committed in `video/takes/<script id>/`.
