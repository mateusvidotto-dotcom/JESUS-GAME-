import {LEVELS} from './levels.js';
import {completeMission} from './progression.js';

const ASSETS={
  playerFront:'assets/characters/protagonist-front.svg',
  playerBack:'assets/characters/protagonist-back.svg',
  playerSide:'assets/characters/protagonist-side.svg',
  piril:'assets/characters/piril.svg',
  lamb:'assets/characters/lamb.svg',
  villagerA:'assets/characters/villager-a.svg',
  villagerB:'assets/characters/villager-b.svg',
  lantern:'assets/objects/lantern.svg',
  bread:'assets/objects/bread.svg',
  fragment:'assets/objects/fragment.svg',
  stone:'assets/objects/stone.svg',
  flower:'assets/objects/flower.svg',
  footprint:'assets/objects/footprint.svg'
};

const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

export class GameEngine{
  constructor(canvas,progress,controls,ui,audio,{onNextRegion=()=>{},onFinal=()=>{}}={}){
    this.canvas=canvas;
    this.ctx=canvas.getContext('2d');
    this.progress=progress;
    this.controls=controls;
    this.ui=ui;
    this.audio=audio;
    this.onNextRegion=onNextRegion;
    this.onFinal=onFinal;
    this.images={};
    this.assetsReady=false;
    this.levelIndex=0;
    this.level=LEVELS[0];
    this.player={x:100,y:420,dir:'down',moving:false,step:0};
    this.piril={x:140,y:380};
    this.lamb={x:755,y:380};
    this.time=0;
    this.paused=false;
    this.hintTarget=null;
    this.completionPulse=0;
    this.reduceMotion=false;
    this.lastFrame=0;
    this.raf=null;
    this.moveTarget=null;
    this.pendingInteractionId=null;
    this.pointerDown=this.handleCanvasPointerDown.bind(this);
    this.canvas.addEventListener('pointerdown',this.pointerDown);
    this.loadAssets();
    this.startLoop();
  }

  loadAssets(){
    let count=0;
    const entries=Object.entries(ASSETS);
    const markLoaded=()=>{
      count++;
      if(count===entries.length)this.assetsReady=true;
    };
    for(const [key,src] of entries){
      const img=new Image();
      img.onload=markLoaded;
      img.onerror=markLoaded;
      img.src=src;
      this.images[key]=img;
    }
    LEVELS.forEach((level,index)=>{
      const img=new Image();
      img.onload=()=>{};
      img.onerror=()=>{};
      img.src=level.background;
      this.images['bg'+index]=img;
    });
  }

  startLoop(){
    const frame=(stamp)=>{
      const dt=this.lastFrame?Math.min((stamp-this.lastFrame)/1000,.04):0;
      this.lastFrame=stamp;
      this.update(dt);
      this.draw();
      this.raf=requestAnimationFrame(frame);
    };
    this.raf=requestAnimationFrame(frame);
  }

  setPaused(value){
    this.paused=Boolean(value);
    if(this.paused){
      this.controls.clear();
      this.moveTarget=null;
      this.pendingInteractionId=null;
    }
  }

  startRegion(index){
    this.levelIndex=clamp(index,0,LEVELS.length-1);
    this.level=LEVELS[this.levelIndex];
    this.player={x:this.level.spawn.x,y:this.level.spawn.y,dir:'down',moving:false,step:0};
    this.lamb={x:755,y:380};
    this.moveTarget=null;
    this.pendingInteractionId=null;
    this.controls.clear();
    this.paused=false;
    this.updateHud();
    this.ui.showGame();
    this.refreshHint();
  }

  updateHud(){this.ui.updateHud(this.level,this.progress);}

  refreshHint(near=null){
    if(near){
      this.ui.showHint(this.promptFor(near));
      this.hintTarget=near;
      return;
    }
    this.hintTarget=null;
    if(this.progress.missions[this.levelIndex]){
      this.ui.showHint('A trilha luminosa está aberta. Aproxime-se dela ou clique nela para avançar.');
    }else if(this.levelIndex===1&&this.progress.lambFound){
      this.ui.showHint('Leve o cordeirinho até a cabana no centro do campo.');
    }else{
      this.ui.showHint(this.level.hint);
    }
  }

