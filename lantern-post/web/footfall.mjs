import {crossing} from './lanes.js';
const names=['Llama','Rabbit'];
let last={},prev={},maximum=[0,0];
for(let k=0;k<48*60;k++){
  const t=k/60,P=crossing(t);
  if(!(k%120)&&process.argv.includes('table'))console.log(t,...P.map(({x,y,yaw})=>[x.toFixed(1),y.toFixed(1),Math.round(yaw*57.2958)].join(',')));
  for(let i=0;i<P.length;i++){
    const {x,y,speed,yaw}=P[i];maximum[i]=Math.max(maximum[i],speed);
    const turn=Math.acos(Math.cos(yaw-(prev[i]??yaw)));
    if(turn>.227)console.log('swerve',names[i],turn.toFixed(3),t.toFixed(3));
    prev[i]=yaw;
    for(let j=i+1;j<P.length;j++){
      const d=Math.hypot(x-P[j].x,y-P[j].y),key=names[i]+' & '+names[j];
      let m=last[key];
      if(d<1.927){
        if(!m)m=last[key]={t,d:50};
        if(d<m.d)Object.assign(m,{d,when:t,x,y});
      }else if(m){
        console.log(key,'gap',m.d.toFixed(2),'at',m.when.toFixed(2),'near',m.x.toFixed(2),m.y.toFixed(2));
        delete last[key];
      }
    }
  }
}
console.log('Peak speeds',maximum);
