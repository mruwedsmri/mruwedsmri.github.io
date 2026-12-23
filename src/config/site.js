/**
 * Global site configuration.
 *
 * Flip `mode` from "invite" to "archive" after the wedding to thank guests,
 * close RSVPs gracefully, and unlock the full event photo gallery.
 */
export const SITE_CONFIG = {
  mode: 'invite', // 'invite' | 'archive'

  couple: {
    partnerOne: 'Mrunal',
    partnerTwo: 'Mrinal',
    monogram: 'M & M',
    tagline: 'Two cities, three celebrations, one forever.',
    dateSummary: 'February 27 – March 7, 2027 · Nagpur & Mumbai',
    invocation: 'With the blessings of our families',
    archiveHeadline: 'Thank you for celebrating with us',
    archiveSubline: 'Relive the music, vows, and laughter from Nagpur & Mumbai.',
  },

  /**
   * Paste your deployed Google Apps Script Web App URL here once published
   * from apps-script/Code.gs. Leave empty to test the UI in local preview mode.
   */
  appsScriptUrl:
    'https://script.google.com/macros/s/AKfycbxJrtSuSxvTL84ucZoezGfPk1rbfI5zBhNExo74qx-q5TXdFNao3o7c5je3bnes9aqX/exec',

  /**
   * Optional link to your photographer's full-resolution cloud album
   * (Google Drive, Pixieset, Google Photos) shown in Archive mode.
   */
  fullAlbumUrl: '',

  /**
   * Background song via official YouTube IFrame Player API
   * ("We're Getting Married" — Peter Cat Recording Co.).
   */
  music: {
    youtubeVideoId: 'X7v0dFCWH7k',
    title: "We're Getting Married",
    artist: 'Peter Cat Recording Co.',
    youtubeUrl: 'https://www.youtube.com/watch?v=X7v0dFCWH7k',
  },

  /**
   * Optional direct MP3 fallback placed in public/audio/theme.mp3.
   * Leave empty when using YouTube music above.
   */
  ambientAudioUrl: '',

  /**
   * Hand-painted transparent PNG illustrations in public/images/.
   * Replace any file in public/images/ with Mrunal's custom artwork at any time.
   */
  customArtwork: {
    monogram: '/images/monogram.png',
    gate: '/images/gate-floral.png',
    sangeet: '/images/sangeet-couple.svg',
    wedding: '/images/wedding-couple.svg',
    reception: '/images/reception-couple.svg',
  },
};
