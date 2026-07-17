/**
 * Site Configuration — Edit personal details here
 *
 * To add a new birthday year later:
 * 1. Add an entry to SITE_CONFIG.years (unlocked: true when ready)
 * 2. Add a matching #year-YYYY chapter in index.html with that year's sections
 * 3. YearsHub will pick up the new tab automatically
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
  /** Birthday year chapters — unlock new ones each year */
  years: [
    {
      id: 2026,
      label: '2026',
      unlocked: true,
      status: 'complete',
      hint: 'Memories, missions & surprises',
    },
    // Example for next year (keep locked until ready):
    // { id: 2027, label: '2027', unlocked: false, status: 'locked', hint: 'Coming on 13 July 2027' },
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
