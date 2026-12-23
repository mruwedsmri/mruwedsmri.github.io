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
  appsScriptUrl: '',

  /**
   * Optional link to your photographer's full-resolution cloud album
   * (Google Drive, Pixieset, Google Photos) shown in Archive mode.
   */
  fullAlbumUrl: '',

  /**
   * Optional ambient music file placed in public/audio/theme.mp3.
   * Leave empty if no background audio is needed.
   */
  ambientAudioUrl: '',

  /**
   * Optional custom PNG illustration paths (in public/images/).
   * Drop your transparent PNGs in `public/images/` and set their paths here
   * (e.g. '/images/sangeet-couple.png') to replace the built-in 2.5D art.
   */
  customArtwork: {
    monogram: '',
    gate: '',
    sangeet: '',
    wedding: '',
    reception: '',
  },
};
