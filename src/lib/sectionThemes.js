// Per-section adaptive background + cursor glow palettes extracted from rockstargames.com/VI
// (BackgroundProvider in chunk-0n7cwp4-0_frz.js + live [data-theme] computed styles).
// - Desktop (pointer: fine): backdrop uses solid `fill` so the 150vmax `spotlight` glow stands out.
// - Touch (pointer: coarse): cursor glow is hidden and backdrop uses the full `gradient`.
export const SECTION_THEMES = {
  indigo: {
    fill: '#0c0d1b',
    spotlight: '#1f1f38',
    gradient: 'linear-gradient(189deg, #1f1f38 0.55%, #18182d 30.38%, #111222 65.19%, #0c0d1b 100%)',
  },
  services: {
    fill: '#18182d',
    spotlight: '#2f2e52',
    gradient: 'linear-gradient(189deg, #292949 0.55%, #1f1f38 30.38%, #18182d 65.19%, #111222 100%)',
  },
  rose: {
    fill: '#1e1728',
    spotlight: '#472b4f',
    gradient: 'linear-gradient(189deg, #613b62 0.55%, #4b2f54 30.38%, #3f284b 65.19%, #31223e 100%)',
  },
  blue: {
    fill: '#161733',
    spotlight: '#1f355b',
    gradient: 'linear-gradient(189deg, #1f355b 0.55%, #1f2747 30.38%, #1a1f3c 65.19%, #161733 100%)',
  },
  teal: {
    fill: '#071012',
    spotlight: '#142e25',
    gradient: 'linear-gradient(189deg, #142e25 0.55%, #0f1e1d 30.38%, #0d1516 65.19%, #071012 100%)',
  },
  royal: {
    fill: '#21254c',
    spotlight: '#2a4279',
    gradient: 'linear-gradient(189deg, #2a4279 0.55%, #2c3868 30.38%, #262e5b 65.19%, #21254c 100%)',
  },
  plum: {
    fill: '#1e1728',
    spotlight: '#472b4f',
    gradient: 'linear-gradient(189deg, #472b4f 0.55%, #31223e 30.38%, #271c33 65.19%, #1e1728 100%)',
  },
}
