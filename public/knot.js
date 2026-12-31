// A trefoil built from cross sections perpendicular to its tangent.
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const { sin, cos, PI } = Math;


const rings = Array.from({length: 264}, (_, i) => {
  const a = i * PI / 132;
  const u = sin(a) + 2*sin(2*a), v = cos(a) - 2*cos(2*a), w = -sin(3*a);
  const dx = cos(a)+4*cos(2*a), dy = -sin(a)+4*sin(2*a), dz = -3*cos(3*a);
  const r = Math.hypot(dx,dy), length = Math.hypot(r,dz);
  const points = Array.from({length: 36}, (_, j) => {
    const b = j * PI / 18, s = .62*sin(b), c = .62*cos(b);
    return [u-c*dy/r-s*dx*dz/(length*r),v+c*dx/r-s*dy*dz/(length*r),w+s*r/length];
  });
  return {u,v,w,points};
});
function draw(){
  const scale = canvas.width / 800;
  ctx.setTransform(scale,0,0,scale,canvas.width/2,canvas.height*.5);
  ctx.clearRect(-400,-400,800,800);
  const a = .36 + .24*sin(time*.53)+hoverX, b = -.18 + .23*sin(time*.45)+hoverY;
  const c = -.37 + .22*sin(time*.33) + Math.min(scrollY/1600,.45);
  const ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b),cc=cos(c),sc=sin(c);
  function project(u,v,w){
    const h = ca*u+sa*w, k = ca*w-sa*u, l = cb*v-sb*k;
    const z = sb*v+cb*k;
    const X=cc*h-sc*l,Y=sc*h+cc*l;
    const [i,j,n]=basis;
    const Z=X*i[2]+Y*j[2]+z*n[2];
    const perspective=81/(1-Z*.045);
    return [(X*i[0]+Y*j[0]+z*n[0])*perspective,(X*i[1]+Y*j[1]+z*n[1])*perspective,Z];
  }
  const gradient = ctx.createLinearGradient(-245,-80,250,80);
  ['#22ffff','#419cff','#8650ff','#ce36ff','#ff43bf'].forEach((color,i)=>gradient.addColorStop(i/4,color));
  ctx.lineWidth=1.5;
  ctx.strokeStyle=gradient;
  const slices=rings.map(r=>({ring:r,z:project(r.u,r.v,r.w)[2]})).sort((p,q)=>p.z-q.z);
  for(const {ring,z} of slices){
    ctx.beginPath();
    for(const point of ring.points){
      const [px,py] = project(...point);
      ctx.lineTo(px,py);
    }
    ctx.closePath();
    ctx.fillStyle='rgba(5,4,19,.125)';
    ctx.fill();
    ctx.globalAlpha=Math.min(1,.72+z*.19);
    ctx.stroke();
    ctx.globalAlpha=1;
  }
}
const panel = document.querySelector('.blueprint');
const view = panel.querySelector('.viewport');
const switches = [...document.querySelectorAll('.models button')];
let model = 0, frame, visible = true, playing = !reduced.matches;
let time = 0, last = 0, vx = 0, vy = 0, grab;
let hoverX=0, hoverY=0, aimX=0, aimY=0;
let basis = [[1,0,0],[0,1,0],[0,0,1]];

