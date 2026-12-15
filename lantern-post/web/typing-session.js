// Visitor input is temporary. Only this small line buffer is ever shown,
// and only the count of characters is exposed to the diagnostics.
import {strike,backspace} from './typing-score.js';
import {score,rate,firstFix,fixInterval,correction} from './typing-cues.js';

const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
export function session(){
  let current=null,token=0,hits=0,lastHit=-Infinity,elapsed=0;
  let part='type',frame=0,epoch=0,level=0,request=0,done=0,lastLook=0;
  let strokes=0,erased=0,restored=0;
  function enter(kind,at=0){
    frame=at;part=kind;done=0;epoch++;
    const edit=current.edit;
    if(kind==='look'){
      level=request;lastLook=elapsed;
      current.rebuke++;current.mood=level;
    }
    current.motion='hold';
    edit.phase=kind;
  }
  function press(boat,side,symbol){
    if(elapsed-lastHit>2.68&&!current)hits=0;
    hits++;
    request=hits>=5?3:hits>=2?2:1;
    lastHit=elapsed;
    if(!current){
      current={...strike(boat.lap),motion:'hold',guest:0,rebuke:0,mood:request,
        edit:{token:++token,base:boat.freight,start:boat.lap,bad:'',original:1,missing:0,phase:'typo',tick:0}};
      enter('look');
    }
    const edit=current.edit;
    edit.tick=++current.guest;
    current.guestSide=side;
    edit.original=Math.max(edit.original,[0,1,2,4][request]);
    edit.mood=request;
    if(symbol==='Backspace'||symbol==='Delete'){
      if(edit.bad)edit.bad=edit.bad.slice(0,-1);
      else edit.missing=clamp(edit.missing+1,0,edit.original);
    }else{
      edit.bad=(edit.bad+symbol).slice(-12);
    }
    if(part==='repair'||part==='clear'){
      // Getting interrupted mid-fix sends the paw back to Backspace.
      // Keep the existing selection and the amount already retyped.
      if(request>level||elapsed-lastLook>3.65)enter('look');
      else enter('erase',-6);
    }
    edit.phase='typo';
  }
  function contact(side,key){
    current.side=side;current.key=key;current.serial++;current.motion=part;
    current.edit.phase=part;strokes++;
  }
  function step(seconds){
    elapsed+=seconds;
    if(!current)return null;
    const edit=current.edit;
    frame+=seconds*rate;
    if((request>level&&(part!=='look'||frame>=15))||
       // During a long held key, finish a whole six-hit roll before
       // looking up again. Leave the paw time to work through the line.
       (level===3&&part==='erase'&&elapsed-lastLook>8.5&&elapsed-lastHit<.28&&
        done%6===0&&frame>=done*score[level].beat)){
      enter('look');
    }
    const {look,erase,repair,beat}=score[level];
    if(part==='look'){
      if(frame>=look.duration)enter('erase',frame-look.duration);
      else if(frame>=5)edit.phase='look';
    }
    if(part==='erase'){
      // A single held key cannot pin Unsloth in the first frame of a
      // reaction. Deletions continue at the contacts of the looping roll.
      while(frame>=done*beat+beat/2){
        if(!edit.bad&&edit.missing>=edit.original)break;
        contact(1,backspace);
        if(edit.bad)edit.bad=edit.bad.slice(0,-1);
        else edit.missing++;
        ++done;++erased;
      }
      if(!edit.bad&&edit.missing>=edit.original&&frame>=done*beat)enter('repair',frame-done*beat);
    }
    if(part==='repair'){
      while(edit.missing&&frame>=firstFix+fixInterval*done){
        const c=correction[done++];
        contact(c.side,c.key);
        --edit.missing;++restored;
      }
      if(!edit.missing){
        edit.phase='clear';
        part='clear';
      }
    }
    // Finish the last keystroke before easing back to the running clock.
    // Never show the unused notes at the tail of the repair flourish.
    const last=firstFix+fixInterval*(done-1);
    const out=part==='clear'?clamp((frame-last-3)/14,0,1):0;
    if(out>=1){current=null;part='type';frame=level=0;return null}
    const f=part==='look'?look.offset+frame:
      part==='erase'?erase.offset+Math.max(0,frame)%erase.duration:
      repair.offset+Math.min(frame,part==='clear'?last+5:repair.duration);
    return {state:current,frame:f,blend:out,epoch,part,age:frame};
  }
  function cancel(){
    hits=level=request=0;part='type';current=null;
  }
  function inspect(){
    return {part,mood:level,guest:current?.guest??0,phase:current?.edit.phase??'type',
      errors:current?.edit.bad.length??0,missing:current?.edit.missing??0,
      frame,strokes,erased,restored,token};
  }
  return {step,press,cancel,inspect,get active(){return !!current}};
}