  update(dt){
    if(this.paused)return;
    this.time+=dt;

    let v=this.controls.vector();
    const keyboardMoving=Boolean(v.x||v.y);
    if(keyboardMoving){
      this.moveTarget=null;
      this.pendingInteractionId=null;
    }else if(this.moveTarget){
      const dx=this.moveTarget.x-this.player.x;
      const dy=this.moveTarget.y-this.player.y;
      const remaining=Math.hypot(dx,dy);
      if(remaining<8){
        this.player.x=this.moveTarget.x;
        this.player.y=this.moveTarget.y;
        this.moveTarget=null;
        this.player.moving=false;
        this.player.step=0;
        this.tryPendingInteraction();
        v={x:0,y:0};
      }else{
        v={x:dx/remaining,y:dy/remaining};
        if(this.pendingInteractionId&&remaining<58){
          this.moveTarget=null;
          this.player.moving=false;
          this.player.step=0;
          this.tryPendingInteraction();
          v={x:0,y:0};
        }
      }
    }

    const length=Math.hypot(v.x,v.y)||1;
    const dx=v.x/length;
    const dy=v.y/length;
    const speed=188;
    if(v.x||v.y){
      this.player.moving=true;
      this.player.step+=dt*11;
      if(Math.abs(v.x)>Math.abs(v.y))this.player.dir='side';
      else this.player.dir=v.y<0?'up':'down';
      const nx=this.player.x+dx*speed*dt;
      const ny=this.player.y+dy*speed*dt;
      if(!this.collides(nx,this.player.y))this.player.x=nx;
      if(!this.collides(this.player.x,ny))this.player.y=ny;
    }else if(!this.moveTarget){
      this.player.moving=false;
      this.player.step=0;
    }

    this.player.x=clamp(this.player.x,32,928);
    this.player.y=clamp(this.player.y,88,568);

    const bob=this.reduceMotion?0:Math.sin(this.time*2.6)*5;
    const targetX=this.player.x+34;
    const targetY=this.player.y-36+bob;
    this.piril.x+=(targetX-this.piril.x)*Math.min(1,dt*3.8);
    this.piril.y+=(targetY-this.piril.y)*Math.min(1,dt*3.8);

    if(this.progress.lambFound&&this.levelIndex===1){
      const tx=this.player.x-40;
      const ty=this.player.y+20;
      this.lamb.x+=(tx-this.lamb.x)*Math.min(1,dt*2.7);
      this.lamb.y+=(ty-this.lamb.y)*Math.min(1,dt*2.7);
    }

    if(this.completionPulse>0)this.completionPulse=Math.max(0,this.completionPulse-dt);

    const near=this.nearestObject();
    this.refreshHint(near);

    // O cordeirinho precisa acompanhar o jogador até a cabana central.
    if(this.levelIndex===1&&this.progress.lambFound&&!this.progress.missions[1]){
      const shelter=this.level.objects.find(object=>object.type==='shepherd');
      if(shelter&&distance(this.player,shelter)<58&&distance(this.lamb,shelter)<105){
        this.completeCurrentMission('O cordeirinho chegou em segurança ao abrigo!');
        return;
      }
    }

    // O portal agora funciona tanto ao caminhar até ele quanto ao clicar nele.
    if(this.progress.missions[this.levelIndex]){
      const portal=this.getExitObject();
      if(portal&&distance(this.player,portal)<58)this.followExit();
    }
  }

  collides(x,y){
    const radius=14;
    for(const obstacle of this.level.obstacles||[]){
      if(x+radius>obstacle.x&&x-radius<obstacle.x+obstacle.w&&y+radius>obstacle.y&&y-radius<obstacle.y+obstacle.h)return true;
    }
    if(this.levelIndex===3&&x>420&&x<560){
      if(!this.progress.bridgeSolved)return true;
      if(y<275||y>350)return true;
    }
    return false;
  }

