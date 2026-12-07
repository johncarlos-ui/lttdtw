import {frameCount} from './film-timeline.mjs';

export const deskImage = '/images/desk-panorama.webp';
export const view = {width:960, height:540, top:128};

// One horizontal camera move. All screen graphics and hotspots share this crop.
export function cameraLeft(frame) {
  const t = Math.max(0, Math.min(1, frame / (frameCount - 1)));
  return 1212*t - 88*Math.sin(2*Math.PI*t);
}

function track(first, last, points) {
  const scale = 1120 / view.width;
  return Array.from({length:last-first+1}, (_,i)=>{
    const frame = first+i;
    return [frame, ...points.flatMap(([x,y])=>[
      Number(((x-cameraLeft(frame))*scale).toFixed(2)),
      Number(((y-view.top)*scale).toFixed(2))
    ])];
  });
}

export default {
  screen: [],
  displays: {
    phone:track(42,84,[[615,398],[679,398],[678,529],[612,529]]),
    monitor:track(74,125,[[873,266],[1284,266],[1284,428],[873,428]])
  },
  objects: [
    ['Office laptop',17,48,245,435],
    ['Booking phone',48,79,647,466],
    ['Dispatch monitor',79,116,1080,348],
    ['Field tablet',116,151,1565,462],
    ['Contactless terminal',151,191,1964,444]
  ].map(([label,start,end,x,y])=>({label,points:track(start,end,[[x,y]])}))
};
