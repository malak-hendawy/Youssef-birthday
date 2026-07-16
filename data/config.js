/**
 * Site Configuration — Edit personal details here
 */
const SITE_CONFIG = {
  recipientName: 'Youssef',
  senderName: 'Malak',
  agentNickname: 'toti',
  authQuestion: 'What agent does Malak call Youssef?',
  vaultUnlockDate: new Date('2026-07-17T00:00:00'),
  nextYearCountdownDate: new Date('2027-07-13T00:00:00'),
  personalMessage: {
    photo: 'assets/images/malak.jpg',
    title: 'A Message From Malak',
  },
  audio: {
    backgroundMusic: 'assets/sounds/website sound.mp3',
    backgroundMusicStart: 0.12,
    sounds: {
      click: 'assets/sounds/click.mp3',
      success: 'assets/sounds/success.mp3',
      typing: 'assets/sounds/typing.mp3',
      notification: 'assets/sounds/notification.mp3',
      unlock: 'assets/sounds/unlock.mp3',
    },
  },
  video: {
    intro: 'intro2.mp4',
  },
};
