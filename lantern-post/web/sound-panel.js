import {defaultMix,outdoors} from './dub.js';
const $=id=>document.getElementById(id);
const html=document.documentElement;
const url=new URLSearchParams(location.search);
const store='lantern.sound.1';
export function panel({set,toggle,enable}){
  const mode=$('natureOnly'),picker=$('mix'),openers=[$('soundMix'),$('radioMix')];
  const levels={...defaultMix},rows=[...$('levels').querySelectorAll('input')];
  const mutes=[$('sound'),$('radioSound'),$('mixMute')];
  const headphone=$('binaural');
  let spatial=true;
  let caller,solo=url.has('ambience')||url.has('ambient');
  try{
    const values=JSON.parse(localStorage.getItem(store));
    if(typeof values?.headphones==='boolean')spatial=values.headphones;
    for(const k of Object.keys(levels)){
      const v=values?.[k];if(Number.isFinite(v)&&v>=0&&v<=1)levels[k]=v;
    }
  }catch{}
  function save(){
    try{localStorage.setItem(store,JSON.stringify({...levels,headphones:spatial}))}catch{}
  }
  function render(){
    for(const slider of rows){
      const key=slider.dataset.bus,level=Math.round(100*levels[key]);
      if(slider.valueAsNumber!==level)slider.valueAsNumber=level;
      slider.nextElementSibling.textContent=level+'%';
      slider.setAttribute('aria-valuetext',level+' percent');
      slider.disabled=solo&&!outdoors(key)&&key!=='master';
    }
    mode.checked=solo;headphone.checked=spatial&&!headphone.disabled;
    html.dataset.listen=solo?'nature':'all';
  }
  function open(show,button){
    if(show)caller=button;
    picker.hidden=!show;
    for(const b of openers)b.setAttribute('aria-expanded',String(show));
  }
  for(const button of openers)button.onclick=()=>{open(picker.hidden,button);enable()};
  for(const b of mutes)b.onclick=()=>{toggle();if(b.id==='radioSound')$('picture').focus({preventScroll:true})};
  for(const slider of rows)slider.oninput=()=>{
    levels[slider.dataset.bus]=slider.valueAsNumber/100;
    save();
    enable();set(levels,solo,spatial);render();
  };
  mode.onchange=()=>{
    solo=mode.checked;enable();set(levels,solo,spatial);render();
  };
  headphone.onchange=()=>{
    spatial=headphone.checked;
    save();enable();set(levels,solo,spatial);render();
  };
  function dismiss(){
    open(false);
    (caller?.offsetParent?caller:$('picture')).focus({preventScroll:true});
  }
  $('mixClose').onclick=dismiss;
  document.addEventListener('pointerdown',e=>{
    if(!picker.hidden&&!e.target.closest('#mix,#soundMix,#radioMix,#sound,#radioSound'))open(false);
  },true);
  addEventListener('keydown',ev=>{
    if(ev.ctrlKey||ev.altKey||ev.metaKey||ev.repeat)return;
    if(ev.code==='KeyN'&&!html.classList.contains('invited')){
      ev.stopImmediatePropagation();ev.preventDefault();
      if(picker.hidden){
        const opener=html.classList.contains('flight')?openers[1]:openers[0];
        open(true,opener);enable();
      }else dismiss();
    }else if(!picker.hidden&&ev.code==='Escape'){
      ev.preventDefault();ev.stopImmediatePropagation();dismiss();
    }else if(!picker.hidden&&ev.target.closest?.('#mix')){
      // Range keys, Space and Tab remain native controls in the mixer.
      if(ev.key!=='Tab')ev.stopPropagation();
    }
  },true);
  function refresh(off,failed,muted){
    const help=failed?'Sound unavailable':off?'Enable sound':'Mute sound';
    for(const b of mutes){
      const hint=b===$('sound')?help+' · S':help;
      b.dataset.hint=hint;b.setAttribute('aria-label',hint);
      b.setAttribute('aria-pressed',String(!off));
      b.querySelector('use').setAttribute('href',off?'#quietIcon':'#soundIcon');
      if(b===$('mixMute'))b.title=hint;
      b.disabled=failed;
    }
    for(const b of openers)b.disabled=failed;
  }
  render();
  function stereoOnly(){
    headphone.disabled=true;
    $('spaceHint').textContent='This browser uses directional stereo.';
    render();
  }
  return {refresh,levels,stereoOnly,get spatial(){return spatial},get solo(){return solo},get open(){return !picker.hidden}};
}
