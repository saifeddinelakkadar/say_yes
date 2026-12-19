# Optional Background Music

Drop an MP3 named `our-song.mp3` into this folder and set `audioUrl` to `./music/our-song.mp3` in `proposal.config.json` (or the Creator Studio).

**Supported format:** MP3 (Web Audio API can decode MP3 in modern browsers).

**Example config:**
```json
{
  "audioUrl": "./music/our-song.mp3"
}
```

The music plays after the wax seal is unlocked and loops softly through the proposal. If the file is missing or can't be decoded, it fails silently — the proposal still works without audio.

Audio is entirely client-side; no external requests are made unless you configure a URL.