  isObjectActive(object){
    if(object.type==='exit'||object.type==='finalGate')return Boolean(this.progress.missions[this.levelIndex]);
    if(object.type==='lamb')return this.levelIndex===1&&this.progress.tracks.every(Boolean)&&!this.progress.lambFound;
    if(object.type==='track')return !this.progress.tracks[['track-a','track-b','track-c'].indexOf(object.id)];
    if(object.type==='lantern')return !this.progress.lanterns[['lamp-a','lamp-b','lamp-c'].indexOf(object.id)];
    if(object.type==='bread')return !this.progress.collectedBread.includes(object.id)&&this.progress.inventory.bread<5;
    if(object.type==='family')return !this.progress.delivered[['family-a','family-b','family-c'].indexOf(object.id)];
    if(object.type==='shepherd')return this.levelIndex===1&&this.progress.lambFound&&!this.progress.missions[1];
    if(object.type==='keeper')return !this.progress.bridgeSolved;
    if(object.type==='friendA')return this.progress.gardenStage===0;
    if(object.type==='friendB')return this.progress.gardenStage===1;
    return false;
  }

  activeObjects(){return this.level.objects.filter(object=>this.isObjectActive(object));}

  nearestObject(){
    return this.activeObjects()
      .filter(object=>distance(this.player,object)<74)
      .sort((a,b)=>distance(this.player,a)-distance(this.player,b))[0]||null;
  }

  getExitObject(){
    return this.level.objects.find(object=>object.type==='exit'||object.type==='finalGate')||null;
  }

  promptFor(object){
    const labels={
      lantern:'E / ESPAÇO • Acender lanterna',
      track:'E / ESPAÇO • Observar pegadas',
      lamb:'E / ESPAÇO • Ajudar o cordeirinho',
      shepherd:'E / ESPAÇO • Levar ao abrigo',
      bread:'E / ESPAÇO • Recolher pão',
      family:'E / ESPAÇO • Entregar pão',
      keeper:'E / ESPAÇO • Ver o padrão',
      friendA:'E / ESPAÇO • Conversar',
      friendB:'E / ESPAÇO • Conversar',
      exit:'ENTRAR • Seguir caminho',
      finalGate:'ENTRAR • Descobrir o segredo'
    };
    return labels[object.type]||'E / ESPAÇO • Interagir';
  }

  handleCanvasPointerDown(event){
    if(this.paused||!this.ui.modalLayer.classList.contains('is-hidden'))return;
    if(event.button!==undefined&&event.button!==0)return;
    const rect=this.canvas.getBoundingClientRect();
    if(!rect.width||!rect.height)return;
    // O canvas usa object-fit: contain. Descontamos as faixas laterais/superiores
    // para que os cliques coincidam com o mundo tanto no desktop quanto no celular.
    const scale=Math.min(rect.width/this.canvas.width,rect.height/this.canvas.height);
    const renderedWidth=this.canvas.width*scale;
    const renderedHeight=this.canvas.height*scale;
    const offsetX=(rect.width-renderedWidth)/2;
    const offsetY=(rect.height-renderedHeight)/2;
    const localX=event.clientX-rect.left-offsetX;
    const localY=event.clientY-rect.top-offsetY;
    if(localX<0||localY<0||localX>renderedWidth||localY>renderedHeight)return;
    const point={x:localX/scale,y:localY/scale};

    const exit=this.getExitObject();
    if(exit&&this.progress.missions[this.levelIndex]&&distance(point,exit)<155){
      this.followExit();
      return;
    }

    const clickedObject=this.activeObjects()
      .filter(object=>distance(point,object)<72)
      .sort((a,b)=>distance(point,a)-distance(point,b))[0];

    if(clickedObject){
      if(distance(this.player,clickedObject)<74)this.interactObject(clickedObject);
      else{
        this.moveTarget={x:clickedObject.x,y:clickedObject.y};
        this.pendingInteractionId=clickedObject.id;
      }
      return;
    }

    this.moveTarget=point;
    this.pendingInteractionId=null;
  }

  tryPendingInteraction(){
    if(!this.pendingInteractionId)return;
    const id=this.pendingInteractionId;
    this.pendingInteractionId=null;
    const object=this.level.objects.find(item=>item.id===id);
    if(object&&this.isObjectActive(object))this.interactObject(object);
  }

