// Deterministic illustrations, not empirical estimates or paper reproductions.
const fs = require('node:fs');
const path = require('node:path');
const out = path.join(__dirname, '../static/images/scientia');
const C = {ink:'#24312f', muted:'#64706c', line:'#cdd5d1', teal:'#147d87', red:'#c04b60', gold:'#a56f13'};
const text = (x,y,s,size=21,fill=C.ink,anchor='start') => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}">${s}</text>`;
const line = (x1,y1,x2,y2,color=C.line,dash='') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="2" ${dash?`stroke-dasharray="${dash}"`:''}/>`;
const dot = (x,y,color,r=10) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const arrow = (x1,y1,x2,y2,color=C.ink) => line(x1,y1,x2,y2,color)+`<path d="M ${x2-9*Math.sign(x2-x1)} ${y2-6} L ${x2} ${y2} L ${x2-9*Math.sign(x2-x1)} ${y2+6}" fill="none" stroke="${color}" stroke-width="2"/>`;
const curve = (fn,x0,x1,y0,sx,sy,color,dash='') => {
 const points=Array.from({length:161},(_,i)=>{const x=x0+(x1-x0)*i/160;return `${i?'L':'M'} ${(sx(x)).toFixed(2)} ${(y0-sy*fn(x)).toFixed(2)}`;}).join(' ');
 return `<path d="${points}" fill="none" stroke="${color}" stroke-width="3" ${dash?`stroke-dasharray="${dash}"`:''}/>`;
};
function save(name,title,description,body){
 fs.mkdirSync(out,{recursive:true});
 fs.writeFileSync(path.join(out,name+'.svg'),`<svg xmlns="http://www.w3.org/2000/svg" width="960" height="600" viewBox="0 0 960 600" role="img" aria-labelledby="title desc"><title id="title">${title}</title><desc id="desc">${description}</desc><rect width="960" height="600" fill="white"/><g font-family="Georgia, serif">${text(44,51,title,29)}${body}</g></svg>\n`);
}

let b=text(44,85,'One electorate. Two possible stories about party positions.',19,C.muted);
for(const [idx,y,heading,inward] of [[0,275,'The median-voter intuition',true],[1,491,'Persistent separation',false]]){
 b+=text(44,y-151,heading,23);
 b+=curve(x=>Math.exp(-x*x/0.24),-1,1,y,x=>480+x*330,103,C.line);
 b+=line(150,y,810,y)+line(480,y-118,480,y+16,C.line,'5 5');
 const a=305,d=655;
 b+=dot(a,y,C.teal)+dot(d,y,C.red);
 b+=text(a,y+34,'Party A',19,C.teal,'middle')+text(d,y+34,'Party B',19,C.red,'middle');
 b+=inward?arrow(a+22,y-28,440,y-28,C.teal)+arrow(d-22,y-28,520,y-28,C.red):arrow(a-20,y-28,231,y-28,C.teal)+arrow(d+20,y-28,729,y-28,C.red);
 b+=text(480,y+61,'Policy position',18,C.muted,'middle');
 if(idx===0)b+=text(492,y-108,'Median',18,C.muted);
}
b+=text(44,581,'Schematic: the lower panel poses a puzzle; it does not estimate a historical trend.',17,C.muted);
save('party-middle-puzzle','Why not meet in the middle?','Two identical voter distributions with inward and outward party-position arrows. The diagrams contrast mechanisms, not data.',b);

b=text(44,85,'A hypothetical party moves right without anyone changing an opinion.',19,C.muted);
const px=x=>480+x*270;
for(const [y,before] of [[236,true],[425,false]]){
 b+=text(44,y-66,before?'Before: three members':'After: the leftmost member leaves',23);
 b+=line(170,y,790,y);
 for(const x of [-1,0,1]){
  b+=line(px(x),y-6,px(x),y+8)+text(px(x),y+36,String(x),19,C.muted,'middle');
  if(before||x!==-1)b+=dot(px(x),y,C.teal,12);
  else b+=`<circle cx="${px(x)}" cy="${y}" r="12" fill="white" stroke="${C.line}" stroke-width="2" stroke-dasharray="4 3"/>`;
 }
 const mean=before?0:0.5;
 b+=`<path d="M ${px(mean)} ${y-18} l -9 -16 h 18 Z" fill="${C.gold}"/>`;
 b+=text(px(mean),y-44,'Mean = '+mean,21,C.gold,'middle');
}
b+=arrow(480,506,615,506,C.gold)+text(480,549,'Center shifts by +0.5; remaining members stay at 0 and 1.',21,C.ink,'middle');
b+=text(44,583,'Filled circles: members. Triangle: party mean. Hollow circle: departed member.',17,C.muted);
save('party-membership-shift','The party moved. Its members did not.','At first equal-weight members at minus one, zero and one average zero. Removing minus one moves the mean to one half.',b);

b=text(44,85,'A toy normal form: dz/dt = a z - z³. Here z is signed half-separation.',19,C.muted);
const ax=a=>480+a*285, zy=z=>295-z*115;
b+=line(155,295,805,295)+line(480,127,480,462);
b+=curve(()=>0,-1,0,295,ax,115,C.teal);
b+=curve(()=>0,0,1,295,ax,115,C.red,'7 5');
b+=curve(a=>Math.sqrt(a),0,1,295,ax,115,C.teal);
b+=curve(a=>-Math.sqrt(a),0,1,295,ax,115,C.teal);
b+=text(174,279,'Stable center',20,C.teal)+text(618,277,'Unstable center',19,C.red);
b+=text(650,158,'Stable separation',19,C.teal);
b+=text(481,490,'Control parameter a',20,C.muted,'middle');
b+=text(464,124,'z',22,C.muted)+text(470,320,'0',17,C.muted,'end');
b+=text(195,323,'-1',17,C.muted,'middle')+text(765,323,'1',17,C.muted,'middle');
b+=line(46,522,914,522);
b+=text(44,552,'a &lt; 0: the center restores small deviations.  a &gt; 0: deviations grow.',19);
b+=text(44,582,'Illustration only. The ± branches exchange party labels; this model has no hysteresis.',17,C.muted);
save('party-center-instability','When the center loses stability','Supercritical pitchfork in a toy normal form. Zero is stable for negative a and unstable for positive a; signed branches plus and minus square root a are stable.',b);
console.log('Generated three SVG illustrations in '+out);
