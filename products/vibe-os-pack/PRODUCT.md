# Vibe OS Pack - Product Specification

- **Product ID:** `vibe-os-pack`
- **Version:** snapshot `dcc76c9` (upstream commit `dcc76c975f2ad03a64734a3f60e3ad046679792d`)
- **Price:** `$24` one-time (packaged edition; checkout gated pending Polar upload)
- **Upstream Source:** `github.com/frankxai/vibe-os` (FSL-1.1-ALv2; read `LICENSE`, `LICENSING.md` and `NOTICE` inside the archive)
- **Delivery Path:** `/delivery/vibe-os-pack`
- **Packaged Archive:** `products/vibe-os-pack/release/vibe-os-pack.zip` (22 files)
- **Checksums:** `products/vibe-os-pack/MANIFEST.json` (per-file and archive SHA-256)
- **Payload patches:** documented fix groups over the pinned upstream snapshot, listed under `payloadPatches` in `MANIFEST.json`: `tools/vibe-os-mixer.py` preserves stereo channels, decodes 8-bit PCM WAV correctly, rejects unsupported widths and removes the temporary converted WAV after MP3 decoding; `tools/vibe-prompt-generator.py` reuses the key chosen for the prompt in the returned parameters and implements the advertised `--custom` mode; `tools/frequency-generator-pro.py` forwards the selected harmonics profile, honors explicit `--duration` overrides for presets, and layers requested noise on named and preset binaural output; `tools/frequency-generator.py` forwards `--amplitude` to the solfeggio-sequence and chakra helpers.

## Included Files (exactly the archived payload)

- `skills/vibe-os-master.md`: The state-change system: state library, parameter mappings, workflow.
- `skills/suno-ai-mastery.md`: Suno v4.5+ platform techniques and prompt engineering.
- `skills/suno-prompt-architect.md`: Advanced Suno prompt construction for cinematic tracks.
- `tools/vibe-prompt-generator.py`: CLI that turns a target state into an AI-music prompt (`--state`, `--with-lyrics`, `--json`, `--list`).
- `tools/vibe-os-mixer.py`, `tools/frequency-generator-pro.py`, `tools/frequency-generator.py`: Local audio utilities for tone, binaural-beat and mix layering (require `numpy`).
- `docs/`: Seven research and reference documents, including the state-change whitepaper, music-psychology and frequency research, production guide, quick reference and verification report.
- `examples/`: Two end-to-end session scripts.
- `requirements.txt`, `README.md`, `PRODUCT.md`, `LICENSE`, `LICENSING.md`, `NOTICE`.

## License (important)

Vibe OS original source code is licensed under **FSL-1.1-ALv2** (Functional Source License 1.1, ALv2 Future License), not MIT. The license permits non-competing use, modification and redistribution; each version converts to Apache-2.0 two years after publication. `LICENSING.md` and `NOTICE` inside the archive list reserved material (canon, curriculum, editorial content, product copy, brand assets, media and generated outputs) and third-party notices. Earlier releases published under MIT remain under MIT.

## Verification (run from the repository root)

```bash
node scripts/package-pack.mjs --check
python3 -B products/vibe-os-pack/payload/tools/vibe-prompt-generator.py --state deep_focus --json
```

## Important Boundaries & Who Should Skip This

- **Not medical or therapeutic software:** The documentation cites published acoustic research for creative study; no health or clinical outcomes are claimed.
- **Requires your own generation account:** Audio generation runs on your own Suno or similar account, or local synthesis. The mixer and frequency tools require Python with `numpy`.
- **Public source:** The raw files are public in `frankxai/vibe-os` under FSL-1.1-ALv2. Buy this `$24` archive only if you want the snapshot, checksummed single download with the manifest.
