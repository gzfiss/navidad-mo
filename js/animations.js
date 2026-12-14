import { wishes } from './gifts.js';

const layer = document.querySelector('#magic');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
export const wait = ms => new Promise(done => setTimeout(done, reduce.matches ? 0 : ms));

export function atmosphere() {
  const snow = document.querySelector('#snow');
  for (let i=0;i<28;i++) {
    const flake = document.createElement('i');
    flake.className='flake';
    flake.style.cssText=`--x:${Math.random()*100}%;--s:${2+Math.random()*3}px;--time:${9+Math.random()*12}s;--delay:-${Math.random()*20}s;--drift:${Math.random()*75-38}px`;
    snow.append(flake);
  }
}

function point(element) {
  const b=element.getBoundingClientRect();
  return {x:b.x+b.width/2,y:b.y+b.height/2,w:b.width};
}
export function shine(element, count=14, hearts=false) {
  if(reduce.matches)return;
  const center=point(element);
  for(let i=0;i<count;i++) {
    const spark=document.createElement('span');
    const angle=Math.random()*Math.PI*2;
    const radius=20+Math.random()*62;
    spark.className='spark';
    spark.textContent=hearts && i%3===0?'♡':'✦';
    spark.style.cssText=`left:${center.x}px;top:${center.y}px;color:${i%3?'#ffdf9e':'#f499bb'}`;
    layer.append(spark);
    const anim=spark.animate([{transform:'scale(.4)',opacity:1},{transform:`translate(${Math.cos(angle)*radius}px,${Math.sin(angle)*radius+15}px) scale(.2)`,opacity:0}],{duration:620+Math.random()*320,easing:'ease-out'});
    anim.onfinish=()=>spark.remove();
  }
}

export function miniMarkup(number) {
  const icon = wishes[number - 1]?.[3];
  return `<span class="heirloom" aria-hidden="true"><span class="lining"></span><span class="inside-paper"></span><span class="lower-fold"></span><span class="upper-fold"></span><span class="wax-number">${number || ''}</span>
    ${icon ? `<svg class="engraving" viewBox="0 0 180 115"><use href="./assets/images/wishes.svg#${icon}"/></svg>` : ''}</span>`;
}

export const positionOf=point;
export const middle=()=>({x:innerWidth/2,y:innerHeight*.46,w:Math.min(innerWidth*.62,260)});

// A quadratic Bézier arc keeps the envelope travelling continuously between two measured anchors.
export async function fly(from,to,{number=0,duration=780,bend=0,open=false}={}) {
  if(reduce.matches)return;
  const letter=document.createElement('div');
  letter.className='mini flight';
  letter.innerHTML=miniMarkup(number);
  letter.setAttribute('aria-hidden','true');
  const width=100,height=65;
  Object.assign(letter.style,{left:'0',top:'0',width:width+'px',height:height+'px'});
  document.body.append(letter);
  const control={x:(from.x+to.x)/2+bend,y:Math.min(from.y,to.y)-Math.min(innerHeight*.23,135)};
  const frames=Array.from({length:31},(_,i)=>{
    const t=i/30,u=1-t;
    const x=u*u*from.x+2*u*t*control.x+t*t*to.x;
    const y=u*u*from.y+2*u*t*control.y+t*t*to.y;
    const size=(from.w*u+to.w*t)/width;
    return {transform:`translate(${x-width/2}px,${y-height/2}px) rotate(${Math.sin(t*Math.PI*2)*15}deg) scale(${size})`};
  });
  const trail=setInterval(()=>shine(letter,2),100);
  try {
    await letter.animate(frames,{duration,easing:'ease-in-out',fill:'both'}).finished;
    if(open){letter.classList.add('unseal');await wait(1070);}
  } finally {clearInterval(trail);letter.remove();}
}

export async function heartSky() {
  if(reduce.matches)return;
  const center={x:innerWidth*.5,y:innerHeight*.34};
  const size=Math.min(innerWidth*.31,155)/16;
  const points=Array.from({length:45},(_,i)=>{
    const t=i/45*Math.PI*2;
    return {x:center.x+size*16*Math.sin(t)**3,y:center.y-size*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))};
  });
  await Promise.all(points.map(async(p,i)=>{
    const star=document.createElement('i');
    star.className='spark';
    star.textContent=i%9===0?'★':'·';
    star.style.fontSize=i%9===0?'22px':'20px';
    layer.append(star);
    const startX=innerWidth*(.18+(i%5)*.15);
    const end=`translate(${p.x}px,${p.y}px)`;
    await star.animate([{transform:`translate(${startX}px,${innerHeight*.83}px)`,opacity:0},{opacity:1,offset:.22},{transform:end,opacity:1,offset:.65},{transform:end,opacity:1}],{duration:2100,easing:'ease-in-out'}).finished;
    star.remove();
  }));
}

