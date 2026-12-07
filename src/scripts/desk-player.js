import {cameraLeft, deskImage, view} from '../lib/desk-scene.mjs';

export function deskPlayer(canvas, onDraw, requestPaint) {
  const context = canvas.getContext('2d', {alpha:false});
  const image = new Image();
  let drawn = -1;
  image.onload = requestPaint;
  image.src = deskImage;
  return {
    seek(frame) {
      if (!context || !image.complete || !image.naturalWidth || drawn === frame) return;
      context.drawImage(image, cameraLeft(frame), view.top, view.width, view.height,
        0, 0, canvas.width, canvas.height);
      drawn = frame;
      onDraw(frame);
    },
    destroy() { image.onload = null; }
  };
}
