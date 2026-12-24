// Capture list shared by the camera, offline contact sheet and loopback server.
import {waitForIncident} from './incident-score.js';
export const eventOrigin=waitForIncident;
export const moments=[
  ['01-something-stirs',.24,'An uneasy chime','The canal','The red bridge and the post office in warm afternoon light.'],
  ['02-at-the-seam',3.253,'Something stirs','The first scratch','A golden eye peers through a split in the paper.'],
  ['03-the-first-claw',4.253,'A claw at the window','The breach','A purple claw grips the edge of the tear above the bridge.'],
  ['04-paper-tear',5.618,'Pull!','The breach','The creature yanks the town apart and sends paper flying.'],
  ['05-the-paper-mite',6.779,'The Paper Mite','The first roar','A horned monster with a CVE tag pulls the paper apart as a parcel and a letter sprint away.'],
  ['06-run-for-cover',9.762,'Run for cover','The towpath','Frightened letters and parcels flee in opposite directions.'],
  ['07-special-delivery',13.883,'Special delivery','The courier house','A winged letter with a green seal swoops out of the post office.'],
  ['08-patch-applied',14.927,'Seeing stars','The impact','The green seal lands on the monster’s forehead. Golden stars orbit its horns.'],
  ['09-slipping',16.441,'Losing its grip','The retreat','The Paper Mite slips down through the white gap.'],
  ['10-the-stitches',18.151,'Golden stitches','The seam','Golden threads lace the two halves of the town together.'],
  ['11-repaired',18.824,'Patch delivered','The red bridge','A sticking plaster with a green seal closes the last hole.'],
  ['12-home-again',22.183,'Back on duty','The canal','The canal is whole again and the mail run continues.']
].map(([id,time,title,place,alt])=>({id,time,title,place,alt,pose:'cve='+time+'&t='+eventOrigin}));

function shots(kind,origin,list){
  return list.map(([id,time,title,place,alt])=>({id,time,title,place,alt,pose:kind+'='+time+'&t='+origin+'&seed=0'}));
}
export const bugsMoments=shots('bugs',5.108,[
  ['01-failed-checks',2.841,'Three failed checks','The workbench','The build log reports three failures on the curved display.'],
  ['02-null-pointer',5.61,'Null pointer','At the falls','A red-edged mouse pointer escapes into the air between the two cable cars.'],
  ['03-uncaught',8.277,'Uncaught exceptions','The red bridge','A swarm of errant memory addresses and warning signs surrounds the bridge.'],
  ['04-use-after-free',10.33,'Use after free','At the wheel','An angry chip unravels a turning water wheel into a tangle of colored wires.'],
  ['05-little-runner',13.336,'A long way to go','The towpath','A frightened parcel runs for cover carrying a little teal bow.'],
  ['06-bolt-the-door',17.377,'Right behind you','The east lock','The last courier slips inside before the doors close.'],
  ['07-stack-overflow',21.63,'Stack overflow','The clock tower','The clock face multiplies along with the frames on a runaway call stack.'],
  ['08-at-the-door',26.111,'Hold fast','The post office','A glitching arrow bounces off a locked door.'],
  ['09-count-to-three',27.794,'Turn it up','The market','The Raspberry Pi gramophone swings its brass horn toward the cloud of errors.'],
  ['10-a-clean-build',30.92,'Clear the air','The canal','A blue wave shoots across the village, clearing the swarm.'],
  ['11-all-clear',34.361,'Is it safe?','The post office','A little courier peeks through the unlocked doors.'],
  ['12-passing',38.53,'Back to green','The workbench','The terminal shows three passing checks.']
]);
export const krakenMoments=shots('kraken',3.26,[
  ['01-quayside',.83,'The morning round','The west quay','Two workshops on the canal as Docker collects the morning cargo.'],
  ['02-watching',2.37,'Somebody’s watching','The seam','A huge gold eye appears through a ripped corner of the sky.'],
  ['03-tear',4.56,'The first roar','The canal','The sheet tears in two as the giant pulls itself up.'],
  ['04-eight-arms',5.459,'Eight arms','The breach','The Kraken opens its mouth and unfurls eight arms lined with suckers.'],
  ['05-pull-request',9.154,'The Great Pull Request','The first catch','The Kraken has the cable car, the wheel and boxes of code in its grasp.'],
  ['06-airmail',11.452,'Incoming!','The breach','The Kraken sends cases of cargo tumbling across the frame.'],
  ['07-wrong-address',12.334,'Wrong address','The audience','A wooden cargo case flies straight at the viewer.'],
  ['08-the-catch',15.253,'A bigger catch','High above the canal','The Kraken holds a startled Docker and its pilot.'],
  ['09-spray',17.61,'A face full of water','The escape','Docker blasts the pursuing Kraken with a jet of spray.'],
  ['10-last-lift',19.7,'Mind the tram','The counterattack','A red cable car comes down on the giant’s head.'],
  ['11-seeing-stars',20.794,'Seeing stars','The retreat','Yellow stars spin over the stunned Kraken as it slips away.'],
  ['12-after-the-storm',23.983,'After the storm','The canal','Light returns to the village as normal service resumes.']
]);
