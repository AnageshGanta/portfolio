// A trefoil built from cross sections perpendicular to its tangent.
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const control = document.querySelector('#motion');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const { sin, cos, PI } = Math;
let playing = !reduced.matches, visible = true, time = 0, last = 0, frame;
let aimX = 0, aimY = 0, x = 0, y = 0;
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
  ctx.setTransform(scale,0,0,scale,canvas.width/2,canvas.height*.525);
  ctx.clearRect(-400,-400,800,800);
  const a = .36 + .24*sin(time*.53) + x, b = -.18 + .23*sin(time*.45) + y;
  const c = -.37 + .22*sin(time*.33) + Math.min(scrollY/1600,.45);
  const ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b),cc=cos(c),sc=sin(c);
  function project(u,v,w){
    const h = ca*u+sa*w, k = ca*w-sa*u, l = cb*v-sb*k;
    const z = sb*v+cb*k, size = 83/(1-z*.045);
    return [(cc*h-sc*l)*size,(sc*h+cc*l)*size,z];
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
function animate(now){
  time+=Math.min(50,now-last)/1000;
  last=now;
  x+=(aimX-x)*.06;
  y+=(aimY-y)*.06;
  draw();
  frame=requestAnimationFrame(animate);
}
function update(){
  cancelAnimationFrame(frame);
  control.setAttribute('aria-label',playing?'Pause animation':'Play animation');
  control.textContent=playing?'Ⅱ':'▶';
  draw();
  if(playing && visible) frame=requestAnimationFrame(animate);
}
new ResizeObserver(()=>{
  canvas.width=Math.round(canvas.clientWidth*Math.min(2,devicePixelRatio));
  canvas.height=Math.round(canvas.clientHeight*Math.min(2,devicePixelRatio));
  draw();
}).observe(canvas);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(canvas);
canvas.onpointermove=e=>{
  aimX=(e.offsetX/canvas.clientWidth-.5)*.85;
  aimY=(e.offsetY/canvas.clientHeight-.5)*.8;
};
canvas.onpointerleave=()=>{aimX=aimY=0};
control.onclick=()=>{playing=!playing;update()};
reduced.onchange=()=>{playing=!reduced.matches;update()};
update();
