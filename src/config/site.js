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
    dateSummary: 'February 27, February 28, March 7, 2027 · Nagpur & Mumbai',
    invocation: 'With the blessings of our families',
    archiveHeadline: 'Thank you for celebrating with us',
    archiveSubline: 'Relive the music, vows, and laughter from Nagpur & Mumbai.',
  },

  /**
   * Deployed Google Apps Script Web App URL (from apps-script/Code.gs).
   * Leave empty to test the UI in local preview mode.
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
    startSeconds: 35,
  },

  /**
   * Optional direct MP3 fallback placed in public/audio/theme.mp3.
   */
  ambientAudioUrl: '',

  /**
   * Heirloom Pichwai artwork & monogram marks in public/images/.
   */
  customArtwork: {
    ganpati: '/images/ganpati.svg',
    monogram: '/images/monogram.svg',
    monogramMark: '/images/monogram-mark.svg',
    monogramMarkLight: '/images/monogram-mark-light.svg',
    gate: '/images/gate-floral.png',
    gateBottom: '/images/gate-floral-bottom.png',
    sangeet: '/images/sangeet-couple.png',
    wedding: '/images/wedding-couple.png',
    reception: '/images/reception-couple.png',
  },

  stageArtwork: {
    gateArch: '/images/gate-floral.png',
    canopySwag: '/images/stage-canopy-swag.png',
    garlandDrape: '/images/stage-garland-drape.png',
    lotusCluster: '/images/stage-lotus-cluster.png',
    bananaTree: '/images/stage-banana-tree.png',
    pookalam: '/images/stage-pookalam.png',
    gatewayArch: '/images/stage-gateway-arch.png',
    sealink: '/images/stage-sealink.png',
    tajPalace: '/images/stage-taj-palace.png',
  },
};
