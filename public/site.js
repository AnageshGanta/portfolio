const modal = document.querySelector('#details');
const body = document.querySelector('#content');
function reconcile(index) {
  const expected = 4 * 25;
  const actual = [75, 100][index];
  body.querySelectorAll('[data-sample]').forEach(button => {
    button.setAttribute('aria-pressed', String(Number(button.dataset.sample) === index));
  });
  body.querySelector('.result').textContent =
    'Records     1 in / 1 out\nExpected    $' + expected + '\nReceived    $' + actual +
    '\nCheck       ' + (expected === actual ? 'Matched' : '$' + (expected - actual) + ' missing');
}
document.querySelectorAll('[data-open]').forEach(button => {
  button.addEventListener('click', () => {
    const id = button.dataset.open;
    body.replaceChildren(document.getElementById(id).content.cloneNode(true));
    if (id === 'audit') reconcile(0);
    modal.showModal();
    body.scrollTop = 0;
  });
});
modal.addEventListener('click', event => {
  const option=event.target.closest('[data-option]');
  if(option){
    body.querySelectorAll('[data-option]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn===option)));
    body.querySelectorAll('.example>div').forEach((item,index)=>item.hidden=index!==Number(option.dataset.option));
  }
  const workflow=event.target.closest('[data-model]');
  if(workflow){
    modal.close();
    selectModel(Number(workflow.dataset.model));
    view.focus({preventScroll:true});
    panel.scrollIntoView({block:'center'});
  }
  const sample = event.target.closest('[data-sample]');
  if (sample) reconcile(Number(sample.dataset.sample));
  if (event.target === modal) {
    const rect = modal.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) modal.close();
  }
});
document.querySelector('#close').onclick = () => modal.close();

const dropdown = document.querySelector('.dropdown');
const toggle = dropdown.querySelector('button');
const expand = value => toggle.setAttribute('aria-expanded',String(value));
let hoverOpened=false;
dropdown.addEventListener('pointerenter',e=>{
  if(e.pointerType==='mouse' && toggle.getAttribute('aria-expanded')==='false'){
    hoverOpened=true;
    expand(true);
  }
});
dropdown.onpointerleave=e=>{
  if(e.pointerType==='mouse' && !dropdown.matches(':focus-within')) expand(false);
  hoverOpened=false;
};
toggle.onclick=()=>{
  expand(hoverOpened || toggle.getAttribute('aria-expanded')==='false');
  hoverOpened=false;
};
document.addEventListener('click',e=>{
  if(!toggle.contains(e.target)) expand(false);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && toggle.getAttribute('aria-expanded')==='true'){
    expand(false);
    toggle.focus();
  }
});
dropdown.onfocusout=e=>{if(!dropdown.contains(e.relatedTarget)) expand(false)};
const observer=new IntersectionObserver(entries=>{
  for(const entry of entries) if(entry.isIntersecting){
    entry.target.classList.add('arrive');
    observer.unobserve(entry.target);
  }
},{rootMargin:'0px 0px -3% 0px'});
document.querySelectorAll('article,.sectionhead,.split>*,footer .wrap').forEach(el=>observer.observe(el));

const charts = [
  ['btc-12h', document.querySelector('.chart-open img').alt],
  ['btc-1h', 'Hourly Bitcoin chart with a local pullback followed by a higher high'],
  ['nvda-1d', 'NVIDIA daily candles with green markers near a December trough followed by a rebound'],
  ['btc-band', 'Bitcoin across multiple market cycles with my custom green bands'],
  ['btc-fibma', 'Bitcoin falling toward the purple line of my custom FibMA indicator']
];
const chartView = document.querySelector('#chart-view');
const chartTabs = [...document.querySelectorAll('.chart-tabs button')];
const [previousChart,nextChart,closeChart] = chartView.querySelectorAll('button');
let selectedChart = 0;
function showChart(index) {
  selectedChart = (index + charts.length) % charts.length;
  const indicator = selectedChart < 3 ? 0 : selectedChart - 2;
  document.querySelectorAll('.indicators>div').forEach((item,i)=>item.hidden=i!==indicator);
  const [file,alt] = charts[selectedChart];
  const url = 'assets/markets/' + file + '.png';
  chartTabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',String(i===selectedChart)));
  document.querySelectorAll('.chart-notes>div').forEach((note,i)=>note.hidden=i!==selectedChart);
  for(const img of document.querySelectorAll('.chart-open img,#chart-view img')){
    img.src=url;
    img.alt=alt;
  }
  chartView.querySelector('strong').textContent=chartTabs[selectedChart].textContent;
  chartView.querySelector('a').href=url;
}
chartTabs.forEach((tab,i)=>tab.onclick=()=>showChart(i));
document.querySelector('.chart-open').onclick=()=>{
  showChart(selectedChart);
  chartView.showModal();
};
previousChart.onclick=()=>showChart(selectedChart-1);
nextChart.onclick=()=>showChart(selectedChart+1);
closeChart.onclick=()=>chartView.close();
chartView.onkeydown=e=>{
  if(e.key==='ArrowLeft')previousChart.click();
  if(e.key==='ArrowRight')nextChart.click();
};
chartView.onclick=e=>{if(e.target===chartView)chartView.close()};