  interact(){
    const object=this.nearestObject();
    if(!object){this.audio.sfx('tap');return;}
    this.interactObject(object);
  }

  interactObject(object){
    if(!object||!this.isObjectActive(object))return;
    switch(object.type){
      case 'lantern':this.activateLantern(object);break;
      case 'track':this.activateTrack(object);break;
      case 'lamb':this.findLamb();break;
      case 'shepherd':
        if(distance(this.lamb,object)<105)this.completeCurrentMission('O cordeirinho está seguro no abrigo!');
        else this.ui.toast('Espere um pouquinho: o cordeirinho está vindo atrás de você!');
        break;
      case 'bread':this.collectBread(object);break;
      case 'family':this.feedFamily(object);break;
      case 'keeper':this.openBridgePuzzle();break;
      case 'friendA':this.talkToFriendA();break;
      case 'friendB':this.talkToFriendB();break;
      case 'exit':case 'finalGate':this.followExit();break;
    }
  }

  activateLantern(object){
    const index=['lamp-a','lamp-b','lamp-c'].indexOf(object.id);
    if(index<0||this.progress.lanterns[index])return;
    this.progress.lanterns[index]=true;
    this.audio.sfx('collect');
    this.ui.toast('Lanterna acesa! '+this.progress.lanterns.filter(Boolean).length+'/3');
    if(this.progress.lanterns.every(Boolean))this.completeCurrentMission('As três lanternas estão brilhando!');
  }

  activateTrack(object){
    const index=['track-a','track-b','track-c'].indexOf(object.id);
    if(index<0||this.progress.tracks[index])return;
    this.progress.tracks[index]=true;
    this.audio.sfx('collect');
    this.ui.toast('Pista encontrada! '+this.progress.tracks.filter(Boolean).length+'/3');
    if(this.progress.tracks.every(Boolean))this.ui.toast('As pistas levam até as flores douradas!');
  }

  findLamb(){
    this.progress.lambFound=true;
    const lambObject=this.level.objects.find(object=>object.type==='lamb');
    if(lambObject){this.lamb={x:lambObject.x,y:lambObject.y};}
    this.audio.sfx('success');
    this.ui.showModal('Você encontrou o cordeirinho!','Ele estava escondido entre as flores. A cabana segura fica no centro do campo. Caminhe até ela e o cordeirinho seguirá você.',[
      {label:'Vamos juntos!',primary:true,onClick:()=>this.ui.closeModal()}
    ]);
  }

  collectBread(object){
    this.progress.collectedBread.push(object.id);
    this.progress.inventory.bread++;
    this.audio.sfx('collect');
    this.ui.toast('Pão na cesta: '+this.progress.inventory.bread+' / 3 necessários');
  }

  feedFamily(object){
    if(this.progress.inventory.bread<=0){
      this.ui.toast('Encontre um pão antes de ajudar esta família.');
      this.audio.sfx('error');
      return;
    }
    const index=['family-a','family-b','family-c'].indexOf(object.id);
    if(index<0||this.progress.delivered[index])return;
    this.progress.delivered[index]=true;
    this.progress.inventory.bread--;
    this.audio.sfx('complete');
    this.ui.toast('Uma família recebeu pão! '+this.progress.delivered.filter(Boolean).length+'/3');
    if(this.progress.delivered.every(Boolean)){
      this.ui.showModal('Que alegria compartilhar!','As três famílias receberam alimento. Você ajudou a vila inteira!',[
        {label:'Continuar',primary:true,onClick:()=>{
          this.ui.closeModal();
          this.completeCurrentMission('Todos compartilharam o alimento!');
        }}
      ]);
    }
  }

