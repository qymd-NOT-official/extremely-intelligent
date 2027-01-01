/* 窗边工作室，200 × 84 原生像素。 */
const room=document.getElementById('room'),ctx=room.getContext('2d');
const ink='#462f3b',cream='#fff4d1',wood='#995447',shade='#673e42',gold='#ffb546',pink='#ff8b84';
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function box(x,y,w,h,c,b=ink){rect(x,y,w,h,b);rect(x+1,y+1,w-2,h-2,c)}
function oval(x,y,w,h,c){
 for(let j=0;j<h;j++){
  let dx=Math.round(w/2*(1-Math.sqrt(1-((j+.5)*2/h-1)**2)));
  rect(x+dx,y+j,w-2*dx,1,c);
 }
}
function star(x,y,c){rect(x-2,y,5,1,c);rect(x,y-2,1,5,c)}
function plant(x,y){
 for(const [a,b] of [[-7,-6],[-4,-11],[0,-8],[4,-13],[6,-5],[-2,-4]]){
   oval(x+a-3,y+b-3,7,9,'#316055');oval(x+a-2,y+b-2,5,6,'#64a961');rect(x+a-1,y+b-2,2,3,'#bfdf77')
 }
 box(x-6,y,13,9,'#ce6651');box(x-7,y-1,15,4,'#ff9a6d');rect(x-4,y+3,3,4,'#ffb67d')
}
function books(x,y,n){
 for(let j=0;j<n;j++){
  const h=[12,15,11,14,16,12][j%6];
  box(x+j*5,y-h,6,h,[pink,'#68bcb6','#fcc768','#ae8abc','#71a0ce',cream][j%6]);
  rect(x+j*5+1,y-h+2,3,1,cream);rect(x+j*5+1,y-3,3,1,shade)
 }
}
function studio(){
 rect(0,0,200,84,'#ffc886');
 for(let x=1;x<200;x+=9){rect(x,0,2,64,'#ffd897');rect(x+2,0,1,64,'#fabb7f')}
 // 窗框和晚霞
 box(47,-5,106,60,wood,shade);box(50,-3,100,55,'#ffdf9d',shade);
 ['#7475bb','#8586d3','#a097dc','#b8a3df','#d6a9d9','#f5b4ca','#ffbeb8','#ffcf9e','#ffdf9d'].forEach((c,i)=>rect(52,i*5,96,6,c));
 oval(116,10,24,24,'#ffe995');oval(118,12,20,20,'#fff5bc');
 for(const [x,y,l] of [[53,19,29],[87,13,20],[111,26,36],[62,27,25],[128,8,18]]){
  rect(x,y,l,2,'#ffe8ce');rect(x+4,y-2,l-9,3,'#ffdfc7');rect(x+7,y-4,5,3,'#ffe8ce');rect(x+2,y+2,l-4,1,'#ffafb8')
 }
 star(63,7,cream);star(108,5,cream);star(82,12,cream);
 for(let j=0;j<12;j++){
  const x=52+8*j,y=28+[5,0,9,4,3,8,6,5,0,4,3,2][j];
  rect(x,y,8,48-y,'#967291');rect(x+2,y-2,4,2,'#967291');
  if(j%3===1)rect(x+3,y-7,1,7,'#84597d');
  for(let k=0;k<3;k++)rect(x+1,y+2+k*4,3,2,k==1?'#ffc791':'#b798b4')
 }
 for(let j=0;j<10;j++){let x=52+10*j,y=36+(j*7%6);rect(x,y,10,49-y,'#62577c');rect(x+2,y+2,2,3,'#ffb47a');rect(x+6,y+2,2,3,'#c38b93')}
 for(const x of [51,75,122,147]){rect(x,0,2,51,'#87505a');rect(x+2,0,1,51,'#ffcc93')}
 rect(51,17,98,2,'#99565b');rect(51,19,98,1,'#ffcc93');box(44,49,112,5,'#ed9559',shade);
 // 书架、墙贴和盆栽
 box(-2,0,43,61,wood);box(-2,0,40,22,'#743e42');books(0,20,5);box(25,11,12,9,'#ffdfa0');rect(29,14,5,2,wood);
 box(-2,21,44,4,'#d5774e');box(-2,25,40,35,'#88494a');books(10,45,5);box(-1,45,41,4,'#df8850');plant(10,13);
 box(161,4,31,25,wood);box(163,6,27,21,'#ffe9b2');rect(165,8,23,17,'#9bbfdb');oval(179,10,6,6,'#fff2a5');
 for(let i=0;i<8;i++){rect(165+i,17-i,2,8+i,'#529481');rect(178+i,18-i,2,7+i,'#557582')}
 rect(165,22,23,3,'#6ac5b2');rect(170,23,9,1,cream);
 box(157,33,13,12,'#ffea80',wood);rect(161,32,5,2,pink);rect(159,36,8,1,wood);rect(159,39,6,1,wood);
 plant(187,48);box(171,56,31,4,'#e79b60',shade);
 rect(0,61,200,23,shade);rect(0,63,200,16,'#e98e57');rect(0,63,200,2,'#ffbd73');rect(0,79,200,1,'#ffcc7d');rect(0,81,200,3,'#ab5843');
 for(let j=0;j<43;j++)rect(j*73%200,66+(j*5%12),2+j%9,1,j%2?'#d97750':'#ffa965')
 // 右边的主机
 oval(155,65,45,7,wood);box(158,32,21,35,'#756079');box(161,32,18,35,'#57465f');rect(162,33,16,2,'#ad8490');
 for(let j=0;j<3;j++){box(163,37+j*6,14,5,'#917276');rect(164,38+j*6,8,1,ink);rect(174,39+j*6,2,1,'#8effb6')}
 for(let j=0;j<5;j++)rect(163+j*3,57,1,6,'#392e39')
 // 左边的书和马克杯
 oval(-8,69,50,6,wood);box(-2,64,31,7,'#519d90');rect(1,65,26,4,cream);box(-5,59,31,6,'#e65c59');rect(0,60,23,3,'#ffe2ac');
 box(10,50,10,8,'#f39261');box(11,51,7,6,'#874948');box(0,46,15,14,'#ffba68');rect(2,47,11,2,shade);rect(2,50,2,7,cream);star(8,54,cream);
 oval(68,64,57,10,wood);
 // 地上的线、鼠标和便签
 rect(148,68,20,1,ink);rect(165,65,1,4,ink);rect(159,68,1,5,ink);
 oval(154,71,12,6,ink);oval(155,72,10,4,cream);rect(160,72,1,2,ink)
 box(173,69,19,8,cream);rect(176,71,12,1,wood);rect(176,73,8,1,wood);rect(184,68,11,2,pink)
}
studio();
const scenery=ctx.getImageData(0,0,200,84);
const calm=matchMedia('(prefers-reduced-motion: reduce)');
function drawRoom(t){
 ctx.putImageData(scenery,0,0);
 const work=training||S.jobs.length||publicOnline(), up=calm.matches?0:Math.floor(t/(work?2:7))%2;
 // 工作椅
 box(54,38,30,30,'#417a77');box(56,36,26,30,'#65b9a1');rect(58,38,22,2,'#ade0ac');
 ctx.save();ctx.translate(0,-up);
 // 仓鼠
 oval(66,41,44,31,ink);oval(68,42,40,29,'#e9934d');oval(75,46,31,25,cream);
 for(const x of [63,98]){
   oval(x,15,18,19,ink);oval(x+2,17,14,15,gold);oval(x+5,20,9,11,'#e57a64');oval(x+6,21,6,7,'#ffa489')
 }
 oval(62,17,52,43,ink);oval(64,19,48,39,'#ed8e44');oval(66,19,45,36,'#ffc565');
 oval(61,35,55,25,ink);oval(63,34,51,24,'#ffc565');oval(65,39,48,19,cream);
 oval(79,30,24,25,cream);oval(85,20,10,20,cream);rect(88,19,5,9,cream);
 for(const x of [76,100]){
   if(t%39===25&&!calm.matches)rect(x,39,5,2,ink);
   else{oval(x,35,5,7,ink);rect(x+1,36,2,2,'#fff');rect(x+3,40,1,1,wood)}
   rect(x-2,44,8,3,'#ff9b8f')
 }
 rect(88,41,5,2,ink);rect(89,43,3,1,ink);rect(90,44,1,2,ink);rect(87,46,3,1,ink);rect(91,46,3,1,ink);
 rect(86,45,1,1,ink);rect(94,45,1,1,ink);
 // 耳机和麦克风
 for(let j=0;j<5;j++){rect(64+j*3,22-j*2,4,5,ink);rect(103-j*3,22-j*2,4,5,ink)}
 box(75,13,22,5,'#66918c');rect(77,14,16,1,'#aceaaf');
 box(62,24,5,17,'#79baa2');box(59,33,12,16,'#437275');box(57,35,11,12,'#76d1bb');rect(59,36,6,2,'#c4fade');rect(63,39,2,5,'#367477');
 box(108,32,9,16,'#488080');box(111,34,7,12,'#89dcc0');
 rect(63,47,2,6,ink);rect(65,51,13,2,ink);box(76,50,6,4,'#5f5a66');
 ctx.restore();
 // 键盘、前爪
 box(74,65,48,10,ink);box(75,64,46,9,'#d8b6a2');
 for(let j=0;j<2;j++)for(let k=0;k<10;k++)rect(78+4*k+j,65+j*3,3,2,k==9?'#ff9062':cream)
 rect(89,71,16,1,cream);
 for(const x of [75,100]){
   const tap = !calm.matches && performance.now() < pawUntil;
   const y=57+(tap ? (x === (S.totalClicks%2 ? 75 : 100) ? 5 : -1) : work&&((x===75)?up:1-up)?3:0);
   oval(x,y,13,10,ink);oval(x+1,y+1,11,8,cream);rect(x+4,y+6,1,2,'#e28f72');rect(x+7,y+6,1,2,'#e28f72')
 }
 // 显示器
 oval(113,67,46,6,wood);box(130,57,13,11,'#c48a64');box(123,66,27,4,'#ffe0a0');
 box(116,30,42,34,'#d4865f');box(114,29,41,34,'#ffe3a6');rect(115,30,39,2,cream);
 box(117,33,35,24,'#326561');rect(119,35,31,20,'#203f46');
 rect(144,59,5,1,'#4c9479');rect(119,59,12,1,shade);
 const phosphor='#93ffb3';
 if(training){
   for(let j=0;j<4;j++)rect(122,38+j*4,4+(t+j*4)%20,2,phosphor);
 }else{
   rect(125,40,3,6,phosphor);rect(141,40,3,6,phosphor);rect(131,50,7,1,phosphor);rect(129,48,2,2,phosphor);rect(138,48,2,2,phosphor)
 }
 if(S.jobs.length)star(170,59,'#ffdf67');
 // 咖啡热气和窗上的光点
 for(let j=0;j<3;j++)rect(6+((t+j)%3),41-j*4-up,2,3,cream)
 star(45,33+up,cream);star(122,10-up,'#fffed6');
}
let sceneTick=0, pawUntil=0;
setInterval(()=>{if(!document.hidden&&!calm.matches)drawRoom(++sceneTick)},165);