const builds = {
  audi: [
    ['pair','Red Audi A5 in front of the black AMG at sunset'],
    ['front','Front view of the A5 with gloss black badges and a front lip'],
    ['workshop','Audi A5 with the hood open in the workshop']
  ],
  amg: [
    ['amg-front','Black Mercedes-AMG C 43 from the front left with red brake calipers'],
    ['amg-rear','Rear of the C 43 with a carbon fiber spoiler, next to the red Audi A5'],
    ['amg-side','Side profile of the C 43 in low sun'],
    ['amg-cabin','C 43 center console and AMG emblem under pink ambient lighting'],
    ['amg-spoiler','Close view of the carbon fiber spoiler and AMG badge'],
    ['amg-handle','Carbon fiber door handle on the C 43'],
    ['amg-door','Mercedes-Benz emblem on the brushed metal door trim']
  ]
};
const garageView=document.querySelector('#garage-view');
const garageMain=document.querySelector('.garage-main');
const thumbnails=document.querySelector('.thumbs');
const buildTabs=document.querySelectorAll('[data-build]');
let photos,photoIndex;
function showPhoto(index){
  photoIndex=(index+photos.length)%photos.length;
  const [file,alt]=photos[photoIndex];
  for(const img of [garageMain.querySelector('img'),garageView.querySelector('img')]){
    img.src='assets/garage/'+file+'.webp';
    img.alt=alt;
  }
  garageView.querySelector('span').textContent=(photoIndex+1)+' / '+photos.length;
  Array.from(thumbnails.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===photoIndex)));
}
function showBuild(id){
  photos=builds[id];
  document.querySelector('.garage-photos').hidden=!photos.length;
  buildTabs.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.build===id)));
  document.querySelectorAll('[data-car]').forEach(el=>el.hidden=el.dataset.car!==id);
  thumbnails.replaceChildren(...photos.map(([file,alt],i)=>{
    const button=document.createElement('button');
    const img=new Image();
    img.src='assets/garage/'+file+'.webp';
    img.alt=alt;
    button.append(img);
    button.onclick=()=>showPhoto(i);
    return button;
  }));
  if(photos.length)showPhoto(0);
}
document.querySelector('.garage').addEventListener('toggle',e=>{
  if(e.target.open && !photos)showBuild('audi');
});
buildTabs.forEach(b=>b.onclick=()=>showBuild(b.dataset.build));
garageMain.onclick=()=>garageView.showModal();
const [prevPhoto,nextPhoto,exitPhoto]=garageView.querySelectorAll('button');
prevPhoto.onclick=()=>showPhoto(photoIndex-1);
nextPhoto.onclick=()=>showPhoto(photoIndex+1);
exitPhoto.onclick=()=>garageView.close();
garageView.onkeydown=e=>{
  if(e.key==='ArrowRight')nextPhoto.click();
  if(e.key==='ArrowLeft')prevPhoto.click();
};
garageView.onclick=e=>{if(e.target===garageView)garageView.close()};

const messageForm=document.querySelector('#message-form');
const sendButton=messageForm.querySelector('button');
const messageStatus=document.querySelector('#message-status');
messageForm.addEventListener('input',e=>{
  e.target.setCustomValidity('');
  messageStatus.textContent='';
});
messageForm.addEventListener('submit',async e=>{
  e.preventDefault();
  if(sendButton.disabled)return;
  const fields=[...messageForm.querySelectorAll('[required]')];
  for(const field of fields){
    if(!field.value.trim()){
      field.setCustomValidity('Please enter more than spaces.');
      field.reportValidity();
      return;
    }
  }
  const data=Object.fromEntries(new FormData(messageForm));
  sendButton.disabled=true;
  fields.forEach(field=>field.readOnly=true);
  messageStatus.classList.remove('error');
  messageStatus.textContent='Sending…';
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),18000);
  try{
    const response=await fetch(messageForm.action,{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify(data),signal:controller.signal
    });
    const result=await response.json();
    if(!response.ok || result.sent!==true)throw Error();
    messageForm.reset();
    messageStatus.textContent='Thanks! Your message was sent.';
  }catch{
    messageStatus.classList.add('error');
    messageStatus.textContent='Couldn’t confirm delivery. Your draft is still here. Please retry or use the email link.';
  }finally{
    clearTimeout(timer);
    fields.forEach(field=>field.readOnly=false);
    sendButton.disabled=false;
  }
});
