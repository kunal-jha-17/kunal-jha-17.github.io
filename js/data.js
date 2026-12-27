const D={id:'darkroom',name:'DARKROOM',line:'Catches prices that change before payment'},T={id:'trailmark',name:'TRAILMARK',line:'Walks riders from the gate to the right tower'},N={id:'nexus',name:'NEXUSREACH',line:'Finds local businesses and writes to them'};
export const PROJECTS=[{...D,img:'t1'},{...T,img:'t2'},{...N,img:'t3'}];
export const SCREENS=[...PROJECTS,{...D,img:'t4'},{...T,img:'t5'},{...N,img:'t6'}];
// Left to right on the wall. The nameplates are part of the baked 3D scene.
export const DOORS=[
  {big:'Semi-finalist',name:'Build With Bharat 2.0',imgs:['cert-bharat'],text:'NIT Delhi, September 2026, with Team CryptiX.'},
  {big:'Top 100, twice',name:'iQOO Builders Cup and Samsung Solve for Tomorrow',imgs:['mail-door','samsung'],text:'iQOO Builders Cup, India Edition 2026: top 100 teams, with TRAILMARK, entered as Team Cyprus. Samsung Solve for Tomorrow 2025: top 100 teams, with Team ReNova.'},
  {big:'24 hours',name:'HackIIITD',imgs:['cert-hackiiitd'],text:'IIIT Delhi, October 2026. Team CryptiX built DARKROOM here overnight.'}];
