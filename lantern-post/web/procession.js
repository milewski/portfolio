// A second elephant takes the long way round. Times are village seconds,
// followed by east, north and an optional heading in degrees.
import {road} from './lanes.js';

const bandstand=[4.1,2.03,-90];
const procession=[
  // Follow the balloon performer off the stone arch and onto the red bridge.
  [1.01,3.4,4.881,90],[1.79,4.662,4.389],[2.47,5.627,3.51],
  [2.924,5.822,2.827],[3.359,5.652,2.301],[3.788,5.127,2.046],
  [4.241,4.441,2.028],[5.33,2.783,2.03],[7.24,0,2.02],[9.317,-2.919,2.053],

  // Turn back at the west abutment. Take the centre until the butterfly
  // passes, then leave the north lane open for RabbitMQ and the blue act.
  [10.88,-4.572,2.07],[11.263,-4.863,2.029],[11.711,-5.136,1.897],
  [12.172,-5.239,1.658,0],[12.603,-5.129,1.435],[13.008,-4.847,1.343],
  [13.529,-4.225,1.509],[14.56,-2.535,1.581],[15.727,-.779,1.173],
  [17.37,1.698,.722],[18.162,2.637,.701],[19.028,3.535,.677],

  // Turn behind the performer, clear the rail and settle facing the organ.
  [19.793,4.509,.7],[20.231,5.026,.885],[20.617,5.225,1.244],
  [21.008,5.118,1.553],[21.345,4.727,1.834,-111],[21.782,4.19,2.03,-90],
  [22,...bandstand],[36.862,...bandstand],

  // Rejoin the procession and head up to the stone crossing ahead of Ollama.
  [37.85,3.046,2.03],[39.37,-.091,2.03],[40.943,-3.079,2.03],
  [42.06,-5.182,2.081],[42.65,-5.801,2.682],[43.318,-5.668,3.617],
  [43.957,-4.944,4.339],[44.38,-4.195,4.742,101],[44.926,-3.263,4.881,90],
  [46.947,0,4.881]
];

export const march=road(procession,3,1.29);
