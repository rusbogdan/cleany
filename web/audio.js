// Short look-ahead on the audio clock keeps the score independent of rendering.
const AudioGarden = (() => {
  // Eight eighth notes per measure. Alternate phrases use different endings.
  const songs = [
    [
      [48,52,55,72,0,76,79,0,76,74,0], [45,48,52,72,0,69,0,0,72,76,0],
      [41,45,48,77,0,76,72,69,0,72,0], [43,47,50,71,0,74,0,0,67,0,0],
      [40,43,47,67,0,71,74,76,0,79,0], [45,48,52,81,0,79,76,72,0,69,0],
      [41,45,48,69,72,77,0,76,0,72,0], [43,47,50,74,0,71,0,67,0,0,0],
      [48,52,55,76,0,79,0,84,0,83,79], [45,48,52,81,0,76,72,0,69,0,0],
      [41,45,48,69,0,72,76,77,0,81,0], [43,47,50,79,0,74,0,0,71,74,0],
      [38,41,45,77,76,74,0,69,0,72,0], [43,47,50,71,0,74,0,79,0,77,0],
      [48,52,55,76,0,72,0,74,0,67,0], [48,52,55,72,0,0,0,0,0,0,0]
    ],
    [
      [50,54,57,69,0,74,76,78,0,74,0], [45,49,52,73,0,76,81,0,76,0,0],
      [47,50,54,78,0,74,71,0,74,78,0], [43,47,50,79,0,78,0,74,0,0,0],
      [50,54,57,81,0,78,74,0,69,0,0], [40,43,47,71,0,76,79,0,76,74,0],
      [45,49,52,73,0,76,0,69,0,73,0], [50,54,57,74,0,0,0,0,0,0,0]
    ]
  ];
  let a,score,fx,noise,clock,beat=0,next=0,world=0,enabled=true,sounds=true,lean=false,last=-1,previous=-1;
  function tone(bus,midi,t,len,volume,wave='sine',rise=.018){
    const o=a.createOscillator(),v=a.createGain();
    o.type=wave;o.frequency.value=440*2**((midi-69)/12);
    v.gain.setValueAtTime(0,t);
    v.gain.linearRampToValueAtTime(volume,t+rise);
    v.gain.exponentialRampToValueAtTime(.00005,t+len);
    o.connect(v);v.connect(bus);o.start(t);o.stop(t+len+.01);
  }
  function tick(){
    if(!a||!enabled||a.state!=='running')return;
    if(next<a.currentTime)next=a.currentTime+.03;
    const songsHere=songs[world], step=world?.365:.41;
    while(next<a.currentTime+.16){
      const bar=songsHere[Math.floor(beat/8)%songsHere.length],i=beat%8;
      if(i===0)tone(score,bar[0],next,2.8,.019,'sine',.09);
      if(!(i%2)){
        tone(score,bar[[0,2,1,2][i/2]]+12,next,1.39,.009,'triangle',.04);
        if(!lean&&i===0)tone(score,bar[1]+12,next,2.6,.007,'sine',.16);
      }
      const note=bar[i+3];
      if(note){
        tone(score,note,next,1.53,.014,'sine',.03);
        if(!lean)tone(score,note+12,next,.52,.0026);
      }else if(!lean&&i===5)tone(score,bar[2]+12,next,.86,.006);
      beat++;next+=step;
    }
  }
  function start(){
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC||(!enabled&&!sounds))return;
    if(!a){
      a=new AC();score=a.createGain();fx=a.createGain();
      score.connect(a.destination);fx.connect(a.destination);
      score.gain.value=+enabled;fx.gain.value=+sounds;
      noise=a.createBuffer(1,Math.floor(a.sampleRate*.42),a.sampleRate);
      const data=noise.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    }
    if(a.state==='suspended')a.resume().catch(()=>{});
    if(enabled&&!clock){tick();clock=setInterval(tick,85)}
  }
  function pause(){
    clearInterval(clock);clock=0;
    if(a&&a.state==='running')a.suspend().catch(()=>{});
  }
  function configure(room,music,effects,low){
    if(room!==world){beat=0;world=room}
    enabled=music;sounds=effects;lean=low;
    if(!a)return;
    score.gain.setTargetAtTime(+enabled,a.currentTime,.025);
    fx.gain.setTargetAtTime(+sounds,a.currentTime,.015);
    if(!enabled){clearInterval(clock);clock=0}
  }
  function touch(tool,strength){
    if(!a||!sounds)return;
    const t=a.currentTime;
    if(t-last<[.085,.14,.075,.09][tool])return;
    last=t;
    const src=a.createBufferSource(),filter=a.createBiquadFilter(),v=a.createGain();
    const length=[.22,.31,.16,.19][tool],r=Math.random();
    src.buffer=noise;filter.type='bandpass';filter.Q.value=tool===3?3:.8;
    const f=[740,4400,1350,world?2350:880][tool]*(.74+r*.55);
    filter.frequency.setValueAtTime(f,t);
    filter.frequency.exponentialRampToValueAtTime(f*(tool===3?1.7:.44),t+length);
    v.gain.setValueAtTime(0,t);
    v.gain.linearRampToValueAtTime((.029+.033*strength),t+length*.22);
    v.gain.exponentialRampToValueAtTime(.0001,t+length);
    src.connect(filter);filter.connect(v);v.connect(fx);
    src.start(t,r*.08);src.stop(t+length);
    if(tool===1||tool===2){
      const pop=a.createOscillator(),g=a.createGain();
      pop.frequency.setValueAtTime(450+r*350,t);
      pop.frequency.exponentialRampToValueAtTime(1280,t+.06);
      g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.013,t+.01);
      g.gain.exponentialRampToValueAtTime(.0001,t+.067);
      pop.connect(g);g.connect(fx);pop.start(t);pop.stop(t+.075);
    }
    if(tool===3&&!world&&t-previous>.16){
      previous=t;tone(fx,[72,76,79,81,84][Math.floor(r*5)],t,.6,.012);
    }
  }
  function chime(win=false){
    if(!a||!sounds)return;
    (win?[0,4,7,12,16,19]:[7,12]).forEach((n,i)=>tone(fx,60+2*world+n,a.currentTime+i*.105,.89,.021));
  }
  return {start,pause,configure,touch,chime};
})();
