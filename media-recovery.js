// Recover from media requests that stall or reject byte ranges.
(() => {
  const attempted = new WeakMap();
  async function recover(video) {
    const src = video.currentSrc || video.src;
    if (!src.endsWith('.mp4') || video.readyState >= 2 || attempted.get(video) === src) return;
    attempted.set(video, src);
    try {
      const response = await fetch(src.replace(/\.mp4$/, '.bin'));
      if (!response.ok) throw new Error('Media download failed');
      const bytes = await response.arrayBuffer();
      if (String.fromCharCode(...new Uint8Array(bytes, 4, 4)) !== 'ftyp') throw new Error('Invalid media');
      if (video.readyState >= 2 || video.src !== src) return;
      const resume = !video.paused || video.autoplay || video === document.querySelector('.tb-hero')?.heroVideo;
      video.src = URL.createObjectURL(new Blob([bytes], {type: 'video/mp4'}));
      if (resume) video.play().catch(() => {});
    } catch {
      attempted.delete(video);
    }
  }
  const roots = [document, ...Array.from(document.querySelectorAll('*'), el => el.shadowRoot).filter(Boolean)];
  for (const root of roots) {
    const watch = video => {
      if (video.error) recover(video);
      else setTimeout(() => recover(video), 3500);
    };
    for (const video of root.querySelectorAll('video[src]')) watch(video);
    for (const event of ['loadstart', 'error']) {
      root.addEventListener(event, e => { if (e.target instanceof HTMLVideoElement) watch(e.target); }, true);
    }
  }
})();
