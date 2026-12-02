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

const streets = [
  [[.06,.43],[.29,.43],[.39,.23],[.9,.23]],
  [[.06,.88],[.27,.65],[.52,.65],[.63,.81],[.94,.81]],
  [[.21,.08],[.21,.48],[.34,.65],[.34,.92]],
  [[.72,.08],[.59,.35],[.65,.56],[.78,.87]],
  [[.04,.68],[.29,.29],[.63,.29],[.78,.53],[.96,.53]]
];
const route = [[.09,.72],[.28,.5],[.46,.5],[.59,.35],[.76,.35],[.87,.20]];

// The phone glass and the visible part of the office monitor face the camera.
// The field tablet shows its case, and the invoice uses the interactive HTML panel.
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
      const progress = clamp((frame-74)/38);
      const line = portion(route,.1+progress*.9);
      const [x,y] = line.at(-1);
      ink('map',[rect(.012,.025,.976,.94)],'none',0,.47,'#0c2328');
      ink('streets',streets,'#8ca6ac',.0027,.58);
      ink('blocks',[rect(.10,.14,.082,.09),rect(.13,.28,.06,.08),rect(.47,.12,.10,.055),rect(.82,.56,.07,.11),rect(.43,.78,.075,.085)],'none',0,.32,'#6d9399');
      ink('planned',[route],'#84a1a7',.004,.65);
      ink('route',[line],'#78e1e9',.0065,.95);
      ink('stops',[circle(.09,.72,.014),circle(.87,.20,.014)],'#bcefed',.003,1,'#0a282e');
      ink('van',[circle(x,y,.008)],'none',0,1,'#edffff');
    }
  }
  return layers;
}
