import test from 'node:test';
import assert from 'node:assert/strict';
import {installSevenStyleControls} from '../seven-touch-controls.js';

class MockElement{
 constructor(){
  this.handlers=new Map();this.attributes=new Map();this.style={};
  const classes=new Set();
  this.classList={
   add:k=>classes.add(k),remove:k=>classes.delete(k),
   contains:k=>classes.has(k),
   toggle:(k,on)=>{
    if(on===undefined)on=!classes.has(k);
    if(on)classes.add(k);else classes.delete(k);
    return on;
   }
  };
 }
 addEventListener(name,handler){
  const listeners=this.handlers.get(name)||[];
  listeners.push(handler);this.handlers.set(name,listeners);
 }
 setAttribute(key,value){this.attributes.set(key,String(value))}
 getAttribute(key){return this.attributes.get(key)}
 getBoundingClientRect(){return {left:0,top:0,width:100,height:100}}
 setPointerCapture(){}
 emit(name,args={}){
  const event={pointerId:1,clientX:50,clientY:50,preventDefault(){},...args};
  for(const fn of this.handlers.get(name)||[])fn(event);
 }
}
test('classic Seven Kingdoms COMANDI toggles an initially collapsed analog joystick',()=>{
 const oldWin=globalThis.window,oldDoc=globalThis.document;
 const oldRaf=globalThis.requestAnimationFrame,oldCancel=globalThis.cancelAnimationFrame;
 let nextFrame=null;
 globalThis.window=new MockElement();
 globalThis.document=new MockElement();globalThis.document.hidden=false;
 globalThis.requestAnimationFrame=fn=>{nextFrame=fn;return 1};
 globalThis.cancelAnimationFrame=()=>{nextFrame=null};
 try{
  const pad=new MockElement(),joystick=new MockElement(),thumb=new MockElement();
  const modifier=new MockElement(),toggle=new MockElement(),pans=[],hero=[],modChanges=[];
  const controller=installSevenStyleControls({pad,joystick,thumb,modifier,toggle,
   onPan:(x,y)=>pans.push({x,y}),
   onHeroDirection:(x,y,power)=>hero.push({x,y,power}),
   onModChange:on=>modChanges.push(on)
  });
  assert.equal(controller.isOpen(),false);
  assert.equal(toggle.getAttribute('aria-expanded'),'false');
  toggle.emit('click');
  assert.equal(controller.isOpen(),true);
  assert.equal(toggle.getAttribute('aria-expanded'),'true');
  assert.ok(pad.classList.contains('is-open'));
  joystick.emit('pointerdown',{pointerId:11,clientX:82,clientY:50});
  assert.ok(joystick.classList.contains('active'));
  assert.match(thumb.style.transform,/translate\(32px,0px\)/);
  const initial=nextFrame;assert.ok(initial);
  initial(100);
  assert.ok(pans.length>0,'without MOD, joystick pans the Gaia map');
  assert.equal(hero.at(-1).power,0);
  modifier.emit('pointerdown',{pointerId:22});
  assert.equal(controller.isModHeld(),true);
  assert.equal(modifier.getAttribute('aria-pressed'),'true');
  const before=pans.length;
  nextFrame(116);
  assert.equal(pans.length,before,'MOD suppresses map panning');
  assert.ok(hero.at(-1).power>.9,'holding MOD changes joystick to hero movement');
  modifier.emit('pointerup',{pointerId:22});
  assert.equal(controller.isModHeld(),false);
  assert.equal(modifier.getAttribute('aria-pressed'),'false');
  assert.deepEqual(modChanges,[true,false]);
  toggle.emit('click');
  assert.equal(controller.isOpen(),false);
  assert.equal(joystick.classList.contains('active'),false);
  assert.equal(thumb.style.transform,'');
  assert.equal(hero.at(-1).power,0);
  assert.equal(nextFrame,null);
  controller.open();
  modifier.emit('pointerdown',{pointerId:31});
  globalThis.window.emit('blur');
  assert.equal(controller.isModHeld(),false,'blur must never leave MOD held');
  controller.close();
 }finally{
  globalThis.window=oldWin;globalThis.document=oldDoc;
  globalThis.requestAnimationFrame=oldRaf;globalThis.cancelAnimationFrame=oldCancel;
 }
});
