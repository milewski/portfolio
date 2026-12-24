// Only the files named here are eligible for the local proof gallery.
// Originals remain at their working paths. The album also works offline.
const pad=i=>String(i).padStart(3,'0');
export const group=(id,title,items)=>({id,title,images:items.map(([source,label],i)=>{
  const ext=source.split('.').pop();
  const stem=source.split('/').pop().split('.')[0].toLowerCase().replace(/[^a-z0-9-]+/g,'-');
  return {source,label,path:id+'/'+pad(i+1)+'-'+stem+'.'+ext};
})});
const sequence=(stem,n,label)=>Array.from({length:n},(_,i)=>['studies/'+stem+i+'.png',label+' '+(i+1)]);
const draft=(name,title)=>['studies/'+name+'.png',title];
const greeting='studies/rider-proofs/greeting/';
const takes=(path,n,frames)=>frames.map(frame=>[greeting+path+'proof-'+frame+'.png','Wave '+n+' · frame '+frame]);

export const studyBook=[
  group('finals','Finished art',[
    ['github-ollama.png','Octocat & Ollama'],
    ['github-ollama.webp','README loop · 416 px'],
    ['github-ollama-loop.webp','Large loop · 768 px'],
    ['portraits/11-github-and-ollama.png','Red bridge'],
    ['portraits/60-a-wink.png','A wink'],
    ['portraits/59-qwen.png','Qwen pendant'],
    ['portraits/34-hugging-face.png','Hugging Face blanket'],
    ['github-ollama-bridge.png','Banner · 2164 px'],
    ['github-ollama-bridge@2x.png','Banner · 4328 px']
  ]),
  group('model','Modelling',[
    ...sequence('mona1-',4,'First pass · pose'),...sequence('mona2-',3,'Second pass · pose'),
    draft('monaAngles02','Octocat from several angles'),draft('saddle02Angles','Saddle study'),
    draft('rider02','Early rider'),draft('rider02live','Rider in the village'),
    draft('riderBCDcameras','Camera studies'),draft('saddle03live','Saddle in the village'),
    draft('saddle41Angles','Later saddle study'),draft('ride04','Mounted pair'),
    draft('rider-proofs/R5/github-ollama','Portrait · fifth pass'),
    draft('rider-proofs/R6/github-ollama','Portrait · sixth pass')
  ]),
  group('gait','Light & stride',[
    ...sequence('colourB',4,'Colour study'),...sequence('s5test-',4,'Studio study'),
    ...sequence('silver-',4,'Rim lighting'),...sequence('strideA-',6,'Stride A · pose'),
    ...sequence('strideB-',6,'Stride B · pose')
  ]),
  group('bridge','Red bridge',[
    draft('bridge3portrait','Bridge portrait'),draft('bridge4','Bridge study'),
    draft('rider-proofs/R6/bridge-early/11-github-and-ollama','Early bridge print'),
    ...sequence('saddle-bridge-',8,'First framing'),...sequence('saddle-stride-',6,'Hoof placement'),
    ...sequence('saddle-polish-',4,'Last framing')
  ]),
  group('wide','Banner studies',[
    ...sequence('saddle-wide-',4,'Wide crop'),...sequence('riders-two-',6,'Two riders'),
    ...sequence('riders-cross-',6,'Passing on the bridge'),...sequence('riders-morning-',6,'Morning mist'),
    ...sequence('riders-evening-',6,'Evening glow'),...sequence('riders-amber-',6,'Amber light'),
    ...sequence('riders-west-',6,'West approach'),...sequence('riders-refine-',3,'Final framing'),
    draft('riders-moment-3425','Crossing paths · early print'),
    draft('riders-moment-3425@2x','Crossing paths · early print at double size')
  ]),
  group('wave','Wave studies',[
    ...takes('proof2/','A',[0,40,48,94,115,121,137,147,156,157,164,179,229,247,287]),
    ...takes('proof3/','B',[0,40,48,94,115,121,134,137,141,147,156,157,163,164,171,179,229,247,287]),
    ...takes('','C',[0,40,48,94,115,121,134,137,140,141,147,156,157,163,164,167,171,179,229,232,247,254,287]),
    [greeting+'compact.webp','Animation test · Lanczos'],
    [greeting+'area.webp','Animation test · area sampling'],
    [greeting+'tiny.webp','Animation test · bicubic']
  ]),
  group('frames','Loop frames',Array.from({length:144},(_,i)=>[
    greeting+'skip-'+pad(i)+'.png','Frame '+pad(i+1)+' · '+(i/30).toFixed(2)+' s'
  ]))
];