// Rotate around screen axes so dragging stays intuitive even upside down.
function spin(dx,dy){
  const a = Math.hypot(dx,dy);
  if(!a)return;
  const p = -dy/a, q = dx/a, c = cos(a), s = sin(a);
  basis = basis.map(([x,y,z])=>{
    const d = (p*x+q*y)*(1-c);
    return [x*c+q*z*s+p*d,y*c-p*z*s+q*d,z*c+(p*y-q*x)*s];
  });
}
function tick(now){
  const dt=Math.min(.05,(now-last)/1000);
  last=now;
  if(playing && !grab){
    time+=dt;
    hoverX+=(aimX-hoverX)*.06;
    hoverY+=(aimY-hoverY)*.06;
  }
  if(!grab && Math.hypot(vx,vy)>.01){
    spin(vx*dt,vy*dt);
    const friction=Math.exp(-2.25*dt);
    vx*=friction;vy*=friction;
  }
  draw();
  if(!model && visible && (playing || Math.hypot(vx,vy)>.01))frame=requestAnimationFrame(tick);
}
function refresh(){
  cancelAnimationFrame(frame);
  if(!model && visible){last=performance.now();tick(last)}
}
new ResizeObserver(()=>{
  canvas.width=Math.round(canvas.clientWidth*Math.min(2,devicePixelRatio));
  canvas.height=Math.round(canvas.clientHeight*Math.min(2,devicePixelRatio));
  refresh();
}).observe(canvas);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()}).observe(canvas);
canvas.onpointerdown=e=>{
  if(grab || e.button!==0)return;
  canvas.setPointerCapture(e.pointerId);
  grab=e;vx=vy=0;
};
canvas.onpointerleave=()=>{aimX=aimY=0};
canvas.onpointermove=e=>{
  if(!grab && e.pointerType==='mouse'){
    aimX=(e.offsetX/canvas.clientWidth-.5)*.6;
    aimY=(e.offsetY/canvas.clientHeight-.5)*.6;
  }
  if(grab?.pointerId!==e.pointerId)return;
  const k=2*PI/canvas.clientWidth, dt=Math.max(8,e.timeStamp-grab.timeStamp)/1000;
  const dx=(e.clientX-grab.clientX)*k,dy=(e.clientY-grab.clientY)*k;
  spin(dx,dy);
  const speed=Math.max(dt,Math.hypot(dx,dy)/11);
  vx=.35*vx+.65*dx/speed;vy=.35*vy+.65*dy/speed;
  grab=e;
  if(!playing)draw();
};
canvas.onlostpointercapture=e=>{
  if(grab?.pointerId!==e.pointerId)return;
  if(reduced.matches || !playing || e.timeStamp-grab.timeStamp>90)vx=vy=0;
  grab=null;refresh();
};
const arrows={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
canvas.onkeydown=e=>{
  if(e.key===' '){playing=!playing;vx=vy=0}
  else if(arrows[e.key])spin(...arrows[e.key].map(n=>n*.25));
  else return;
  e.preventDefault();refresh();
};
reduced.onchange=()=>{playing=!reduced.matches;vx=vy=0;refresh()};

const plans=[
  ['SchemaCord',[
    ['Source exports','Legacy + CRM CSVs'],
    ['Set the rules','Credits, tenure, seats'],
    ['Validate + load','Headers, types, IDs'],
    ['Profile columns','Ranges + swap warnings'],
    ['Match accounts','Missing or extra IDs'],
    ['Reconcile fields','SQL checks'],
    ['Inspect report','Trace each exception'],
    ['Resolve errors','Correct upstream'],
    ['Verify again','Require a clean run']
  ]],
  ['StudioIQ',[
    ['Story research','Premise + sources'],
    ['Write script','Narration + dialogue'],
    ['Storyboard','Shots + sound cues'],
    ['Test a scene','Review a short cut'],
    ['Record voices','Cast + time lines'],
    ['Build scenes','Blender + HyperFrames'],
    ['Mix sound','Score, cues, voices'],
    ['Render master','1080p60 + captions'],
    ['Private review','Sync, levels, picture']
  ]],
  ['Draftspoke',[
    ['Record work','Commits, notes, entries'],
    ['Verify evidence','A source for each fact'],
    ['Pick the update','One item or a milestone'],
    ['Choose a website','X, Tumblr, Blogger…'],
    ['Edit the post','Length, tags, labels'],
    ['Check claims','Evidence + duplicates'],
    ['Approve the text','One exact version'],
    ['Publish once','Official APIs or by hand'],
    ['Save the link','A record of what’s live']
  ]]
];

function diagram([title,steps]){
  const colors=['#50eaff','#ad8aff','#ff70cd'];
  const blocks=steps.map(([name,note],i)=>{
    const row=Math.floor(i/3), col=row===1?2-i%3:i%3;
    const color=colors[row];
    const route=i===8?'':i===2||i===5?'M104 108v38':row===1?'M0 54h-40':'M208 54h40';
    return `<g transform="translate(${12+col*254} ${12+row*152})">
      ${route?'<path d="'+route+'" stroke="'+color+'" stroke-width="2" marker-end="url(#tip)"/>':''}
      <g data-node="${i}" role="button" aria-label="Step ${i+1}, ${name}" tabindex="0">
      <rect width="208" height="108" rx="12" fill="#10121f" stroke="${color}" stroke-opacity=".56"/>
      <text x="14" y="26" fill="${color}" font-family="Plex" font-size="14">0${i+1}</text>
      <circle cx="187" cy="21" r="4" fill="${color}"/>
      <text x="14" y="58" font-weight="750" font-size="19" fill="white">${name}</text>
      <text x="14" y="85" font-size="15" fill="#bdbfd8">${note}</text>
    </g></g>`;
  });
  panel.querySelector('strong').textContent=title;
  view.innerHTML=`<svg role="group" aria-label="${title} workflow" viewBox="0 0 740 436">
    <defs><marker id="tip" orient="auto" markerWidth="6" markerHeight="6" refX="5" refY="3"><path fill="#eeeaff" d="M0 0L6 3L0 6Z"/></marker></defs>
    <g>${blocks.join('')}</g></svg>`;
}

let zoom=1,tx=0,ty=0;
const page=panel.querySelector('.step-page');
const copy=page.querySelector('.step-copy');
const [prevStep,backToMap,nextStep]=page.querySelectorAll('button');
let currentStep=0, previousTap;
function openStep(index){
  const [project,steps]=plans[model-1];
  if(!steps[index])return;
  currentStep=index;
  const [tools,description,outcome]=walkthroughs[project][index];
  copy.querySelector('small').textContent='Step 0'+(index+1)+' / 09';
  copy.querySelector('h3').textContent=steps[index][0];
  copy.querySelector('.stack').textContent=tools;
  copy.querySelector('p').textContent=description;
  copy.querySelector('p+p').textContent=outcome;
  prevStep.disabled=index===0;
  nextStep.disabled=index===steps.length-1;
  touches.clear();
  view.hidden=true;
  page.hidden=false;
  copy.scrollTop=0;
  copy.focus({preventScroll:true});
}
function overview(){
  page.hidden=true;
  view.hidden=false;
  previousTap=null;
  fit();
  view.querySelector('[data-node="'+currentStep+'"]')?.focus({preventScroll:true});
}
prevStep.onclick=()=>openStep(currentStep-1);
nextStep.onclick=()=>openStep(currentStep+1);
backToMap.onclick=overview;
page.onkeydown=e=>{
  if(e.key==='Escape')overview();
  else if(e.key==='ArrowLeft')openStep(currentStep-1);
  else if(e.key==='ArrowRight')openStep(currentStep+1);
  else return;
  e.preventDefault();
};
// The first tap can replace the diagram, so track the release across both views.
function doubleTap(e){
  const old=previousTap;
  previousTap=e;
  if(old && e.timeStamp-old.timeStamp<385 &&
    Math.hypot(e.clientX-old.clientX,e.clientY-old.clientY)<24){
    overview();
    return true;
  }
  return false;
}
copy.onpointerup=e=>{if(e.button===0)doubleTap(e)};
copy.ondblclick=overview;
view.ondblclick=overview;
const touches=new Map();
let tap;
const clamp=(n,bound)=>Math.max(-bound,Math.min(bound,n));
function paint(){
  tx=clamp(tx,340*zoom);ty=clamp(ty,190*zoom);
  view.querySelector('svg > g').setAttribute('transform',
    'translate('+(370+tx)+' '+(218+ty)+') scale('+zoom+') translate(-370 -218)');
}
function fit(){tx=ty=0;zoom=1;paint()}
function magnify(factor,x=0,y=0){
  const next=Math.min(5,Math.max(1,zoom*factor));
  tx=x+(tx-x)*next/zoom;
  ty=y+(ty-y)*next/zoom;
  zoom=next;paint();
}
function point(e){
  const r=view.getBoundingClientRect(),scale=Math.min(r.width/740,r.height/436);
  return [(e.clientX-r.left-r.width/2)/scale,(e.clientY-r.top-r.height/2)/scale];
}
function gesture(){
  const [a,b]=touches.values();
  if(!b)return [...a,1];
  return [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]))];
}
view.onpointerdown=e=>{
  if(e.button!==0 || touches.size>=2)return;
  tap=touches.size===0?e:null;
  view.setPointerCapture(e.pointerId);touches.set(e.pointerId,point(e));
};
view.onpointermove=e=>{
  if(!touches.has(e.pointerId))return;
  if(tap && Math.hypot(tap.clientX-e.clientX,tap.clientY-e.clientY)>5)tap=null;
  const [x,y,d]=gesture();
  touches.set(e.pointerId,point(e));
  const [nx,ny,nd]=gesture();
  tx+=nx-x;ty+=ny-y;magnify(nd/d,nx,ny);
};
view.onlostpointercapture=e=>touches.delete(e.pointerId);
view.onpointerup=e=>{
  if(!tap || tap.pointerId!==e.pointerId)return;
  tap=null;
  if(doubleTap(e))return;
  const [x,y]=point(e);
  const col=Math.round((x-tx)/zoom/254),row=Math.round((y-ty)/zoom/152);
  if(Math.abs(col)>1 || Math.abs(row)>1 ||
     Math.abs((x-tx)/zoom-col*254)>104 || Math.abs((y-ty)/zoom-row*152)>54)return;
  openStep((row+1)*3+1+(row===0?-col:col));
};
view.onwheel=e=>{
  if(!e.ctrlKey && !e.metaKey)return;
  e.preventDefault();magnify(Math.exp(-e.deltaY*.008),...point(e));
};
const actions=[()=>magnify(1/1.35),fit,()=>magnify(1.35)];
panel.querySelectorAll('.plan-head button').forEach((button,i)=>button.onclick=actions[i]);
view.onkeydown=e=>{
  if((e.key==='Enter'||e.key===' ') && e.target.hasAttribute('data-node')){
    openStep(Number(e.target.dataset.node));
  }else if(arrows[e.key]){
    const [x,y]=arrows[e.key];
    tx+=x*45;ty+=y*45;paint();
  }else if(e.key==='+'||e.key==='=')actions[2]();
  else if(e.key==='-')actions[0]();
  else if(e.key==='0')fit();
  else return;
  e.preventDefault();
};
function selectModel(next){
  model=(next+4)%4;
  switches.slice(1,-1).forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===model)));
  canvas.hidden=model!==0;
  panel.hidden=!model;
  page.hidden=true;view.hidden=false;previousTap=null;tap=null;
  touches.clear();grab=null;vx=vy=0;
  if(model){diagram(plans[model-1]);fit()}
  refresh();
}
switches.forEach((btn,i)=>btn.onclick=()=>selectModel(i===0?model-1:i===5?model+1:i-1));
refresh();
