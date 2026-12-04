import benchTrack from './bench-track.json' with { type: 'json' };

const clamp = n => Math.max(0, Math.min(1, n));
function cornersAt(track, frame) {
  if (frame <= track[0][0]) return track[0].slice(1);
  const next = track.findIndex(p => p[0] >= frame);
  if (next < 0) return track.at(-1).slice(1);
  const a = track[next-1], b = track[next], t = (frame-a[0])/(b[0]-a[0]);
  return a.slice(1).map((v,i) => v + (b[i+1]-v)*t);
}

// Project a flat interface onto the photographed screen, including perspective.
function projector([ax,ay,bx,by,cx,cy,dx,dy]) {
  const ex=bx-cx, ey=by-cy, fx=dx-cx, fy=dy-cy;
  const sx=ax-bx+cx-dx, sy=ay-by+cy-dy, det=ex*fy-fx*ey;
  const g=(sx*fy-fx*sy)/det, h=(ex*sy-sx*ey)/det;
  return ([u,v]) => {
    const w=1+g*u+h*v;
    return [(ax+(bx-ax+g*bx)*u+(dx-ax+h*dx)*v)/w,(ay+(by-ay+g*by)*u+(dy-ay+h*dy)*v)/w];
  };
}
const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]];
const circle=(x,y,r)=>Array.from({length:17},(_,i)=>[x+r*Math.cos(i*Math.PI/8),y+r*Math.sin(i*Math.PI/8)]);
function portion(points,t) {
  const at=clamp(t)*(points.length-1), i=Math.min(Math.floor(at),points.length-2), f=at-i;
  const a=points[i], b=points[i+1];
  return [...points.slice(0,i+1),[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]];
}

// Follow the cyan line in the photographed dispatch map.
const route = [
  [.041,.65],[.204,.554],[.213,.565],[.381,.563],[.418,.599],[.47,.671],
  [.503,.64],[.59,.514],[.673,.412],[.697,.531],[.708,.570],
  [.688,.63],[.7,.679],[.734,.759],[.746,.791],[.795,.846],[.852,.933]
];

// The phone UI and the route use the same coordinates in the movie and frame fallback.
export function warehousePaths(frame) {
  const layers = [];
  for (const [device, keys] of Object.entries(benchTrack.displays ?? {})) {
    const start = keys[0][0];
    const end = keys.at(-1)[0];
    if (frame < start || frame > end) continue;
    const quad = cornersAt(keys, frame);
    const project = projector(quad);
    const opacity = Math.min(clamp((frame-start)/4), clamp((end-frame)/4));
    const width = Math.hypot(quad[2]-quad[0], quad[3]-quad[1]);
    function ink(id, lines, color, weight, alpha, fill='none') {
      const d = lines.map(line=>line.map((point, index)=>{
        const [x,y] = project(point);
        return (index ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
      }).join('')).join('');
      layers.push({ id: device+'-'+id, d, color, width: Math.max(.5, width*weight), opacity: opacity*alpha, fill });
    }
    if (device === 'phone') {
      const message = clamp((frame-50)/18);
      ink('tint',[rect(.045,.025,.91,.95)],'none',0,.38,'#102327');
      ink('speaker',[[[.36,.055],[.64,.055]]],'#abcfd0',.021,.77);
      ink('avatar',[circle(.23,.23,.069)],'#92dce1',.018,.90);
      ink('sender',[[[.38,.23],[.74,.23]]],'#e2eff0',.018,.86);
      ink('incoming',[rect(.13,.36,.59,.105)],'none',0,.60,'#49777c');
      ink('reply',[rect(.33,.53,.54,.13)],'none',0,.75*message,'#70b7bf');
      ink('delivery',[[[.65,.739],[.71,.77],[.83,.699]]],'#a9e7eb',.021,message);
      ink('home',[[[.34,.945],[.66,.945]]],'#d0e1e2',.016,.70);
    } else if (device === 'monitor') {
      const progress = clamp((frame-78)/36);
      const line = portion(route,progress);
      const [x,y] = line.at(-1);
      ink('route',[line],'#81dbe0',.004,.82);
      ink('van',[circle(x,y,.009)],'#e3fbfa',.002,.95,'#94e7e8');
    }
  }
  return layers;
}
