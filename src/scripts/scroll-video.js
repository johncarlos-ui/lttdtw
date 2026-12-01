// Keep a single native seek in flight. On a fast scroll or reversal, the next
// seek goes straight to the latest target. All visible overlays use presented time.
export function scrollVideo(video, url, frameCount, fallback, present, schedule) {
  if (!video || !url || !video.canPlayType('video/mp4')) return fallback;
  let target = 0, lastTime = -1, active = false, failed = false, disposed = false;
  let slowSeek;
  const interval = 1/24;
  const end = () => Math.max(0, video.duration - interval);
  const ready = () => Number.isFinite(video.duration) && end() > 0;

  function useFallback() {
    if (active) { active=false; present(null); }
    fallback.seek(target);
  }
  function seekLatest() {
    if (disposed || failed || !ready() || video.seeking) return;
    const t = Math.round(target / (frameCount-1) * end() / interval) * interval;
    if (Math.abs(t-lastTime) < interval/2) return;
    lastTime=t;
    if (Math.abs(video.currentTime-t) <= interval*.25) return;
    video.currentTime=t;
    clearTimeout(slowSeek);
    slowSeek=setTimeout(()=>{ if (!disposed && video.seeking) useFallback(); },260);
  }
  function onPresented() {
    if (disposed || failed || video.seeking || !ready() || video.readyState<2) return;
    clearTimeout(slowSeek);
    const frame = Math.min(frameCount-1, video.currentTime/end()*(frameCount-1));
    // A late network response must not replace an accurate fallback with a stale frame.
    if (active || Math.abs(frame-target)<1) {
      active=true;
      present(frame);
    }
    seekLatest();
    schedule();
  }
  function onError() {
    if (disposed) return;
    failed=true;
    clearTimeout(slowSeek);
    useFallback();
    schedule();
  }
  video.addEventListener('loadedmetadata',seekLatest);
  video.addEventListener('loadeddata',onPresented);
  video.addEventListener('seeked',onPresented);
  video.addEventListener('error',onError);
  video.preload='auto';
  video.src=url;
  return {
    seek(frame) {
      target=frame;
      if (!active) fallback.seek(frame);
      seekLatest();
    },
    destroy() {
      disposed=true;
      clearTimeout(slowSeek);
      video.removeEventListener('loadedmetadata',seekLatest);
      video.removeEventListener('loadeddata',onPresented);
      video.removeEventListener('seeked',onPresented);
      video.removeEventListener('error',onError);
      video.removeAttribute('src');
      video.load();
      fallback.destroy();
    }
  };
}
