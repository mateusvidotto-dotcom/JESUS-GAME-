import assert from 'node:assert/strict';
import {GameEngine} from '../js/engine.js';
import {LEVELS} from '../js/levels.js';
import {createProgress,resetProgress} from '../js/progression.js';

class FakeImage {
  set src(value) {
    this._src=value;
    this.complete=true;
    this.naturalWidth=64;
    this.naturalHeight=64;
    this.onload?.();
  }
}

globalThis.Image=FakeImage;
globalThis.requestAnimationFrame=()=>1;
globalThis.cancelAnimationFrame=()=>{};
const context=new Proxy({}, {get:(target,key)=>target[key]||(target[key]=()=>{})});
let canvasRect={left:0,top:0,width:960,height:600};
const canvas={
  width:960,
  height:600,
  getContext:()=>context,
  getBoundingClientRect:()=>canvasRect,
  addEventListener(){},
  removeEventListener(){}
};
const controls={
  direction:{x:0,y:0},
  vector(){return this.direction;},
  clear(){this.direction={x:0,y:0};}
};
const events=[];
const ui={
  modalLayer:{classList:{contains:()=>true}},
  showGame(){},
  updateHud(){},
  showHint(){},
  toast(){},
  closeModal(){},
  showModal(title,text,buttons){events.push({kind:'modal',title,buttons});},
  showChoices(title,text,choices,callback){events.push({kind:'choices',title,choices,callback});}
};
const audio={sfx(){}};
const progress=createProgress();
let finalCalls=0;
let nextCalls=0;
const game=new GameEngine(canvas,progress,controls,ui,audio,{
  onNextRegion:()=>nextCalls++,
  onFinal:()=>finalCalls++
});

function moveNear(type,id){
  const object=game.level.objects.find(item=>item.type===type&&(!id||item.id===id));
  assert.ok(object,`Objeto ${type}/${id} existe`);
  game.player.x=object.x;
  game.player.y=object.y;
  game.interact();
}
function choose(value){
  const event=events.pop();
  assert.equal(event.kind,'choices');
  event.callback(value);
}
function accept(){
  const event=events.pop();
  assert.equal(event.kind,'modal',`Modal esperado, recebido: ${event?.kind}`);
  const action=event.buttons?.[0];
  action?.onClick?.();
}
function clickWorld(x,y){
  const scale=Math.min(canvasRect.width/canvas.width,canvasRect.height/canvas.height);
  const offsetX=(canvasRect.width-canvas.width*scale)/2;
  const offsetY=(canvasRect.height-canvas.height*scale)/2;
  game.handleCanvasPointerDown({button:0,clientX:canvasRect.left+offsetX+x*scale,clientY:canvasRect.top+offsetY+y*scale});
}

// Integridade da configuração das cinco regiões.
assert.equal(LEVELS.length,5,'o jogo possui cinco regiões');
assert.ok(LEVELS[1].objects.some(object=>object.id==='shelter'&&object.x===465&&object.y===325),'abrigo coincide com a cabana central desenhada');
assert.ok(LEVELS[1].objects.some(object=>object.type==='exit'),'segunda região possui uma saída real');

// Movimento por teclado e bloqueio de colisão.
const originalX=game.player.x;
controls.direction={x:1,y:0};
game.update(.1);
controls.clear();
assert.ok(game.player.x>originalX,'personagem se movimenta');
assert.equal(game.collides(480,130),true,'colisão de cenário detectada');

// Região 1 — lanternas e liberação do portal.
canvasRect={left:0,top:0,width:960,height:600};
for(const id of ['lamp-a','lamp-b','lamp-c'])moveNear('lantern',id);
assert.equal(progress.missions[0],true);
assert.equal(progress.fragments,1);
accept();
clickWorld(890,310);
assert.equal(nextCalls,1,'clicar no portal da primeira região avança');

// Região 2 — pistas, cordeirinho, abrigo central e saída.
game.startRegion(1);
assert.equal(game.isObjectActive(LEVELS[1].objects.find(object=>object.type==='lamb')),false,'cordeirinho fica escondido antes das pistas');
for(const id of ['track-a','track-b','track-c'])moveNear('track',id);
assert.deepEqual(progress.tracks,[true,true,true]);
moveNear('lamb','lamb');
accept();
const shelter=game.level.objects.find(object=>object.id==='shelter');
canvasRect={left:0,top:0,width:390,height:844}; // simula canvas vertical com object-fit: contain
const startBeforeClick={x:game.player.x,y:game.player.y};
clickWorld(shelter.x,shelter.y);
assert.ok(game.moveTarget,'clicar no abrigo define um destino para o personagem');
assert.ok(game.moveTarget.x===shelter.x&&game.moveTarget.y===shelter.y,'cliques em telas com letterbox são convertidos para as coordenadas corretas do jogo');
for(let i=0;i<100&&!progress.missions[1];i++)game.update(.04);
assert.ok(game.player.x<startBeforeClick.x-150,'personagem caminha em direção à cabana clicada');
assert.equal(progress.missions[1],true,'cordeirinho chega ao abrigo e conclui a missão');
assert.equal(progress.fragments,2);
accept();
canvasRect={left:0,top:0,width:960,height:600};
clickWorld(890,310);
assert.equal(nextCalls,2,'portal da segunda região agora avança');

// Região 3 — recolher e repartir pão.
game.startRegion(2);
for(const id of ['bread-a','bread-b','bread-c'])moveNear('bread',id);
for(const id of ['family-a','family-b','family-c'])moveNear('family',id);
accept();
assert.equal(progress.missions[2],true);
assert.equal(progress.fragments,3);
assert.deepEqual(progress.delivered,[true,true,true]);
accept();
game.followExit();
assert.equal(nextCalls,3,'portal da terceira região libera a quarta');

// Região 4 — padrão da ponte.
game.startRegion(3);
assert.equal(game.collides(480,150),true,'rio fechado bloqueia a travessia por cima');
assert.equal(game.collides(480,500),true,'rio fechado bloqueia a travessia por baixo');
moveNear('keeper','keeper');
choose('drop');
accept();
assert.equal(game.collides(480,310),false,'ponte aberta permite atravessar no ponto correto');
assert.equal(game.collides(480,200),true,'margens continuam bloqueadas fora da ponte');
assert.equal(progress.bridgeSolved,true);
assert.equal(progress.missions[3],true);
assert.equal(progress.fragments,4);
game.followExit();
assert.equal(nextCalls,4,'portal da quarta região libera a quinta');

// Região 5 — ouvir, reconciliar e concluir sem pular a confirmação final.
game.startRegion(4);
moveNear('friendA','friend-a');
choose('listen');
moveNear('friendB','friend-b');
choose('share');
accept(); // Confirma o florescimento e abre a conclusão da missão.
assert.equal(progress.gardenStage,2);
assert.equal(progress.missions[4],true);
assert.equal(progress.fragments,5);
assert.equal(finalCalls,0,'a revelação não aparece antes de confirmar a conclusão da missão');
accept();
assert.equal(finalCalls,1,'a revelação final aparece após a confirmação');

const fresh=resetProgress();
assert.deepEqual(fresh.missions,[false,false,false,false,false]);
assert.equal(fresh.fragments,0);
game.dispose();
console.log('OK — 5 regiões, abrigo central, clique para caminhar/interagir, portal, progressão e final verificados.');