  openBridgePuzzle(){
    this.ui.showChoices('O padrão das pedras','A guardiã encontrou esta sequência: folha, gota, folha... Qual figura completa o padrão?',[ 
      {label:'Uma flor',value:'flower'},
      {label:'Uma gota',value:'drop'},
      {label:'Um sol',value:'sun'}
    ],value=>{
      if(value==='drop'){
        this.progress.bridgeSolved=true;
        this.audio.sfx('success');
        this.ui.showModal('Você descobriu o padrão!','Folha, gota, folha, gota. A sequência se repete! As pedras formaram uma ponte segura.',[
          {label:'Continuar',primary:true,onClick:()=>{
            this.ui.closeModal();
            this.completeCurrentMission('A ponte de pedras está pronta!');
          }}
        ]);
      }else{
        this.audio.sfx('error');
        this.ui.showModal('Quase lá!','Observe as duas primeiras figuras: folha, gota. Depois, o padrão começa outra vez. Tente de novo!',[
          {label:'Tentar novamente',primary:true,onClick:()=>this.openBridgePuzzle()}
        ]);
      }
    });
  }

  talkToFriendA(){
    this.ui.showChoices('O que aconteceu?','Um amigo está chateado porque os dois queriam usar o mesmo regador. Ele fala muito rápido e parece triste. O que você faz?',[ 
      {label:'Ouvir os dois com atenção',value:'listen'},
      {label:'Escolher um lado sem escutar',value:'judge'},
      {label:'Ir embora',value:'leave'}
    ],value=>{
      if(value==='listen'){
        this.progress.gardenStage=1;
        this.audio.sfx('complete');
        this.ui.toast('Você ouviu com atenção. Converse com a outra amiga.');
      }else{
        this.audio.sfx('error');
        this.ui.showModal('Vamos tentar de novo?','Antes de decidir, é importante ouvir cada pessoa com respeito. Assim podemos entender o que aconteceu.',[
          {label:'Vou ouvir',primary:true,onClick:()=>this.talkToFriendA()}
        ]);
      }
    });
  }

  talkToFriendB(){
    this.ui.showChoices('Como fazer as pazes?','A outra amiga também queria cuidar das flores. Os dois gostam do jardim. Qual ideia pode ajudar?',[ 
      {label:'Pedir desculpas e dividir o regador',value:'share'},
      {label:'Continuar discutindo',value:'argue'},
      {label:'Esconder o regador',value:'hide'}
    ],value=>{
      if(value==='share'){
        this.progress.gardenStage=2;
        this.audio.sfx('success');
        this.ui.showModal('O jardim voltou a florescer!','Os amigos conversaram, dividiram o regador e cuidaram juntos das flores. O carinho fez o jardim florescer.',[
          {label:'Que bom!',primary:true,onClick:()=>{
            this.ui.closeModal();
            this.completeCurrentMission('A amizade floresceu novamente!');
          }}
        ]);
      }else{
        this.audio.sfx('error');
        this.ui.showModal('Ainda podemos encontrar uma solução.','Que tal conversar com carinho, reconhecer os erros e dividir o que os dois precisam?',[
          {label:'Tentar de novo',primary:true,onClick:()=>this.talkToFriendB()}
        ]);
      }
    });
  }

  completeCurrentMission(message){
    const wasNew=completeMission(this.progress,this.levelIndex);
    if(!wasNew)return;
    this.moveTarget=null;
    this.pendingInteractionId=null;
    this.completionPulse=1.8;
    this.audio.sfx('complete');
    this.updateHud();
    this.ui.toast(message+' ✦ Fragmento '+this.progress.fragments+'/5');
    this.ui.showModal('Missão concluída!',message+' Você encontrou um fragmento luminoso. A próxima trilha está aberta.',[
      {label:this.levelIndex===4?'Descobrir o segredo':'Continuar',primary:true,onClick:()=>{
        this.ui.closeModal();
        if(this.levelIndex===4)this.onFinal();
      }}
    ]);
  }

  followExit(){
    if(!this.progress.missions[this.levelIndex]){
      this.ui.toast('Complete a missão desta região primeiro.');
      return;
    }
    if(this.levelIndex<LEVELS.length-1)this.onNextRegion();
    else this.onFinal();
  }

