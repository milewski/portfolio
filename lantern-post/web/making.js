// Camera sheet. Use the animated Blender pivots as the subjects so changes
// in a saved .blend travel with the dolly without another set of coordinates.
const {PI,sin,cos,min,max,exp}=Math;
const ease=(t,a,b)=>{const x=max(0,min(1,(t-a)/(b-a)));return x*x*(3-2*x)};
export const chapters=[
  [0,'First layers','Snapmaker U1'],
  [5.67,'Special pickup','RabbitMQ'],
  [9.48,'Millwrights’ wharf','RabbitMQ'],
  [11.084,'Under the loupe','Ferris  ·  ESP32'],
  [13.19,'Mill lane','RabbitMQ'],
  [16.143,'Over the canal','RabbitMQ'],
  [20.946,'The flight deck','Ferris  ·  ESP32'],
  [22.613,'A delivery for Ferris','RabbitMQ  ·  Rust'],
  [25.174,'Final assembly','Rust  ·  ESP32'],
  [29.111,'Radio check','Ferris  ·  Kite'],
  [31.645,'Liftoff','Kite'],
  [34.661,'Test flight','Kite'],
  [42.677,'West landing','Airmail depot']
];
export const chapter=t=>chapters.findLast(row=>row[0]<=t)||chapters[0];
export function composition(t,carrier,vehicle){
  if(t<5.67){
    const u=ease(t,-1.29,6.67);
    return [10.916,-3.429,2.449+.081*ease(t,0,1.371)-.103*u,3.633-.922*u,-43.29+14.917*u,14.773+5.665*u,35.963];
  }
  if(t<9.48){
    const a=ease(t,5.049,9.715);
    return [10.676+.465*a,-4.251-.462*a,2.269-.329*a,4.871+1.067*a,-62.8+23.823*a,21.794+6.84*a,41.635];
  }
  if(t<11.084){
    const u=ease(t,9.48,13.49);
    return [carrier.x,carrier.y+.127,carrier.z+.847,4.318+.644*u,12.077-10.028*u,25.177+48.979*ease(t,10.289,12.946),43.1];
  }
  if(t<13.19){
    const u=ease(t,10.682,13.434);
    return [-7.789,-4.037,2.298-.105*u,2.033-.131*u,-15.451+20.799*u,19.513+9.198*u,46.748];
  }
  if(t<16.143){
    const u=ease(t,13.04,16.44);
    return [carrier.x,carrier.y,carrier.z+.844,5.413+.232*u,99.341+64.198*u,77.55-10.388*u,41.8];
  }
  if(t<20.946){
    const u=ease(t,15.483,21.381);
    return [carrier.x-.021,carrier.y,carrier.z+.818,5.127+4.916*sin(PI*u),-15.58+31.73*u,34.413+13.715*u,41.186];
  }
  if(t<22.613){
    const u=ease(t,20.669,22.744);
    return [-7.836+.038*u,-4.01,2.434,2.859+.241*u,8.613-8.73*u,11.283+5.14*u,38.599];
  }
  if(t<25.174){
    const u=ease(t,22.037,25.697);
    return [-6.939-.714*u,-4.133,2.215,3.215-.612*u,-33.667+28.124*u,28.382-9.39*u,53.866];
  }
  if(t<29.111){
    const u=ease(t,24.619,29.57);
    return [-7.839+.035*u,-4.141,2.278-.166*u,2.787-.548*u,6.335-6.627*u,22.398+6.977*u,40.582];
  }
  if(t<31.645){
    const u=ease(t,28.941,32.127);
    return [-7.781,-4.156,2.175+.145*u,3.003+.079*u,8.19-7.726*u,19.3-4.82*u,40.822];
  }
  if(t<42.677){
    const u=ease(t,31.645,34.343),v=ease(t,34.601,39.447),w=ease(t,40.18,42.677);
    return [vehicle.x,vehicle.y,vehicle.z+.123,2.715+2.537*u+.523*w,
      -8.99+12.441*u-18.21*v+35.987*w,11.196+6.388*u+6.661*v-5.813*w,42.374];
  }
  const u=ease(t,42.677,44.715),k=ease(t,45.264,48.729);
  return [vehicle.x*(1-u)-14.209*u,vehicle.y*(1-u)-3.534*u,
    (vehicle.z+.138)*(1-u)+4.097*u-.441*k,5.144+.537*k,13.761-10.17*u-8.128*k,23.3+11.5*u,42.475];
}
export function shotCoordinates(values,eye,aim,aspect){
  const [x,y,z,d,turn,slope,fov]=values;
  const a=turn*PI/180,b=slope*PI/180;
  eye.set(x+d*cos(b)*sin(a),y-d*cos(b)*cos(a),z+d*sin(b));aim.set(x,y,z);
  return min(102,Math.atan(Math.tan(fov*PI/360)*max(1,1.49/aspect))*360/PI);
}
