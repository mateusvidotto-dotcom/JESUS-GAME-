export class Controls{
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
