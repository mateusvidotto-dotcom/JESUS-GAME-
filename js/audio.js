export class AudioManager{
  constructor(){this.enabled=true;this.context=null;this.master=null;this.nodes=[];this.started=false;this.noteTimer=null;this.noteIndex=0;this.mode='adventure';}
  ensure(){
    if(this.context) return;
    const Ctx=window.AudioContext||window.webkitAudioContext;
    if(!Ctx) return;
    this.context=new Ctx();this.master=this.context.createGain();this.master.gain.value=this.enabled?.12:0;this.master.connect(this.context.destination);
  }
  startMusic(mode=this.mode){
    this.mode=mode;
    if(!this.enabled) return;
    this.ensure();if(!this.context||this.started) return;
    this.context.resume?.();this.started=true;
    const adventure=[[196,246.94,293.66],[174.61,220,261.63],[146.83,196,246.94],[164.81,207.65,246.94]];
    const finale=[[261.63,329.63,392],[220,293.66,349.23],[246.94,329.63,392],[293.66,369.99,440]];
    const chords=mode==='final'?finale:adventure;
    const playChord=()=>{
      if(!this.context||!this.enabled)return;
      const now=this.context.currentTime;
      const chord=chords[this.noteIndex%chords.length];this.noteIndex++;
      chord.forEach((freq,i)=>{
        const osc=this.context.createOscillator(),gain=this.context.createGain();
        osc.type=i===0?'sine':'triangle';osc.frequency.value=freq;
        gain.gain.setValueAtTime(0.0001,now);gain.gain.exponentialRampToValueAtTime(i===0?.025:.012,now+.45);gain.gain.setTargetAtTime(.0001,now+2.2,.7);
        osc.connect(gain);gain.connect(this.master);osc.start(now);osc.stop(now+4);this.nodes.push(osc);
      });
      this.noteTimer=window.setTimeout(playChord,3000);
    };
    playChord();
  }
  playFinalMusic(){this.stopMusic();this.startMusic('final');}
  stopMusic(){if(this.noteTimer)clearTimeout(this.noteTimer);this.noteTimer=null;this.started=false;}
  setEnabled(value){this.enabled=Boolean(value);if(!this.context){if(this.enabled)this.startMusic();return;}this.master.gain.setTargetAtTime(this.enabled?.12:0,this.context.currentTime,.12);if(this.enabled&&!this.started)this.startMusic();if(!this.enabled)this.stopMusic();}
  toggle(){this.setEnabled(!this.enabled);return this.enabled;}
  sfx(kind='tap'){
    if(!this.enabled)return;this.ensure();if(!this.context)return;this.context.resume?.();
    const notes={tap:[520,.07],collect:[740,.12],complete:[660,.13],success:[880,.22],error:[210,.15],step:[340,.035]};
    const [frequency,duration]=notes[kind]||notes.tap,now=this.context.currentTime;
    const osc=this.context.createOscillator(),gain=this.context.createGain();osc.type='sine';osc.frequency.setValueAtTime(frequency,now);if(kind==='success')osc.frequency.exponentialRampToValueAtTime(1180,now+duration);
    gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.13,now+.012);gain.gain.exponentialRampToValueAtTime(.0001,now+duration);
    osc.connect(gain);gain.connect(this.master);osc.start(now);osc.stop(now+duration+.02);
  }
}
