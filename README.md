# Agent Toti — Birthday Mission

A premium cinematic single-page birthday experience built for **Youssef**.

## Quick Start

1. Open `index.html` in a browser, or run a local server:

```bash
npx serve .
```

2. Add your media files (see below)
3. Customize content in the `data/` folder

## Assets to Add

| File | Location | Description |
|------|----------|-------------|
| `intro.mp4` | `assets/video/intro.mp4` | Intro cinematic video |
| `bg-music.mp3` | `assets/audio/bg-music.mp3` | Background music for message section |
| `malak.jpg` | `assets/images/malak.jpg` | Your photo for the personal message |
| `q01.jpg` – `q20.jpg` | `assets/images/ctf/` | Reward photos for each CTF challenge |
| Sound effects | `assets/sounds/` | `click.mp3`, `success.mp3`, `typing.mp3`, `notification.mp3`, `unlock.mp3` |

Sound files are optional — the site works without them.

## Customization

### Personal Message
Edit `data/personal-message.js`

### CTF Questions (all 20)
Edit `data/ctf-data.js` — each question has:
- `question` — the challenge text
- `answer` — correct answer (case-insensitive)
- `message` — hidden message revealed on success
- `photo` — path to reward image

Questions 11–19 are placeholders — replace with your personal memories.

### Site Config
Edit `data/config.js` for names, auth answer, vault unlock date, and file paths.

### Vault Surprise
Edit the `VAULT_CONTENT` object in `js/vault.js` for the birthday vault reveal.

## Flow

1. **Welcome** — Instructions + Start Mission button
2. **Video** — Plays `intro.mp4`, then reveals auth
3. **Authentication** — Answer: `toti`
4. **Personal Message** — Your letter + photo + music
5. **CTF Challenges** — 20 progressive missions
6. **Timeline** — 2026–2035 relationship timeline
7. **Vault** — Locked until July 17, 2026

## Tech Stack

- HTML5 / CSS3 / JavaScript (ES6)
- GSAP + ScrollTrigger
- Lenis Smooth Scroll
- Canvas particle system
- CSS glassmorphism + custom lightning effects

## Reset Progress

Open browser console and run:

```js
localStorage.removeItem('agent_authenticated');
localStorage.removeItem('ctf_progress');
localStorage.removeItem('mission_stage');
location.reload();
```

## Mission Flow (Gated Scrolling)

1. **Welcome** — scrolling is locked until "Start Mission" is pressed
2. **Fullscreen Video** — welcome fades out, video plays edge-to-edge with no UI
3. **Authentication** — appears after video; scrolling locked until correct answer (`toti`)
4. **Auto-scroll** — after auth, the page automatically scrolls through your message to the CTF section
5. **CTF** — scrolling locked until each of the 20 questions is answered correctly
6. **Free exploration** — after all missions are complete, full scrolling is unlocked across the entire site