  draw(){
    const c=this.ctx;
    const w=this.canvas.width;
    const h=this.canvas.height;
    c.clearRect(0,0,w,h);
    const background=this.images['bg'+this.levelIndex];
    if(background?.complete&&background.naturalWidth)c.drawImage(background,0,0,w,h);
    else{c.fillStyle='#7aa878';c.fillRect(0,0,w,h);}
    this.drawDecor(c);
    this.drawObjects(c);
    this.drawCharacters(c);
    this.drawCompletion(c);
    if(!this.assetsReady){
      c.fillStyle='rgba(255,255,255,.8)';
      c.font='bold 18px Nunito, sans-serif';
      c.fillText('Preparando o vale...',30,570);
    }
  }

  drawDecor(c){
    if(this.levelIndex===0){
      for(let i=0;i<12;i++){
        const x=(i*91+48)%920;
        const y=130+(i*67)%390;
        c.fillStyle='rgba(245,224,139,.28)';
        c.beginPath();c.arc(x,y,2.5+(i%3),0,Math.PI*2);c.fill();
      }
    }
    if(this.levelIndex===1){
      for(let i=0;i<13;i++){
        const x=55+i*68;
        const y=140+(i%4)*91;
        c.fillStyle=i%2?'#e8c879':'#f2a5a0';
        c.beginPath();c.ellipse(x,y,4,7,i*.3,0,Math.PI*2);c.fill();
      }
    }
    if(this.levelIndex===2){
      c.fillStyle='rgba(248,220,165,.65)';c.fillRect(0,470,960,12);
      c.fillStyle='#b58a5c';
      for(let x=20;x<950;x+=65)c.fillRect(x,465,4,24);
    }
    if(this.levelIndex===3){
      if(this.progress.bridgeSolved){
        c.fillStyle='#c8b58c';c.fillRect(414,281,150,58);
        for(let x=422;x<555;x+=27){
          const img=this.images.stone;
          if(img?.complete&&img.naturalWidth)c.drawImage(img,x,290,42,38);
        }
      }else{
        c.fillStyle='rgba(101,76,52,.86)';c.fillRect(416,286,150,47);
        c.fillStyle='#f8e3b0';c.font='900 13px Trebuchet MS, sans-serif';
        c.textAlign='center';c.fillText('PONTE FECHADA',491,315);c.textAlign='start';
      }
    }
    if(this.levelIndex===4&&this.progress.gardenStage===2){
      for(let i=0;i<18;i++){
        const x=170+(i*47)%630;
        const y=185+(i*73)%320;
        const img=this.images.flower;
        if(img?.complete&&img.naturalWidth)c.drawImage(img,x,y,25,32);
      }
    }
  }

  drawObjects(c){
    const draw=(key,x,y,w,h)=>{
      const img=this.images[key];
      if(img?.complete&&img.naturalWidth)c.drawImage(img,x-w/2,y-h/2,w,h);
    };
    if(this.levelIndex===0){
      this.level.objects.filter(object=>object.type==='lantern').forEach(object=>{
        const index=['lamp-a','lamp-b','lamp-c'].indexOf(object.id);
        const lit=this.progress.lanterns[index];
        if(lit){
          c.save();c.shadowColor='#ffe58a';c.shadowBlur=this.reduceMotion?0:28;c.fillStyle='rgba(255,231,143,.28)';
          c.beginPath();c.arc(object.x,object.y-18,37,0,Math.PI*2);c.fill();c.restore();
        }
        draw('lantern',object.x,object.y,47,66);
        if(lit){c.fillStyle='#f8e89c';c.beginPath();c.arc(object.x,object.y-12,5,0,Math.PI*2);c.fill();}
      });
    }
    if(this.levelIndex===1){
      this.level.objects.filter(object=>object.type==='track').forEach(object=>{
        const index=Number(object.id.slice(-1))-1;
        if(!this.progress.tracks[index])draw('footprint',object.x,object.y,32,42);
      });
      const lambObject=this.level.objects.find(object=>object.type==='lamb');
      if(this.progress.tracks.every(Boolean)){
        if(this.progress.lambFound)draw('lamb',this.lamb.x,this.lamb.y,74,65);
        else if(lambObject)draw('lamb',lambObject.x,lambObject.y,84,74);
      }
    }
    if(this.levelIndex===2){
      this.level.objects.filter(object=>object.type==='bread').forEach(object=>{
        if(!this.progress.collectedBread.includes(object.id))draw('bread',object.x,object.y,52,39);
      });
      this.level.objects.filter(object=>object.type==='family').forEach((object,index)=>{
        if(!this.progress.delivered[index]){
          draw(index===1?'villagerB':'villagerA',object.x,object.y,56,74);
          c.fillStyle='#fff7db';c.beginPath();c.arc(object.x,object.y-49,9,0,Math.PI*2);c.fill();
          c.fillStyle='#9e7b3e';c.font='bold 14px sans-serif';c.fillText('♥',object.x-5,object.y-44);
        }else{
          draw('villagerA',object.x,object.y,56,74);
          c.fillStyle='#ffdf79';c.font='bold 18px sans-serif';c.fillText('✓',object.x-6,object.y-48);
        }
      });
    }
    if(this.levelIndex===3){
      draw('villagerA',235,310,60,80);
      c.fillStyle='#fff4cb';c.font='bold 15px Nunito, sans-serif';c.fillText('?',230,255);
      if(this.progress.bridgeSolved){for(let i=0;i<4;i++)draw('stone',435+i*31,312,42,31);}
    }
    if(this.levelIndex===4){
      draw('villagerA',380,325,65,82);
      draw('villagerB',575,325,65,82);
      if(this.progress.gardenStage===2){draw('flower',380,240,40,52);draw('flower',575,240,40,52);}
    }
    if(this.progress.missions[this.levelIndex])this.drawPortal(c,890,310);
  }

