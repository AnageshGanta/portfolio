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
  ['nvda-1d', 'NVIDIA daily candles with green markers near a December trough followed by a rebound'],
  ['btc-1h', 'Hourly Bitcoin chart with a local pullback followed by a higher high'],
  ['btc-band', 'Bitcoin candles across several years over a green price band with volume below'],
  ['btc-volume', 'Bitcoin price with a long-term magenta curve and volume bars']
];
const chartView = document.querySelector('#chart-view');
const chartTabs = [...document.querySelectorAll('.chart-tabs button')];
const [previousChart,nextChart,closeChart] = chartView.querySelectorAll('button');
let selectedChart = 0;
function showChart(index) {
  selectedChart = (index + charts.length) % charts.length;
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
