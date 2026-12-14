import {wishes,giftNote} from './gifts.js';
import {atmosphere,wait,shine,fly,heartSky,positionOf,middle,miniMarkup} from './animations.js';

const get=selector=>document.querySelector(selector);
const stages=[...document.querySelectorAll('.stage')];
const mail=get('#mail'),letter=get('#letter'),portrait=get('.portrait'),branches=get('#branches');
const dialog=get('#wish'),content=get('#wish-content');
const read=new Set();
let busy=false,selected=null,finished=false;

function scene(id) {
  stages.forEach(stage=>{stage.hidden=stage.id!==id;});
  window.scrollTo({top:0,behavior:'instant'});
}
function focusScene(id) {
  get('#'+id).querySelector('[tabindex="-1"],button')?.focus({preventScroll:true});
}
function progress() {
  get('#progress').textContent=`Has descubierto ${read.size} de 5 deseos`;
}
const anchors=[[53,30,-9],[36,43,6],[64,48,-4],[30,65,-7],[68,70,10]];
const buttons=anchors.map(([x,y,angle],index)=>{
  const button=document.createElement('button');
  button.className='mini';
  button.style.cssText=`--x:${x}%;--y:${y}%;--tilt:${angle}deg`;
  button.style.setProperty('--delay', -index*.63+'s');
  button.innerHTML='<span class="hanging">'+miniMarkup(index+1)+'</span>';
  button.setAttribute('aria-label',`Abrir deseo ${index+1}`);
  button.setAttribute('aria-haspopup','dialog');
  button.addEventListener('click',()=>openWish(index));
  branches.append(button);
  return button;
});

mail.addEventListener('click',async()=>{
  if(busy)return;
  busy=true;mail.disabled=true;
  get('#intro').classList.add('opening');
  shine(mail,22);
  await wait(1300);
  scene('letter');letter.classList.add('reading');focusScene('letter');busy=false;
});

get('#discover').addEventListener('click',async()=>{
  if(busy)return;
  busy=true;
  const paper=letter.querySelector('.paper');
  const start=positionOf(paper);
  start.w=Math.min(start.w*.46,230);
  paper.classList.add('folding');
  await wait(510);
  scene('tree');portrait.classList.add('arriving');
  branches.style.visibility='hidden';branches.inert=true;
  const target=positionOf(portrait);
  const landing={x:target.x,y:target.y-target.w*.06,w:48};
  await fly(start,landing,{duration:1950,bend:-innerWidth*.36});
  await Promise.all(buttons.map((b,i)=>fly(landing,positionOf(b),{number:i+1,duration:850,bend:(i-2)*24})));
  branches.style.visibility='';branches.inert=false;busy=false;
  buttons.forEach(b=>shine(b,5));buttons[0].focus({preventScroll:true});
});

async function openWish(index) {
  if(busy||dialog.open)return;
  busy=true;selected=index;
  const button=buttons[index];
  const from=positionOf(button);button.style.visibility='hidden';
  await fly(from,middle(),{number:index+1,open:true});
  read.add(index);progress();
  button.classList.add('seen');button.setAttribute('aria-label',`Releer: ${wishes[index][0]}`);
  content.innerHTML=giftNote(index);
  dialog.classList.toggle('heart-note',index===4);
  dialog.setAttribute('aria-labelledby','wish-title');
  dialog.showModal();
  if(index===4){
    const art=content.querySelector('.gift-art');
    const hearts=document.createElement('span');
    hearts.className='heart-halo';hearts.setAttribute('aria-hidden','true');hearts.textContent='♡   ✦   ♡';
    art.after(hearts);
  }
  busy=false;
}
get('#list-link').addEventListener('click',()=>{
  if(busy)return;
  selected=null;
  dialog.classList.remove('heart-note');
  content.innerHTML='<h2 id="wish-title">Mis cinco deseos</h2><ol class="index-list">'+wishes.map(([title,product,message])=>`<li><b>${title}</b><br>${product} <i>${message}</i></li>`).join('')+'</ol>';
  dialog.setAttribute('aria-labelledby','wish-title');dialog.showModal();
});
dialog.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>dialog.close()));
dialog.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();dialog.close();}});
dialog.addEventListener('close',async()=>{
  if(selected===null)return;
  busy=true;
  const button=buttons[selected];
  await fly(middle(),positionOf(button),{number:selected+1});
  button.style.visibility='';button.focus({preventScroll:true});
  if(read.size===wishes.length&&!finished) {
    finished=true;portrait.classList.add('complete');
    buttons.forEach(b=>shine(b,10,true));
    await heartSky();showEnding();
    get('#end-link').hidden=false;
  }
  selected=null;busy=false;
});
function showEnding() {
  scene('ending');focusScene('ending');
  shine(get('.signature'),36,true);
}
get('#end-link').addEventListener('click',()=>{if(!busy)showEnding();});
get('#reread').addEventListener('click',()=>{scene('tree');buttons[0].focus({preventScroll:true});});
get('#replay').addEventListener('click',()=>{
  read.clear();progress();finished=false;selected=null;busy=false;
  buttons.forEach((b,i)=>{b.classList.remove('seen');b.setAttribute('aria-label',`Abrir deseo ${i+1}`);});
  portrait.classList.remove('arriving','complete');
  letter.classList.remove('reading');letter.querySelector('.paper').classList.remove('folding');
  get('#end-link').hidden=true;get('#intro').classList.remove('opening');
  scene('intro');mail.disabled=false;mail.focus({preventScroll:true});
});
portrait.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const rect=portrait.getBoundingClientRect();
  portrait.style.setProperty('--shift',((e.clientX-rect.x)/rect.width-.5)*6+'px');
});
portrait.addEventListener('pointerleave',()=>portrait.style.removeProperty('--shift'));

const track=new Audio();track.loop=true;track.preload='none';
const toggle=get('#music'),volume=get('#volume');let playing=false,fadeFrame=0,revision=0;
function fade(destination,onEnd) {
  cancelAnimationFrame(fadeFrame);
  const start=performance.now(),from=track.volume;
  function step(now) {
    const t=Math.min(1,(now-start)/560);
    track.volume=Math.max(0,Math.min(1,from+(destination-from)*t));
    if(t<1)fadeFrame=requestAnimationFrame(step);else onEnd?.();
  }
  fadeFrame=requestAnimationFrame(step);
}
toggle.addEventListener('click',async()=>{
  const request=++revision;
  playing=!playing;
  toggle.setAttribute('aria-pressed',String(playing));
  if(!playing){fade(0,()=>track.pause());return;}
  if(!track.src){track.src='./assets/audio/twinkling-lights-reimagined.mp3';track.volume=0;}
  try {await track.play();if(request===revision)fade(Number(volume.value));}
  catch {if(request===revision){playing=false;toggle.setAttribute('aria-pressed','false');get('#status').textContent='La música no está disponible.';toggle.title='Música no disponible';}}
});
volume.addEventListener('input',()=>{if(playing)fade(Number(volume.value));});
atmosphere();progress();

