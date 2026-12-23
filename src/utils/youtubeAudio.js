/**
 * Loads the official YouTube IFrame Player API and provides a clean music
 * controller wired to a user-provided YouTube video ID.
 */
let apiPromise = null;

function loadYouTubeApi() {
  if (window.YT && window.YT.Player) {
    return Promise.resolve(window.YT);
  }
  if (apiPromise) return apiPromise;

  apiPromise = new Promise((resolve, reject) => {
    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevReady === 'function') prevReady();
      resolve(window.YT);
    };

    const existing = document.querySelector('script[src*="youtube.com/iframe_api"]');
    if (!existing) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      tag.onerror = () => reject(new Error('Could not load YouTube IFrame API'));
      document.head.appendChild(tag);
    }
  });

  return apiPromise;
}

export function createYouTubeAudioController({
  videoId,
  startSeconds = 0,
  mountEl,
  onStateChange,
  onError,
}) {
  let player = null;
  let ready = false;
  let wantPlay = true;
  let userMuted = false;
  let isPlaying = false;
  let isMuted = false;
  let hasStarted = false;

  const startAt = Math.max(0, Number(startSeconds) || 0);

  function seekToStartIfNeeded() {
    if (!player) return;
    try {
      const curr = typeof player.getCurrentTime === 'function' ? player.getCurrentTime() : 0;
      if (hasStarted && curr < startAt - 0.5) {
        player.seekTo(startAt, true);
      } else if (!hasStarted && curr > 0 && curr < startAt - 0.5) {
        player.seekTo(startAt, true);
      }
    } catch {
      // Ignore
    }
  }

  const readyPromise = loadYouTubeApi()
    .then((YT) => {
      return new Promise((resolve) => {
        player = new YT.Player(mountEl, {
          width: '200',
          height: '113',
          videoId,
          playerVars: {
            autoplay: 1,
            controls: 0,
            disablekb: 1,
            fs: 0,
            iv_load_policy: 3,
            modestbranding: 1,
            playsinline: 1,
            rel: 0,
            start: Math.floor(startAt),
          },
          events: {
            onReady: () => {
              ready = true;
              try {
                player.setVolume(72);
              } catch {
                // Ignore if blocked before gesture
              }
              if (wantPlay && !userMuted) {
                play();
              }
              resolve(player);
            },
            onStateChange: (event) => {
              const YTState = window.YT.PlayerState;
              if (event.data === YTState.PLAYING) {
                hasStarted = true;
                isPlaying = true;
                if (userMuted) {
                  // Respect user mute if they tapped mute before player became ready
                  pause({ byUser: true });
                  return;
                }
                onStateChange?.({ isPlaying: true, isMuted: false });
              } else if (event.data === YTState.ENDED) {
                isPlaying = false;
                if (!userMuted) {
                  try {
                    player.seekTo(startAt, true);
                    player.playVideo();
                  } catch {
                    onStateChange?.({ isPlaying: false, isMuted: userMuted });
                  }
                } else {
                  onStateChange?.({ isPlaying: false, isMuted: userMuted });
                }
              } else if (event.data === YTState.PAUSED) {
                isPlaying = false;
                onStateChange?.({ isPlaying: false, isMuted: userMuted });
              }
            },
            onError: (err) => {
              isPlaying = false;
              onError?.(err?.data);
            },
          },
        });
      });
    })
    .catch((err) => {
      onError?.(err);
    });

  function play() {
    wantPlay = true;
    userMuted = false;
    isMuted = false;
    if (!ready || !player) return;
    try {
      player.unMute();
      player.setVolume(72);
      seekToStartIfNeeded();
      player.playVideo();
    } catch {
      onStateChange?.({ isPlaying: false, isMuted });
    }
  }

  function pause({ byUser = false } = {}) {
    wantPlay = false;
    if (byUser) {
      userMuted = true;
      isMuted = true;
    }
    if (!ready || !player) {
      isPlaying = false;
      onStateChange?.({ isPlaying: false, isMuted });
      return;
    }
    try {
      player.pauseVideo();
    } catch {
      // Ignore
    }
    isPlaying = false;
    onStateChange?.({ isPlaying: false, isMuted });
  }

  function unlockFromGesture() {
    if (userMuted || isPlaying) return;
    play();
  }

  function toggle() {
    if (isPlaying && !isMuted) {
      pause({ byUser: true });
    } else {
      play();
    }
  }

  return {
    readyPromise,
    play,
    pause,
    toggle,
    unlockFromGesture,
    getState: () => ({ ready, isPlaying, isMuted, userMuted }),
  };
}