  drawPortal(c,x,y){
    c.save();
    const pulse=this.reduceMotion?0:Math.sin(this.time*3)*4;
    c.shadowColor='#fff1a5';c.shadowBlur=22;c.fillStyle='#fff1a5';
    c.beginPath();c.ellipse(x,y-9,34+pulse,47+pulse,0,0,Math.PI*2);c.fill();
    c.shadowBlur=0;c.fillStyle='#4b9b83';
    c.beginPath();c.ellipse(x,y-8,22,36,0,Math.PI,Math.PI*2);c.fill();
    c.fillStyle='#dff5cf';c.beginPath();c.ellipse(x,y-8,17,30,0,0,Math.PI*2);c.fill();
    c.restore();
  }

  drawCharacters(c){
    const player=this.player;
    const key=player.dir==='up'?'playerBack':player.dir==='side'?'playerSide':'playerFront';
    const bob=player.moving&&!this.reduceMotion?Math.sin(player.step)*3:0;
    const image=this.images[key];
    if(image?.complete&&image.naturalWidth){
      c.save();
      if(player.dir==='side'&&this.controls.vector().x<0){
        c.translate(player.x*2,0);c.scale(-1,1);
        c.drawImage(image,player.x-31,player.y-48+bob,62,76);
      }else c.drawImage(image,player.x-31,player.y-48+bob,62,76);
      c.restore();
    }
    const piril=this.images.piril;
    if(piril?.complete&&piril.naturalWidth){
      const float=this.reduceMotion?0:Math.sin(this.time*4)*5;
      c.save();c.shadowColor='#ffed91';c.shadowBlur=this.reduceMotion?0:16;
      c.drawImage(piril,this.piril.x-25,this.piril.y-24+float,50,50);c.restore();
    }
  }

  drawCompletion(c){
    if(this.completionPulse<=0)return;
    const alpha=this.completionPulse/1.8;
    c.save();c.globalAlpha=alpha;c.strokeStyle='#fff3a6';c.lineWidth=5;
    c.beginPath();c.arc(this.player.x,this.player.y-18,(1-alpha)*62+20,0,Math.PI*2);c.stroke();
    const img=this.images.fragment;
    if(img?.complete&&img.naturalWidth)c.drawImage(img,this.player.x-22,this.player.y-88,44,44);
    c.restore();
  }

  dispose(){
    if(this.raf)cancelAnimationFrame(this.raf);
    this.canvas.removeEventListener('pointerdown',this.pointerDown);
    this.controls.clear();
  }
}
