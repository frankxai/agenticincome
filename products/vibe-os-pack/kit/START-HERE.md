# Vibe OS

Name a mood, such as deep focus or workout. It writes a music prompt for Suno with a tempo, a key and instruments.

## Write a prompt

You need Python 3. This command needs nothing else.

```bash
python3 tools/vibe-prompt-generator.py --state deep_focus
python3 tools/vibe-prompt-generator.py --list
```

Paste the prompt into your own Suno account. Suno makes the music and may charge you.

## Mix tones on your computer

The tone and mixing tools also need NumPy, and FFmpeg for MP3 files.

```bash
pip install -r requirements.txt
```

The notes in `docs/` cite published research. This kit is not medical or therapeutic, and it promises no health effect.

Read `LICENSE` and `LICENSING.md` before you build a product on it. The licence is FSL-1.1: you may use and change it, but not to compete with it. Source: https://github.com/frankxai/vibe-os
