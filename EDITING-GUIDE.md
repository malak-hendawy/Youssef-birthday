# Editing Guide — Everything You Can Customize

## Quick Reference

| What | Where to edit | Where to put files |
|------|---------------|-------------------|
| Intro video | `data/config.js` | `intro.mp4` (project root) |
| Your photo | `data/config.js` | `assets/images/malak.jpg` |
| Your letter/message | `data/personal-message.js` | — |
| Background music | `data/config.js` | `assets/audio/bg-music.mp3` |
| Sound effects | `data/config.js` | `assets/sounds/` |
| Auth question & answer | `data/config.js` | — |
| CTF questions (all 20) | `data/ctf-data.js` | — |
| CTF photos | `data/ctf-data.js` → `photo` | `assets/images/ctf/q01.jpg` … `q20.jpg` |
| CTF videos | `data/ctf-data.js` → `video` | `assets/video/ctf/q01.mp4` … |
| CTF audio | `data/ctf-data.js` → `audio` | `assets/audio/ctf/q01.mp3` … |
| Vault surprise message | `js/vault.js` | — |
| Names & dates | `data/config.js` | — |

---

## 1. Intro Video (Section 2)

**File path for video:** `intro.mp4` in the project root folder  
(same folder as `index.html`)

**To change the video file:** edit `data/config.js`:

```js
video: {
  intro: 'intro.mp4',   // change to your filename
},
```

Replace `intro.mp4` with your new file, or change the path.

---

## 2. Your Photo & Personal Message (Section 4)

### Photo
Put your image here: **`assets/images/malak.jpg`**

Change path in `data/config.js`:

```js
personalMessage: {
  photo: 'assets/images/malak.jpg',
  title: 'A Message From Malak',
},
```

### Letter / Message text
Edit **`data/personal-message.js`**:

```js
const PERSONAL_MESSAGE = {
  greeting: 'My Dearest Youssef,',
  paragraphs: [
    'First paragraph...',
    'Second paragraph...',
    // add or remove paragraphs
  ],
  signature: 'Malak',
  signatureEmoji: '⚡💙',
};
```

### Background music
Put file here: **`assets/audio/bg-music.mp3`**

Change path in `data/config.js`:

```js
audio: {
  backgroundMusic: 'assets/audio/bg-music.mp3',
  ...
},
```

---

## 3. Authentication (Section 3)

Edit **`data/config.js`**:

```js
agentNickname: 'toti',                              // correct answer
authQuestion: 'What agent does Malak call Youssef?', // question shown
recipientName: 'Youssef',
senderName: 'Malak',
```

Wrong-answer funny messages: **`data/ctf-data.js`** → `AUTH_WRONG_QUOTES` array

---

## 4. CTF Challenges (Section 5) — 20 Questions

Edit **`data/ctf-data.js`** — each question looks like this:

```js
{
  id: 1,
  question: 'Your question here?',
  answer: 'correct answer',
  message: 'Hidden message shown after correct answer.',
  photo: 'assets/images/ctf/q01.jpg',    // optional
  video: 'assets/video/ctf/q01.mp4',     // optional
  audio: 'assets/audio/ctf/q01.mp3',     // optional
},
```

- **question** — what Youssef sees
- **answer** — correct answer (not case-sensitive)
- **message** — secret text revealed on success
- **photo** — reward image (leave `''` to skip)
- **video** — reward video (leave `''` to skip)
- **audio** — reward audio clip (leave `''` to skip)

### Where to put CTF media files

```
assets/
├── images/ctf/
│   ├── q01.jpg
│   ├── q02.jpg
│   └── ... q20.jpg
├── video/ctf/
│   ├── q01.mp4
│   └── ... (optional)
└── audio/ctf/
    ├── q01.mp3
    └── ... (optional)
```

Wrong-answer messages for CTF: **`data/ctf-data.js`** → `CTF_WRONG_QUOTES` array

---

## 5. Vault Surprise (Section 7)

Edit **`js/vault.js`** → `VAULT_CONTENT` object:

```js
const VAULT_CONTENT = {
  title: 'VAULT UNLOCKED',
  subtitle: 'Happy Birthday, Agent Toti',
  paragraphs: [ 'Your surprise message...' ],
  love: 'I love you, Youssef. Forever and always.',
  signature: '— Malak ⚡💙',
};
```

Unlock date: **`data/config.js`** → `vaultUnlockDate`

---

## 6. Sound Effects (optional)

Put files in **`assets/sounds/`**:

| File | Used for |
|------|----------|
| `click.mp3` | Button clicks |
| `success.mp3` | Correct answers |
| `typing.mp3` | Typing in auth |
| `notification.mp3` | Wrong answers |
| `unlock.mp3` | Unlocking sections |

Paths in `data/config.js` → `audio.sounds`

---

## 7. Reset Progress (for testing)

Open browser console (F12) and run:

```js
localStorage.clear();
location.reload();
```

---

## Folder Structure Summary

```
project/
├── intro.mp4                    ← Intro video
├── index.html
├── data/
│   ├── config.js                ← Names, video, photo, music, auth
│   ├── personal-message.js      ← Your letter
│   └── ctf-data.js              ← All 20 CTF questions
├── js/
│   └── vault.js                 ← Vault surprise message
└── assets/
    ├── images/
    │   ├── malak.jpg            ← Your photo
    │   └── ctf/                 ← CTF reward photos
    ├── video/ctf/               ← CTF reward videos (optional)
    ├── audio/
    │   ├── bg-music.mp3         ← Background music
    │   └── ctf/                 ← CTF reward audio (optional)
    └── sounds/                  ← UI sound effects (optional)
```
