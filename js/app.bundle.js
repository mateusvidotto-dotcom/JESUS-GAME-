/* Bundle automático para permitir abrir index.html diretamente em file://. */

/* ===== js/levels.js ===== */
const LEVELS = [
  { id:'forest', name:'A Floresta das Luzes', objective:'Acenda as 3 lanternas espalhadas pela floresta.', hint:'Chegue perto de uma lanterna e pressione E ou INTERAGIR.', background:'assets/backgrounds/forest.svg', spawn:{x:105,y:420},
    objects:[
      {id:'lamp-a',type:'lantern',x:265,y:190,label:'Lanterna da clareira'},
      {id:'lamp-b',type:'lantern',x:515,y:420,label:'Lanterna do caminho'},
      {id:'lamp-c',type:'lantern',x:760,y:205,label:'Lanterna da árvore antiga'},
      {id:'exit',type:'exit',x:890,y:315,label:'Trilha seguinte'}
    ], obstacles:[{x:80,y:105,w:75,h:90},{x:820,y:110,w:75,h:90},{x:455,y:100,w:60,h:65}] },
  { id:'field', name:'O Campo do Pequeno Cordeiro', objective:'Siga as 3 pistas, encontre o cordeirinho e leve-o ao abrigo central.', hint:'Observe as 3 pegadas, encontre o cordeirinho e caminhe até a cabana no centro do campo.', background:'assets/backgrounds/field.svg', spawn:{x:105,y:430},
    objects:[
      {id:'track-a',type:'track',x:250,y:190,label:'Pegadas na grama'},
      {id:'track-b',type:'track',x:450,y:390,label:'Pegadas perto das flores'},
      {id:'track-c',type:'track',x:640,y:185,label:'Pegadas na colina'},
      {id:'lamb',type:'lamb',x:755,y:380,label:'Cordeirinho'},
      {id:'shelter',type:'shepherd',x:465,y:325,label:'Abrigo central'},
      {id:'exit',type:'exit',x:890,y:310,label:'Trilha seguinte'}
    ], obstacles:[{x:80,y:105,w:80,h:80},{x:800,y:105,w:65,h:65}] },
  { id:'village', name:'A Vila do Pão', objective:'Recolha 3 pães e entregue um para cada família.', hint:'Pegue os pães e converse com as três famílias para compartilhar.', background:'assets/backgrounds/village.svg', spawn:{x:100,y:420},
    objects:[
      {id:'bread-a',type:'bread',x:245,y:225,label:'Pão fresquinho'},
      {id:'bread-b',type:'bread',x:360,y:450,label:'Cesta de pães'},
      {id:'bread-c',type:'bread',x:520,y:195,label:'Pão na mesa'},
      {id:'bread-d',type:'bread',x:650,y:445,label:'Pão da padaria'},
      {id:'bread-e',type:'bread',x:790,y:230,label:'Pão da cesta'},
      {id:'family-a',type:'family',x:405,y:325,label:'Família da casa verde'},
      {id:'family-b',type:'family',x:690,y:340,label:'Família da casa rosa'},
      {id:'family-c',type:'family',x:185,y:320,label:'Família da pracinha'},
      {id:'exit',type:'exit',x:890,y:315,label:'Trilha seguinte'}
    ], obstacles:[{x:165,y:205,w:125,h:135},{x:670,y:185,w:155,h:160}] },
  { id:'river', name:'O Caminho Escondido', objective:'Descubra o padrão e atravesse a ponte de pedras.', hint:'Converse com a guardiã das pedras e complete a sequência.', background:'assets/backgrounds/river.svg', spawn:{x:95,y:315},
    objects:[
      {id:'keeper',type:'keeper',x:235,y:310,label:'Guardião das pedras'},
      {id:'exit',type:'exit',x:890,y:310,label:'Passagem do outro lado'}
    ], obstacles:[{x:465,y:210,w:42,h:55},{x:465,y:405,w:42,h:55}] },
  { id:'garden', name:'O Jardim do Amor', objective:'Ajude dois amigos a conversar e fazer as pazes.', hint:'Ouça os dois lados e ajude-os a encontrar uma solução.', background:'assets/backgrounds/garden.svg', spawn:{x:100,y:410},
    objects:[
      {id:'friend-a',type:'friendA',x:380,y:325,label:'Amigo preocupado'},
      {id:'friend-b',type:'friendB',x:575,y:325,label:'Amiga chateada'},
      {id:'final-gate',type:'finalGate',x:875,y:310,label:'Coração do jardim'}
    ], obstacles:[{x:80,y:115,w:70,h:70},{x:810,y:110,w:70,h:70}] }
];

