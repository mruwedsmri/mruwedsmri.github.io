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
  mountEl,
  onStateChange,
  onError,
}) {
  let player = null;
  let ready = false;
  let wantPlay = false;
  let isPlaying = false;
  let isMuted = false;

  const readyPromise = loadYouTubeApi()
    .then((YT) => {
      return new Promise((resolve) => {
        player = new YT.Player(mountEl, {
          width: '200',
          height: '113',
          videoId,
          playerVars: {
            autoplay: 0,
            controls: 0,
            disablekb: 1,
            fs: 0,
            iv_load_policy: 3,
            loop: 1,
            playlist: videoId,
            modestbranding: 1,
            playsinline: 1,
            rel: 0,
          },
          events: {
            onReady: () => {
              ready = true;
              try {
                player.setVolume(72);
              } catch {
                // Ignore if blocked before gesture
              }
              if (wantPlay) {
                play();
              }
              resolve(player);
            },
            onStateChange: (event) => {
              const YTState = window.YT.PlayerState;
              if (event.data === YTState.PLAYING) {
                isPlaying = true;
                onStateChange?.({ isPlaying: true, isMuted });
              } else if (event.data === YTState.PAUSED || event.data === YTState.ENDED) {
                isPlaying = false;
                onStateChange?.({ isPlaying: false, isMuted });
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
    if (!ready || !player) return;
    try {
      player.unMute();
      player.setVolume(72);
      isMuted = false;
      player.playVideo();
      onStateChange?.({ isPlaying: true, isMuted: false });
    } catch {
      onStateChange?.({ isPlaying: false, isMuted });
    }
  }

  function pause() {
    wantPlay = false;
    if (!ready || !player) return;
    try {
      player.pauseVideo();
    } catch {
      // Ignore
    }
    isPlaying = false;
    onStateChange?.({ isPlaying: false, isMuted });
  }

  function toggle() {
    if (isPlaying && !isMuted) {
      pause();
    } else {
      play();
    }
  }

  return {
    readyPromise,
    play,
    pause,
    toggle,
    getState: () => ({ ready, isPlaying, isMuted }),
  };
}
