// Corners are ordered clockwise in the original 1120 × 630 camera frame.
const laptop = [
  [0,692,217,752,231,795,338,748,350], [8,645,205,718,223,767,343,702,357],
  [17,570,185,678,214,729,352,633,368], [22,513,171,646,205,700,357,579,376],
  [27,443,153,611,196,671,361,514,387], [32,365,134,568,185,629,367,439,398],
  [37,240,99,512,168,579,374,318,416], [42,78,60,448,155,516,382,155,439],
  [48,-196,-10,336,123,408,393,-109,466], [56,-593,-127,109,62,195,421,-478,518],
  [60,-900,-203,-59,16,30,442,-765,563]
];
const tablet = [
  [0,880,268,928,272,971,325,922,329], [8,869,268,919,269,969,329,913,333],
  [17,855,264,909,266,961,330,897,337], [32,819,252,884,256,951,334,875,340],
  [42,790,246,867,254,933,342,847,349], [48,769,243,858,250,923,344,822,350],
  [56,724,230,842,238,908,347,800,356], [64,672,213,818,227,896,350,756,360],
  [72,617,202,786,219,876,358,702,374], [80,526,183,753,204,849,367,619,389],
  [88,400,147,699,190,802,378,490,412], [96,187,98,625,163,742,394,236,453],
  [100,-45,47,567,149,687,408,19,482], [104,-310,6,504,125,637,427,-244,521],
  [108,-608,-62,425,98,552,444,-535,558], [112,-930,-133,328,69,443,470,-856,613]
];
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
const topBar=[[.08,.105],[.92,.105]];
const glass=rect(.045,.055,.91,.89);
const route=[[.12,.78],[.27,.59],[.43,.6],[.55,.42],[.69,.43],[.83,.24]];
const streets=[[[.06,.47],[.30,.48],[.41,.28],[.88,.3]],[[.11,.90],[.27,.73],[.86,.72]],[[.32,.18],[.34,.43],[.53,.75],[.52,.90]],[[.74,.17],[.61,.36],[.67,.61],[.81,.89]],[[.06,.66],[.29,.35],[.57,.37],[.85,.57],[.95,.52]]];
const signal=[[.1,.7],[.22,.7],[.30,.62],[.38,.66],[.51,.48],[.57,.52],[.67,.36],[.74,.39],[.87,.24]];
function portion(points,t) {
  const at=clamp(t)*(points.length-1), i=Math.min(Math.floor(at),points.length-2), f=at-i;
  const a=points[i], b=points[i+1];
  return [...points.slice(0,i+1),[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]];
}

