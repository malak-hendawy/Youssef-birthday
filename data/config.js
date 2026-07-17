/**
 * Site Configuration — Edit personal details here
 *
 * To unlock a new birthday year:
 * 1. Set unlocked: true on that year in SITE_CONFIG.years
 * 2. Add #year-YYYY chapter markup (copy year-2026 pattern)
 */
const SITE_CONFIG = {
  recipientName: 'Youssef',
  senderName: 'Malak',
  agentNickname: 'toti',
  authQuestion: 'What agent does Malak call Youssef?',
  vaultUnlockDate: new Date('2026-07-16T00:00:00'),
  nextYearCountdownDate: new Date('2027-07-13T00:00:00'),
  timelineStartYear: 2026,
  timelineEndYear: 2100,
  /** Visible year tabs on the home page */
  years: [
    { id: 2026, label: '2026', unlocked: true, status: 'complete', hint: 'Full birthday mission' },
    { id: 2027, label: '2027', unlocked: false, status: 'locked', hint: 'Coming 13 July 2027' },
    { id: 2028, label: '2028', unlocked: false, status: 'locked', hint: 'A new surprise awaits' },
    { id: 2029, label: '2029', unlocked: false, status: 'locked', hint: 'Still writing our story' },
    { id: 2030, label: '2030', unlocked: false, status: 'locked', hint: 'And every year after' },
    { id: 2031, label: '2031', unlocked: false, status: 'locked', hint: 'Locked' },
    { id: 2032, label: '2032', unlocked: false, status: 'locked', hint: 'Locked' },
  ],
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
