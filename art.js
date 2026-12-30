// All artwork uses the same inline SVG coordinate system. No image downloads.
(() => {
const repeat = (n, draw) => Array.from({length:n},(_,i)=>draw(i)).join('');
const box = (x,y,w,h,fill,r=0,extra='') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" rx="${r}" ${extra}/>`;
const line = (d,color,width=1,extra='')=>`<path d="${d}" stroke="${color}" fill="none" stroke-width="${width}" ${extra}/>`;
const dot = (x,y,r,col) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/>`;
const label = (x,y,t,size=12,c='currentColor') => `<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-size="${size}" font-family="Consolas, monospace">${t}</text>`;
const spin = draw=>repeat(4,i=>`<g transform="rotate(${i*90})">${draw(i)}</g>`);
const plane = (y,art)=>`<g transform="matrix(.96 .46 -.96 .46 326 ${y})">${art}</g>`;
const face = (y,r,h,top,left,right) => plane(y,`
  <path d="M${-r} ${r}H${r}l${h} ${h}H${h-r}Z" fill="${left}"/>
  <path d="M${r} ${-r}V${r}l${h} ${h}V${h-r}Z" fill="${right}"/>
  ${box(-r,-r,r*2,r*2,top,1,'stroke="#6ebeff" stroke-width="1"')}`);

// The board traces start at the package edges, then fan out to plated vias.
window.chipArt = function(id){
 const words={mac:['MAC','FW8'],wave:['MLP','8–4–4'],crossbar:['XBAR','8 × 8'],sram:['SRAM','8 × 24']};
 const [name,bits]=words[id]||['IC','LAB'];
 const board=spin(side=>repeat(23,i=>{
   const x=i*11-121, a=138+Math.abs(11-i)*5+(side%2)*8;
   const turn=(i<11?-1:1)*(15+(i*19+side*7)%65), end=a+Math.abs(turn)+12+(i*67+side*35)%185;
   const hot=(i+side)%4===1, c=hot?'#4cdafa':'#316dd5';
   return line(`M${x} 123V${a}l${turn} ${Math.abs(turn)}V${end}`,c,hot?1.65:1.2,`opacity="${hot?.88:.58}"`)+dot(x+turn,end,hot?3.7:2.8,c)+dot(x+turn,end,1.4,hot?'#d5ffff':'#132854')
 }));
 const contacts=spin(()=>repeat(27,i=>{
   const x=-104+i*8;
   return box(x-2.4,103,4.8,23,'#133984',1)+box(x-2.4,105,4.8,16,'url(#pin)',1)+line(`M${x-2} 105v15`,'#bdffff',.9)
 }));
 const rim=spin(()=>repeat(21,i=>{
   const x=-80+i*8;
   return box(x-2,83,4,6,i%3?'#72beff':'#d3f7ff',.6)+line(`M${x} 81v-5l${x*.2} -10v-3`,'#438eee',.65)
 }));
 return `<svg viewBox="0 0 660 300" aria-hidden="true" class="board">
 <defs>
 <radialGradient id="light"><stop stop-color="#1451db" stop-opacity=".94"/><stop offset=".67" stop-color="#1044cd" stop-opacity=".3"/><stop offset="1" stop-color="#1444b8" stop-opacity="0"/></radialGradient>
 <linearGradient id="pin" x2="0" y2="1"><stop stop-color="#3156c3"/><stop offset=".62" stop-color="#65acff"/><stop offset=".9" stop-color="#c6fbff"/><stop offset="1" stop-color="#638aff"/></linearGradient>
 <linearGradient id="silicon" x2=".85" y2="1"><stop stop-color="#2472ef"/><stop offset=".4" stop-color="#1644c3"/><stop offset="1" stop-color="#0b1e70"/></linearGradient>
 <linearGradient id="edge"><stop stop-color="#2646bd"/><stop offset=".45" stop-color="#a1ecff"/><stop offset="1" stop-color="#3963ed"/></linearGradient>
 <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M0 24V0H24" fill="none" stroke="#4280db" opacity=".38" stroke-width=".75"/></pattern>
 <pattern id="cells" width="7" height="7" patternUnits="userSpaceOnUse"><path fill="#8ebdff" opacity=".34" d="M1 1h5v5H1z"/></pattern>
 </defs>
 ${box(-20,-95,700,500,'url(#light)')}
 ${plane(179,box(-420,-420,840,840,'url(#grid)')+board)}
 ${plane(170,box(-130,-130,260,260,'#081947',7,'stroke="#215ad6" stroke-width="2"')+ spin(()=>repeat(26,i=>box(i*9-114,119,4,6,'#3893ea',.5))))}
 ${face(158,115,10,'#1032a2','#0b236a','#071844')}
 ${face(153,115,4,'#123886','#4dd9ff','#2da6e7')}
 ${plane(153,contacts)}
 ${face(139,104,13,'url(#edge)','#173d9f','#0f2776')}
 ${face(135,102,4,'#0d2467','#b7faff','#459aff')}
 ${plane(135,rim+spin(()=>dot(94,94,2.5,'#8ad9ff')))}
 ${face(121,78,11,'url(#silicon)','#2855e4','#1936b1')}
 ${plane(121,box(-72,-72,144,144,'none',.5,'stroke="#74cfff"')+spin(()=>box(-68,55,136,13,'url(#cells)'))+
 box(-57,-48,114,96,'#173dba',2,'opacity=".42"')+
 `<text y="2" text-anchor="middle" fill="#f0fcff" font-family="Arial,sans-serif" font-size="33" font-weight="700" letter-spacing="1">${name}</text>`+label(0,25,bits,15,'#98e7ff')+dot(-64,-46,2.8,'#8de5ff'))}
 </svg>`;
};

window.coverArt=function(id){
 const c='currentColor', white='var(--plane)', deep='var(--strong)';
 const port=(x,y)=>dot(x,y,3.6,c)+dot(x,y,1.75,white);
 let drawing='';
 switch(id){
 case 'mac':
   drawing=repeat(3,i=>{
     const x=100+i*90;
     return line(`M${x-14} 22v25m28 -25v25m-14 40v21M${x-53} 65h106`,c,1.7)+
       box(x-29,44,58,42,white,6,'stroke="currentColor" stroke-width="2"')+
       label(x,71,'FA',17,deep)+port(x-14,23)+port(x+14,23)+port(x,107)+
       label(x-14,15,'A'+i,10)+label(x+14,15,'B'+i,10)+label(x,122,'S'+i,10)
   })+port(47,65)+port(333,65)+label(44,54,'Cin',10)+label(336,54,'Cout',10);break;
 case 'wave':
   drawing=['CLK','WL','BL','OUT'].map((ch,i)=>{
     const y=32+i*24;
     let path='M70 '+y;
     const levels=['010101010101','000111000011','111100011110','000001111110'][i];
     for(let k=0;k<12;k++)path+='V'+(y-14*Number(levels[k]))+'h22';
     return label(46,y-3,ch,11,deep)+line(path,c,2.2);
   }).join('')+box(183,10,43,108,c,2,'opacity=".08"')+line('M205 8V118',deep,1.3,'stroke-dasharray="4 3"')+dot(205,80,4,deep);break;
 case 'crossbar':
   drawing=repeat(6,i=>line('M'+(108+33*i)+' 10V118M60 '+(22+17*i)+'H320',c,1.3,'opacity=".5"')+port(60,22+17*i)+port(108+33*i,118))+
   [4,1,5,2,0,3].map((v,i)=>line('M60 '+(22+17*i)+'H'+(108+v*33)+'V118',c,2.3)+dot(108+v*33,22+17*i,5,deep)).join('');break;
 case 'sram':
   drawing=repeat(8,i=>repeat(16,j=>box(77+j*14.4,16+i*12.4,11,9,c,1,`opacity="${i==3?1:.26+(i+j)%3*.12}"`)))+line('M49 58H332',deep,1.4)+port(49,58)+port(332,58);break;
 case 'gates':
   drawing=repeat(3,i=>`<g transform="translate(${50+i*98},35)">${line(i===2?'M0 30H20M69 30H90':'M0 18H23M0 42H23M69 30H90',c,2)}
   <path d="${['M20 6H42A24 24 0 0 1 42 54H20Z','M15 6Q58 6 67 30Q58 54 15 54Q30 30 15 6Z','M20 6L62 30L20 54Z'][i]}" fill="${white}" stroke="currentColor" stroke-width="2"/>${port([70,71,66][i],30)}</g>`);break;
 case 'column':
   drawing=line('M108 22V106M272 22V106M108 64H272M190 12V118',c,2)+[108,272].map(x=>port(x,22)+port(x,106)).join('')+box(142,35,96,58,white,4,'stroke="currentColor" stroke-width="2"')+label(190,70,'6T',22)+label(90,30,'BL')+label(295,30,'BLB');break;
 case 'cell':case 'layout':
   drawing=repeat(id==='cell'?4:9,i=>`<g transform="translate(${id==='cell'?80+i*58:65+i*29},18)">${box(0,0,22,92,c,0,'opacity=".26"')+box(8,-5,6,102,c)+repeat(4,j=>box(0,8+j*22,22,10,deep,0,'opacity=".6"')+box(8,10+j*22,6,6,white))}</g>`)+line('M56 31H325M56 97H325',c,2);break;
 default:
   drawing=line('M54 99H326M190 111V13',c,1.5)+line('M64 98H190L307 16',deep,3)+label(146,66,'ReLU',18,deep)+port(190,98);
 }
 return `<svg aria-hidden="true" viewBox="0 0 380 128" stroke-linecap="round" stroke-linejoin="round">${drawing}</svg>`;
};
})();