const REGION_SUMMARIES = [
  {title:'A luz que orienta',text:'Uma luz pode ajudar alguém a encontrar o caminho quando tudo parece escuro.'},
  {title:'Cuidado que não abandona',text:'Um bom pastor conhece suas ovelhas, cuida delas e não desiste de procurá-las.'},
  {title:'Pão para repartir',text:'O alimento sustenta a vida. Compartilhar com quem precisa é uma forma de cuidar.'},
  {title:'Um caminho seguro',text:'Uma boa direção nos ajuda a seguir em frente com confiança.'},
  {title:'Amor que aproxima',text:'Ouvir, perdoar e fazer o bem pode transformar uma amizade.'}
];

/* ===== js/progression.js ===== */
function createProgress(){
  return {region:0,fragments:0,score:0,inventory:{bread:0},missions:[false,false,false,false,false],lanterns:[false,false,false],tracks:[false,false,false],lambFound:false,bridgeSolved:false,gardenStage:0,delivered:[false,false,false],collectedBread:[],hintSeen:false};
}
function resetProgress(){return createProgress();}
function completeMission(progress,index){
  if(progress.missions[index]) return false;
  progress.missions[index]=true;
  progress.fragments=Math.min(5,progress.fragments+1);
  progress.score+=100;
  return true;
}
function isMissionComplete(progress,index){return Boolean(progress.missions[index]);}

