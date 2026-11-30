/* Gaia RTS - geometric and texture-based planning restrictions.
 * This is a conservative gameplay classification, not a claim that FF9
 * exports an authoritative forest/mountain polygon layer.
 */
export const TERRAIN_RULES=Object.freeze({maxBuildingSlope:22,maxResourceSlope:42});
export function classifyGaiaTerrain({material='terrain',slope=0,rgb=null}={}){
 const mat=String(material).toLowerCase();
 if(mat==='sea'||/sea|river|stream|falls|water|quicksand/.test(mat))
  return {kind:'mare',buildable:false,reason:'Acqua: non edificabile'};
 if(/beach|shore/.test(mat))
  return {kind:'spiaggia',buildable:false,reason:'Spiaggia e costa protette'};
 if(!Number.isFinite(slope)||slope>TERRAIN_RULES.maxBuildingSlope)
  return {kind:'montagna',buildable:false,reason:'Montagna o pendio troppo ripido'};
 if(rgb&&rgb.length>=3){
  const [r,g,b]=rgb.map(Number);
  if([r,g,b].every(Number.isFinite)){
   const bright=(r+g+b)/3;
   // Snow and exposed grey rock from the original textured terrain.
   if(bright>170&&Math.abs(r-g)<18&&Math.abs(g-b)<22)
    return {kind:'neve',buildable:false,reason:'Neve e alta montagna protette'};
   if(bright>=70&&bright<171&&Math.abs(r-g)<11&&Math.abs(g-b)<14)
    return {kind:'roccia',buildable:false,reason:'Affioramento roccioso non edificabile'};
   // Original dark-green tree canopy: grass/olive terrain remains buildable.
   if(g>48&&g>r*1.14&&g>b*1.10&&g-r>13&&g<174)
    return {kind:'foresta',buildable:false,reason:'Foresta protetta: usare solo risorse autorizzate'};
   if(b>100&&b>r*1.25&&b>g*1.10)
    return {kind:'acqua',buildable:false,reason:'Fiume o zona d’acqua non edificabile'};
  }
 }
 return {kind:'pianura',buildable:true,reason:''};
}
export function evaluateBuildingFootprint(classifier,origin,tile,x,z,w,h){
 if(!Number.isInteger(x)||!Number.isInteger(z)||w<=0||h<=0)
  return {ok:false,reason:'Coordinate del lotto non valide'};
 for(let row=z;row<z+h;row++)for(let col=x;col<x+w;col++){
  const px=origin.x+(col+.5)*tile,pz=origin.z+(row+.5)*tile;
  const terrain=classifier(px,pz);
  if(!terrain?.buildable)
   return {ok:false,reason:terrain?.reason||'Terreno non edificabile',kind:terrain?.kind||'mare',x:col,z:row};
 }
 return {ok:true,kind:'pianura'};
}
