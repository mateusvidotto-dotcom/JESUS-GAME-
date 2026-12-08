import {GameEngine} from './engine.js';
import {Controls} from './controls.js';
import {UI} from './ui.js';
import {AudioManager} from './audio.js';
import {createProgress,resetProgress} from './progression.js';
import {DIALOGUES} from './dialogues.js';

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
