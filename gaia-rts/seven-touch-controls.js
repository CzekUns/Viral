/* Gaia RTS mobile control adapter matching the Seven Kingdoms HTML Edition
 * control pattern: an expandable COMANDI tab, analog MAPPA joystick, and
 * press-and-hold MOD. Independently adapted for Gaia's Three.js camera/hero.
 *
 * Visual/interaction reference: CzekUns/Rtsmobile
 * seven-kingdoms-html/playtest/mobile-rts-controls.js and style.css.
 */
export function installSevenStyleControls({
 pad,joystick,thumb,modifier,toggle,onPan=()=>{},onHeroDirection=()=>{},
 onModChange=()=>{}
}){
 let stickPointer=null,modPointer=null,modHeld=false;
 let vector={x:0,y:0,power:0},raf=0,lastTime=0,expanded=false;
 const setMod=(on)=>{
  if(modHeld===on)return;
  modHeld=on;
  modifier.classList.toggle('active',on);
  modifier.setAttribute('aria-pressed',String(on));
  if(!on)onHeroDirection(0,0,0);
  onModChange(on);
 };
 const aim=(event)=>{
  const rect=joystick.getBoundingClientRect();
  const dx=event.clientX-rect.left-rect.width*.5;
  const dy=event.clientY-rect.top-rect.height*.5;
  const max=Math.max(1,rect.width*.32);
  const mag=Math.hypot(dx,dy),factor=mag?Math.min(mag,max)/mag:0;
  vector={x:mag?dx/mag:0,y:mag?dy/mag:0,power:Math.min(1,mag/max)};
  thumb.style.transform='translate('+Math.round(dx*factor)+'px,'+Math.round(dy*factor)+'px)';
 };
 const frame=(now)=>{
  if(stickPointer===null){raf=0;lastTime=0;return}
  const dt=lastTime?Math.min(.05,(now-lastTime)/1000):1/60;
  lastTime=now;
  if(modHeld){
   onHeroDirection(vector.x,vector.y,vector.power);
  }else{
   onHeroDirection(0,0,0);
   if(vector.power>.12)onPan(-vector.x*300*dt*vector.power,-vector.y*300*dt*vector.power);
  }
  raf=requestAnimationFrame(frame);
 };
 const stopStick=()=>{
  if(stickPointer===null)return;
  stickPointer=null;vector={x:0,y:0,power:0};
  joystick.classList.remove('active');thumb.style.transform='';
  onHeroDirection(0,0,0);
  if(raf)cancelAnimationFrame(raf);
  raf=0;lastTime=0;
 };
 const releaseMod=(event)=>{
  if(event&&event.pointerId!==modPointer)return;
  modPointer=null;setMod(false);
 };
 joystick.addEventListener('pointerdown',event=>{
  if(stickPointer!==null||!expanded)return;
  event.preventDefault();stickPointer=event.pointerId;
  try{joystick.setPointerCapture(event.pointerId)}catch(_){}
  joystick.classList.add('active');aim(event);raf=requestAnimationFrame(frame);
 });
 joystick.addEventListener('pointermove',event=>{
  if(event.pointerId!==stickPointer)return;
  event.preventDefault();aim(event);
 });
 for(const type of ['pointerup','pointercancel','lostpointercapture']){
  joystick.addEventListener(type,event=>{
   if(event.pointerId===stickPointer)stopStick();
  });
 }
 modifier.addEventListener('pointerdown',event=>{
  if(modPointer!==null||!expanded)return;
  event.preventDefault();modPointer=event.pointerId;
  try{modifier.setPointerCapture(event.pointerId)}catch(_){}
  setMod(true);
 });
 for(const type of ['pointerup','pointercancel','lostpointercapture']){
  modifier.addEventListener(type,releaseMod);
 }
 const reset=()=>{stopStick();releaseMod(null)};
 const setExpanded=(value)=>{
  expanded=!!value;
  if(!expanded)reset();
  pad.classList.toggle('is-open',expanded);
  toggle.setAttribute('aria-expanded',String(expanded));
  toggle.setAttribute('aria-label',expanded?
   'Nascondi levetta e MOD':'Apri levetta e MOD');
 };
 toggle.addEventListener('click',()=>setExpanded(!expanded));
 for(const control of [joystick,modifier])control.addEventListener('contextmenu',e=>e.preventDefault());
 window.addEventListener('blur',reset);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)reset()});
 setExpanded(false);
 return {isModHeld:()=>modHeld,isOpen:()=>expanded,reset,close:()=>setExpanded(false),
  open:()=>setExpanded(true)};
}