/* ===== js/audio.js ===== */
class AudioManager{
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

/* ===== js/dialogues.js ===== */
const DIALOGUES={
  welcome:{title:'Que bom que você chegou!',text:'O Vale da Luz precisa de uma ajudinha. Vamos explorar cada cantinho e descobrir como trazer o brilho de volta?',button:'Vamos nessa!'},
  lantern:{title:'Uma lanterna acesa!',text:'Muito bem! Uma pequena luz já faz diferença. Ainda há outras lanternas esperando por você.',button:'Continuar'},
  lamb:{title:'Você encontrou o cordeirinho!',text:'Ele estava escondido entre as flores. Agora caminhe até o abrigo para que ele fique seguro.',button:'Vamos juntos!'},
  bread:{title:'Pão recolhido!',text:'Você encontrou um pão. Leve-o a uma família que precisa de ajuda.',button:'Certo!'},
  shared:{title:'Que alegria compartilhar!',text:'As famílias receberam alimento. Quando repartimos, o cuidado chega mais longe.',button:'Continuar'},
  bridge:{title:'A ponte está pronta!',text:'Você percebeu o padrão e organizou a passagem. Agora pode atravessar com segurança.',button:'Atravesse!'},
  garden:{title:'O jardim voltou a florescer!',text:'Quando ouvimos com atenção, pedimos desculpas e escolhemos o bem, amizades podem florescer outra vez.',button:'Ver o jardim!'}
};

/* ===== js/controls.js ===== */
class Controls{
  constructor(canvas,{onInteract=()=>{},onPause=()=>{}}={}){
    this.canvas=canvas;this.keys=new Set();this.touch=new Set();this.onInteract=onInteract;this.onPause=onPause;this.lastInteract=0;
    this.keyDown=this.keyDown.bind(this);this.keyUp=this.keyUp.bind(this);
    window.addEventListener('keydown',this.keyDown);window.addEventListener('keyup',this.keyUp);window.addEventListener('blur',()=>{this.keys.clear();this.touch.clear();});
    document.querySelectorAll('[data-dir]').forEach(button=>{
      const dir=button.dataset.dir;
      const down=e=>{e.preventDefault();button.setPointerCapture?.(e.pointerId);this.touch.add(dir);};
      const up=e=>{e.preventDefault();this.touch.delete(dir);};
      button.addEventListener('pointerdown',down);button.addEventListener('pointerup',up);button.addEventListener('pointercancel',up);button.addEventListener('lostpointercapture',up);
    });
    document.getElementById('touch-interact').addEventListener('click',()=>this.interact());
  }
  keyDown(e){
    const k=e.key.toLowerCase();
    if(['arrowup','arrowdown','arrowleft','arrowright',' ','w','a','s','d','enter'].includes(k))e.preventDefault();
    const modal=document.getElementById('modal-layer');
    if(modal&&!modal.classList.contains('is-hidden')){this.clear();return;}
    if(!this.keys.has(k)){if(k==='e'||k===' '||k==='enter')this.interact();if(k==='escape')this.onPause();}
    this.keys.add(k);
  }
  keyUp(e){this.keys.delete(e.key.toLowerCase());}
  interact(){const now=performance.now();if(now-this.lastInteract<220)return;this.lastInteract=now;this.onInteract();}
  vector(){
    const left=this.keys.has('arrowleft')||this.keys.has('a')||this.touch.has('left');
    const right=this.keys.has('arrowright')||this.keys.has('d')||this.touch.has('right');
    const up=this.keys.has('arrowup')||this.keys.has('w')||this.touch.has('up');
    const down=this.keys.has('arrowdown')||this.keys.has('s')||this.touch.has('down');
    return {x:Number(right)-Number(left),y:Number(down)-Number(up)};
  }
  clear(){this.keys.clear();this.touch.clear();}
}

/* ===== js/ui.js ===== */
class UI{
  constructor(){
    this.menu=document.getElementById('menu-screen');this.page=document.getElementById('page-screen');this.screenLayer=document.getElementById('screen-layer');this.modalLayer=document.getElementById('modal-layer');this.modalCard=document.getElementById('modal-card');this.hud=document.getElementById('game-hud');this.touch=document.getElementById('touch-controls');this.hint=document.getElementById('hint-pill');this.toastEl=document.getElementById('toast');this.toastTimer=null;
    this.onHome=()=>{};this.onPause=()=>{};this.onResume=()=>{};this.onModalOpen=()=>{};this.onModalClose=()=>{};this.onSettings=()=>{};this.onRestart=()=>{};this.onSound=()=>{};this.onReduceMotion=()=>{};
    document.getElementById('home-button').addEventListener('click',()=>this.askHome());document.getElementById('pause-button').addEventListener('click',()=>this.onPause());
    document.getElementById('explanation-button').addEventListener('click',()=>this.showExplanation());document.getElementById('credits-button').addEventListener('click',()=>this.showCredits());document.getElementById('settings-button').addEventListener('click',()=>this.onSettings());
  }
  showMenu(){this.closeModal();this.menu.classList.remove('is-hidden');this.page.classList.add('is-hidden');this.hud.classList.add('is-hidden');this.touch.classList.add('is-hidden');this.hint.classList.add('is-hidden');this.screenLayer.classList.remove('is-hidden');}
  showGame(){this.closeModal();this.menu.classList.add('is-hidden');this.page.classList.add('is-hidden');this.hud.classList.remove('is-hidden');this.touch.classList.remove('is-hidden');this.screenLayer.classList.add('is-hidden');}
  showPage(title,html){this.closeModal();this.menu.classList.add('is-hidden');this.hud.classList.add('is-hidden');this.touch.classList.add('is-hidden');this.screenLayer.classList.remove('is-hidden');this.page.classList.remove('is-hidden');this.page.innerHTML=`<button class="settings-button page-house" aria-label="Voltar ao início" title="Início">⌂</button><h2>${title}</h2>${html}<button class="page-back" id="page-home">⌂ Voltar ao início</button>`;this.page.querySelector('.page-house').addEventListener('click',()=>this.askHome());this.page.querySelector('#page-home').addEventListener('click',()=>this.askHome());}
  showExplanation(){this.showPage('Como explorar o vale',`<p>O Vale da Luz é um lugar para explorar com calma. Ajude os moradores, observe as pistas e descubra o que cada região esconde.</p><div class="help-grid"><div class="help-item"><b>⌨ No computador</b><span><span class="keycap">W A S D</span> ou <span class="keycap">↑ ↓ ← →</span> para andar.</span></div><div class="help-item"><b>✋ Para interagir</b><span>Pressione <span class="keycap">E</span>, <span class="keycap">ENTER</span> ou <span class="keycap">ESPAÇO</span> perto de um personagem ou objeto. Você também pode clicar diretamente nele.</span></div><div class="help-item"><b>🖱 Para andar com o mouse</b><span>Clique em um ponto do cenário para caminhar até lá. Clique em objetos para se aproximar e interagir.</span></div><div class="help-item"><b>📱 No celular</b><span>Use as setas na tela, toque no cenário para caminhar e use o botão INTERAGIR.</span></div><div class="help-item"><b>🌟 Sua missão</b><span>Complete os desafios, encontre os cinco fragmentos e descubra o segredo no final.</span></div></div><p><strong>Dica:</strong> não existe cronômetro. Você pode tentar quantas vezes precisar. Piril sempre pode dar uma pista. Depois de concluir uma região, caminhe até o portal luminoso ou clique nele para seguir.</p>`);}
  showCredits(){this.showPage('Créditos',`<p style="font-size:18px;color:#315e51;font-weight:900">Desenvolvido por Matheus Henrique Vidotto.</p><p>Programador iniciante, com apoio de inteligências artificiais.</p><p>Um projeto independente de aventura educativa, criado com HTML, CSS, JavaScript, Canvas 2D e ilustrações vetoriais originais.</p>`);}
  updateHud(level,progress){document.getElementById('region-name').textContent=level.name;document.getElementById('objective-text').textContent=level.objective;document.getElementById('fragment-count').textContent=`${progress.fragments}/5`;}
  showHint(text){if(!text){this.hint.classList.add('is-hidden');return;}this.hint.textContent=text;this.hint.classList.remove('is-hidden');}
  toast(text){clearTimeout(this.toastTimer);this.toastEl.textContent=text;this.toastEl.classList.remove('is-hidden');this.toastTimer=setTimeout(()=>this.toastEl.classList.add('is-hidden'),2300);}
  showModal(title,text,actions){this.onModalOpen();this.modalCard.innerHTML=`<h2 id="modal-title">${title}</h2><p>${text}</p><div class="modal-actions">${actions.map((a,i)=>`<button class="${a.primary?'modal-primary':'modal-secondary'}" data-action="${i}">${a.label}</button>`).join('')}</div>`;this.modalLayer.classList.remove('is-hidden');this.modalCard.querySelectorAll('[data-action]').forEach(btn=>btn.addEventListener('click',()=>{const action=actions[Number(btn.dataset.action)];action.onClick?.();}));}
  showChoices(title,text,choices,afterChoice){this.onModalOpen();this.modalCard.innerHTML=`<h2 id="modal-title">${title}</h2><p>${text}</p><div class="choice-list">${choices.map((c,i)=>`<button class="choice-button" data-choice="${i}">${c.label}</button>`).join('')}</div>`;this.modalLayer.classList.remove('is-hidden');this.modalCard.querySelectorAll('[data-choice]').forEach(btn=>btn.addEventListener('click',()=>{const choice=choices[Number(btn.dataset.choice)];this.closeModal();afterChoice(choice.value);}));}
  closeModal(){const wasOpen=!this.modalLayer.classList.contains('is-hidden');this.modalLayer.classList.add('is-hidden');this.modalCard.innerHTML='';if(wasOpen)this.onModalClose();}
  askHome(){this.showModal('Voltar ao início?','Tem certeza de que deseja voltar ao início? Seu progresso será reiniciado.',[{label:'Continuar jogando',onClick:()=>{const inGame=!this.hud.classList.contains('is-hidden');this.closeModal();if(inGame)this.onResume();}},{label:'Sim, voltar ao início',primary:true,onClick:()=>{this.closeModal();this.onHome();}}]);}
  showPause(){this.showModal('Pausa para descansar','Está tudo bem fazer uma pausa. Seu progresso fica guardado enquanto você descansa.',[{label:'Continuar',primary:true,onClick:()=>{this.closeModal();this.onResume();}},{label:'Reiniciar aventura',onClick:()=>{this.closeModal();this.onRestart();}},{label:'Voltar ao início',onClick:()=>this.askHome()}]);}
  showSettings({sound=true,reduceMotion=false}={}){this.onModalOpen();this.modalCard.innerHTML=`<h2 id="modal-title">Configurações</h2><p>Deixe a aventura mais confortável para você.</p><div class="help-item" style="text-align:left;margin:10px 0"><label><input id="sound-setting" type="checkbox" ${sound?'checked':''}/> Música e efeitos sonoros</label></div><div class="help-item" style="text-align:left;margin:10px 0"><label><input id="motion-setting" type="checkbox" ${reduceMotion?'checked':''}/> Reduzir movimentos e efeitos</label></div><div class="modal-actions"><button class="modal-primary" id="settings-done">Pronto</button></div>`;this.modalLayer.classList.remove('is-hidden');this.modalCard.querySelector('#sound-setting').addEventListener('change',e=>this.onSound(e.target.checked));this.modalCard.querySelector('#motion-setting').addEventListener('change',e=>this.onReduceMotion(e.target.checked));this.modalCard.querySelector('#settings-done').addEventListener('click',()=>this.closeModal());}
  showFinal(){this.closeModal();this.hud.classList.add('is-hidden');this.touch.classList.add('is-hidden');this.hint.classList.add('is-hidden');this.screenLayer.classList.remove('is-hidden');this.menu.classList.add('is-hidden');this.page.classList.remove('is-hidden');this.page.innerHTML=`<button class="settings-button page-house" id="ending-house" aria-label="Voltar ao início">⌂</button><div class="final-sun" aria-hidden="true">✦</div><div class="menu-topline">O SEGREDO FOI DESCOBERTO</div><h2 style="font-size:36px;margin-top:8px">A verdadeira Luz</h2><p>Você ajudou o vale a brilhar outra vez. Cada região contou uma parte de uma história muito maior.</p><div class="help-grid"><div class="help-item"><b>1. A Luz do Mundo — João 8:12</b><span>Jesus disse que é a Luz do mundo. Quem o segue não anda na escuridão, mas recebe a luz da vida.</span></div><div class="help-item"><b>2. O Bom Pastor — João 10:11</b><span>Jesus é o Bom Pastor: ele conhece e cuida de suas ovelhas e entrega a própria vida por elas.</span></div><div class="help-item"><b>3. O Pão da Vida — João 6:35</b><span>Jesus ensina que ele é o Pão da Vida. Ele satisfaz a necessidade mais profunda de quem vai a ele e crê.</span></div><div class="help-item"><b>4. O Caminho — João 14:6</b><span>Jesus é o Caminho, a Verdade e a Vida. Ele é quem nos conduz ao Pai.</span></div><div class="help-item"><b>5. O Amor — João 15:13 e 3:16</b><span>Jesus mostrou o maior amor ao entregar sua vida. João 3:16 anuncia o amor de Deus pelo mundo e a vida eterna em seu Filho.</span></div></div><p style="font-size:17px;font-weight:900;color:#315e51;text-align:center;margin:16px 0">Toda essa jornada tinha um significado muito maior. A verdadeira Luz, o Bom Pastor, o Pão da Vida e o Caminho apontam para uma pessoa: <strong>JESUS CRISTO!</strong></p><p class="modal-note" style="text-align:center">A aventura não compra nem merece o amor de Deus. A mensagem é sobre o que Jesus fez e sobre o convite para conhecê-lo.</p><div class="modal-actions"><button class="modal-primary" id="play-again">JOGAR NOVAMENTE</button><button class="modal-secondary" id="ending-home">⌂ Início</button></div>`;this.page.querySelector('#play-again').addEventListener('click',()=>this.onRestart());this.page.querySelector('#ending-home').addEventListener('click',()=>this.askHome());this.page.querySelector('#ending-house').addEventListener('click',()=>this.askHome());}
}

/* ===== js/engine.js ===== */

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

class GameEngine{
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

/* ===== js/main.js ===== */

const canvas=document.getElementById('game-canvas');
const ui=new UI();
const audio=new AudioManager();
let progress=createProgress();
let engine=null;
let screen='menu';
let reduceMotion=false;

const controls=new Controls(canvas,{onInteract:()=>{if(screen==='playing'&&!ui.modalLayer.classList.contains('is-hidden'))return;if(screen==='playing')engine?.interact();},onPause:()=>pauseGame()});

function pauseGame(){if(screen!=='playing'||!ui.modalLayer.classList.contains('is-hidden'))return;screen='paused';engine?.setPaused(true);ui.showPause();}
function resumeGame(){screen='playing';engine?.setPaused(false);ui.closeModal();}
function startNewGame(){
  progress=resetProgress();
  if(engine)engine.dispose();
  screen='playing';engine=new GameEngine(canvas,progress,controls,ui,audio,{onNextRegion:nextRegion,onFinal:showFinal});
  engine.reduceMotion=reduceMotion;engine.startRegion(0);audio.startMusic();
  ui.showModal(DIALOGUES.welcome.title,DIALOGUES.welcome.text,[{label:DIALOGUES.welcome.button,primary:true,onClick:()=>ui.closeModal()}]);
}
function nextRegion(){
  const next=engine.levelIndex+1;if(next>4)return showFinal();
  engine.startRegion(next);screen='playing';audio.sfx('success');
  const names=['A Floresta das Luzes','O Campo do Pequeno Cordeiro','A Vila do Pão','O Caminho Escondido','O Jardim do Amor'];
  ui.showModal(names[next],`Uma nova região espera por você. ${engine.level.hint}`,[{label:'Explorar!',primary:true,onClick:()=>ui.closeModal()}]);
}
function showFinal(){screen='final';engine?.setPaused(true);audio.playFinalMusic();audio.sfx('success');ui.showFinal();}
function returnHome(){screen='menu';controls.clear();if(engine){engine.dispose();engine=null;}progress=resetProgress();audio.stopMusic();ui.showMenu();}
function restartFromBeginning(){startNewGame();}

ui.onHome=returnHome;
ui.onPause=pauseGame;
ui.onModalOpen=()=>engine?.setPaused(true);
ui.onModalClose=()=>{if(screen==='playing')engine?.setPaused(false);};
ui.onRestart=restartFromBeginning;
ui.onResume=resumeGame;
ui.onSettings=()=>ui.showSettings({sound:audio.enabled,reduceMotion});
ui.onSound=value=>audio.setEnabled(value);
ui.onReduceMotion=value=>{reduceMotion=value;if(engine)engine.reduceMotion=value;document.body.classList.toggle('reduce-motion',value);};

document.getElementById('start-button').addEventListener('click',startNewGame);
document.getElementById('audio-button').addEventListener('click',()=>{const enabled=audio.toggle();document.getElementById('audio-button').textContent=enabled?'♫':'♪';});

// The first interaction starts all sound; there is no autoplay before the player chooses to begin.
window.addEventListener('pagehide',()=>{engine?.dispose();audio.stopMusic();});
ui.showMenu();

// Optional smoke-test hook: ?test=1 exposes deterministic state checks for local QA only.
if(new URLSearchParams(location.search).has('test')){
  window.__VALE_TEST__={start:startNewGame,get progress(){return progress;},get engine(){return engine;},get screen(){return screen;},complete(){engine?.completeCurrentMission('Teste');},go(index){engine?.startRegion(index);},final:showFinal};
}