export function warehousePaths(frame, startup=1) {
  const layers=[];
  function add(id,lines,project,color,width,opacity,fill='none') {
    const d=lines.map(line=>line.map((p,i)=>{
      const [x,y]=project(p);
      return (i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1);
    }).join('')).join('');
    layers.push({id,d,color,width,opacity:clamp(opacity),fill});
  }
  // Locator strips follow the perspective of the storage bays, behind the bench.
  const bgAlpha=clamp((33-frame)/9);
  if(bgAlpha>0) {
    const shift=frame*1.05, toBay=([x,y])=>[x-shift,y+frame*.07];
    const shelves=[[[0,225],[188,191],[247,200]],[[247,227],[346,211],[396,218]],[[396,245],[483,232],[524,237]]];
    const charge=clamp(.08+startup*.85+frame*.019);
    shelves.forEach((points,i)=>{
      const a=clamp(charge*1.8-i*.27);
      add('bay-base'+i,[points],toBay,'#6CD4DD',1.25,bgAlpha*.31);
      if(a>0) {
        const lit=portion(points,a), [x,y]=lit.at(-1);
        add('bay-light'+i,[lit],toBay,'#6CD4DD',1.8,bgAlpha*(.82-i*.11));
        add('bay-beacon'+i,[[[x-2.4,y],[x+2.4,y]]],toBay,'#e7ffff',2,bgAlpha*.94);
      }
    });
    const face=projector([27-shift,229,182-shift,201,182-shift,276,27-shift,294]);
    const scan=clamp(.1+startup*.53+frame*.018);
    const brackets=[[[0,.22],[0,0],[.13,0]],[[.86,0],[1,0],[1,.22]],
      [[0,.78],[0,1],[.13,1]],[[.86,1],[1,1],[1,.78]]];
    add('bin-lock',brackets,face,'#9ce0e1',1.45,bgAlpha*.85);
    add('bin-scan',[[[scan,.09],[scan,.91]]],face,'#6CD4DD',1,bgAlpha*.55);
    add('bin-beam',[rect(Math.max(0,scan-.08),.09,Math.min(.08,scan),.82)],face,'none',0,bgAlpha*.08,'#6CD4DD');
  }
  for(const [key,track,end] of [['laptop',laptop,60],['tablet',tablet,112]]) {
    if(frame>=end)continue;
    const quad=cornersAt(track,frame), project=projector(quad);
    const size=Math.hypot(quad[2]-quad[0],quad[3]-quad[1]), alpha=clamp((end-frame)/7);
    const ink=(name,lines,color,weight,brightness,fill)=>add(key+name,lines,project,color,Math.max(.65,size*weight),alpha*brightness,fill);
    ink('glass',[glass],'none',0,.72,'#0b242b');
    ink('bar',[topBar],'#92d8df',.006,.85);
    ink('header-mark',[rect(.09,.073,.105,.015),rect(.215,.073,.038,.015),rect(.856,.073,.045,.015)],'none',0,.9,'#c7e8eb');
    if(key==='laptop') {
      const grid=[.31,.5,.70].map(y=>[[.09,y],[.9,y]]).concat([.28,.51,.74].map(x=>[[x,.21],[x,.75]]));
      ink('grid',grid,'#80a8ac',.004,.46);
      ink('reference',[[[.1,.66],[.24,.64],[.34,.58],[.46,.60],[.59,.51],[.72,.52],[.87,.44]]],'#a0b1b3',.005,.65);
      const chart=portion(signal,.19+.43*startup+.38*clamp(frame/37));
      const [x,y]=chart.at(-1);
      ink('area',[[...chart,[x,.77],[.1,.77]]],'none',0,.22,'#6CD4DD');
      ink('signal',[chart],'#93edf1',.013,.98);
      ink('tip',[circle(x,y,.018)],'none',0,1,'#e7ffff');
      const lengths=[.14,.19,.12];
      ink('tracks',lengths.map((w,i)=>rect(.1+i*.26,.84,.21,.026)),'none',0,.35,'#6b969a');
      ink('jobs',lengths.map((w,i)=>rect(.1+i*.26,.84,w*(.25+.75*clamp(startup*.74-i*.22+frame*.027)),.026)),'none',0,.94,'#8edce0');
    }else{
      ink('streets',streets,'#78959b',.006,.72);
      ink('blocks',[rect(.12,.23,.09,.055),rect(.21,.26,.065,.046),rect(.48,.19,.08,.043),rect(.79,.46,.072,.084),rect(.36,.80,.096,.059)],'none',0,.29,'#73969b');
      const t=clamp(.14+.46*startup+.40*clamp((frame-45)/48));
      const path=portion(route,t),[x,y]=path.at(-1);
      ink('planned',[route],'#86a7ad',.008,.68);
      ink('route',[path],'#8aebef',.016,1);
      ink('stops',[circle(.12,.78,.027),circle(.83,.24,.030)],'#b8f1f1',.008,1,'#0d2a31');
      ink('position',[circle(x,y,.049)],'#6CD4DD',.007,.77);
      ink('vehicle',[circle(x,y,.019)],'none',0,1,'white');
    }
  }
  return layers;
}
