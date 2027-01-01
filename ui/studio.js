"use strict";

/* 原生像素图标。图案用同一套调色板，商店刷新时复用。 */
const colors={x:'#392e39',w:'#fffcec',y:'#ffd062',o:'#e99046',p:'#ff969b',r:'#dd5b67',g:'#62bd8c',m:'#b2f6b3',b:'#69a3dc',c:'#aaebfa',v:'#af90df',a:'#998690',s:'#d8c7b6'};
const patterns={
 phone:['..xxxxxxxxxx..','..xvvxxxxvvx..','..xxwwwwwwxx..','..xxwwwwwwxx..','..xxwppwppxx..','..xxwpppppxx..','..xxwwpppwxx..','..xxwwwpwwxx..','..xxwwwwwwxx..','..xxwwwwwwxx..','..xvvvvvvvvx..','..xvvvwwvvvx..','..xxxxxxxxxx..'],
 cup:['..xxxxxxxxx..','xxxwyyyyyyxxx','x.xwyyyyyox.x','x.xyyyyyyox.x','.xxxyyyyoxxx.','...xoyyyox...','....xxoxx....','.....xyx.....','....xxyxx....','...xyyyyox...','...xxxxxxx...'],
 store:['..xxxxxxxxxx..','..xrrwwrrwwx..','.xrrwwrrwwrrx.','.xppwwppwwppx.','xrrwwrrwwrrwwx','xrrwwrrwwrrwwx','.xxxxxxxxxxxx.','..xyyyyyyyyx..','..xcccxxwwyx..','..xcwcxxywyx..','..xcccxxwwyx..','..xyyyyxwwyx..','.xxxxxxxxxxxx.'],
 mail:['xxxxxxxxxxxxx','xwxxxxxxxxxwx','xwxwwwwwwwxwx','xwwxwwwwwxwwx','xwwwxwwwxwwwx','xwwwwxxxwwwwx','xwwwxwwwxwwwx','xwwxwwwwwxwwx','xxxxxxxxxxxxx'],
 face:['..xxx......xxx..','.xyyyxxxxxxoyyx.','.xypyyyyyyyypox.','.xyyyyywwyyyyox.','..xyyywwwwyyyx..','.xyywwwwwwwwyox.','xywwxxwwwwxxwwox','xywwxxwwwwxxwwox','xwppwwwxxwwwppwx','xwwwwwxwwxwwwwwx','.xswwwwwwwwwwsx.','..xxssssssssxx..','....xxxxxxxx....'],
 coin:['...xxxxxx...','..xyyyyyyx..','.xywwyyyoyx.','xywyooyyyoyx','xyyyxxxyyoyx','xyyyyxwyyoyx','xyyyyxwyyoyx','xyyyxxxyooyx','xoyyyyyyyoyx','.xoooooooox.','..xoooooox..','...xxxxxx...'],
 graph:['........xxxx','.......xmmmx','........xmgx','...xx..xggxx','..xmmxxggx..','.xmgggggx...','xggxxggx..xx','xgx..xx..xmx','xx....xx.xgx','...xx.xmxxgx','xx.xgxxgxxgx','xxxxxxxxxxxx'],
 gpu:['xx..............','xxxxxxxxxxxxxxx.','xxgggggggggggggx','.xgxxxxggxxxxggx','.gxxccxxxxccxxgx','.xgcxaxggcxaxggx','.xgaxcxggaxcxggx','.xgxxxxggxxxxggx','.xgggggggggggggx','.xxxxxxxxxxxxxxx','.x.xyyyyyyx.....','...xxxxxxxx.....'],
 disk:['xxxxxxxxxxx.','xbxwwwwxwbxx','xbxwwwwxwxbx','xbxwwwwwwxbx','xbxxxxxxxxbx','xbbbbbbbbbbx','xbbxxxxxxbbx','xbxwwwwwwxbx','xbxwsssswxbx','xbxwwwwwwxbx','xbxxxxxxxxbx','xxxxxxxxxxxx'],
 folder:['.xxxx.......','xyyyyxxxxxx.','xyyyyyyyyyyx','xoxxxxxxxxxx','xxwwwwwwwwwx','xyyyyyyyyyyx','xyyyyyyyyyyx','xyyyyyyyyyyx','xoooooooooox','xxxxxxxxxxxx'],
 bolt:['......xxxx..','.....xyyx...','....xyyx....','...xyyyx....','..xyyyxxxxx.','.xyyyyyyyx..','xxxxxyyyx...','....xyyx....','...xyyx.....','..xyyx......','..xxx.......'],
 keyboard:['.xxxxxxxxxxxxxxxxxx.','xwwwwwwwwwwwwwwwwwwx','xwxwxwxwxwxwxwxwxwwx','xwwwwwwwwwwwwwwwwwwx','xwwxwxwxwxwxwxwxwxwx','xwwwwwwwwwwwwwwwwwwx','xwxxwxxxxxxxxxxwxxwx','xwwwwwwwwwwwwwwwwwwx','xssssssssssssssssssx','.xxxxxxxxxxxxxxxxxx.'],
 book:['..xxxxxxxxxx','..xbcbbbbbbx','..xbcwwwwwbx','..xbcbbbbbbx','..xbcbbbbbbx','..xbcbbbbbbx','..xxxxxxxxxx','.xwwwwwwwwx.','.xxxxxxxxxxx','xggggggggggx','xxxxxxxxxxxx','xwwwwwwwwwwx','xxxxxxxxxxxx'],
 flask:['....xxxxx....','....xwwwx....','....xxwxx....','.....xwx.....','....xcwwx....','...xcwwwcx...','..xcggmmgcx..','.xcmgmmgggcx.','xcmggggggggcx','xcgggmmggggcx','.xxxxxxxxxxx.'],
 clip:['....xxxx....','...xwsswx...','.xxxssssxxx.','xoyxxxxxxoyx','xowwwwwwwwyx','xowxxxxxxwyx','xowwwwwwwwyx','xowxxxxwwwyx','xowwwwwwwwyx','xowxxxwwwwyx','xowwwwwwwwyx','xoyyyyyyyyyx','.xxxxxxxxxx.'],
 terminal:['xxxxxxxxxxxxx','xcccccccccccx','xxxxxxxxxxxxx','xxmxxxxxxxxxx','xxxmxxxxxxxxx','xxxxmxxxxxxxx','xxxmxxxxxxxxx','xxmxxxmmmmmxx','xxxxxxxxxxxxx'],
 chat:['.xxxxxxxxxxx.','xwwwwwwwwwwwx','xwwppwwwppwwx','xwppppwppppwx','xwpppppppppwx','xwwpppppppwwx','xwwwpppppwwwx','xwwwwwpwwwwwx','.xxwwxxxxxxx.','..xwx........','..xx.........'],
 headset:['....xxxxx....','...xbbbbbx...','..xbxxxxx bx..'.replace(' ',''),'.xbx.....xbx.','.xbx.....xbx.','xxx.......xxx','xbcx.....xcbx','xbbx.....xbbx','xbbx.....xbbx','.xx.......xx.','..........x..','.....xxxxx...','.....xx......'],
 game:['..xxxxxxxxxx..','.xwwwwwwwwwwx.','.xwaxwwwwpwwx.','xwwxxxwwwwwbwx','xwwwxwwwwgwwwx','xwwwwxxxxwwwwx','xwwwx....xwwwx','xssx......xssx','.xx........xx.'],
 heart:['..xxx..xxx..','.xpppxxpppx.','xpwppppppppx','xpwwpppppppx','xppppppppprx','.xppppppprx.','..xppppprx..','...xppprx...','....xprx....','.....xx.....'],
 music:['.....xxxxxxx','....xvvvvvvx','....xvvvxxxx','....xvxx..vx','....xvx...vx','....xvx.xxx','..xxxvxxvvvx','.xvvvvxxvvvx','xvvvvrx.xxx.','xvvvrx......','.xxxx.......'],
 weird:['....xxxx....','...xvvvvx...','..xvvxxvvx..','..xvx..xvx..','......xvx...','....xvvx....','...xvx......','............','...xvx......']
};
const iconCache={};
function icon(name){
 if(iconCache[name])return iconCache[name];
 const rows=patterns[name],width=Math.max(...rows.map(r=>r.length)),paths={};
 rows.forEach((r,y)=>[...r].forEach((color,x)=>{if(colors[color])paths[color]=(paths[color]||'')+'M'+x+' '+y+'h1v1h-1z'}));
 return iconCache[name]='<svg aria-hidden="true" viewBox="0 0 '+width+' '+rows.length+'" shape-rendering="crispEdges">'+Object.keys(paths).map(k=>'<path fill="'+colors[k]+'" d="'+paths[k]+'"/>').join('')+'</svg>';
}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const room=document.getElementById('room'),ctx=room.getContext('2d'),calm=matchMedia('(prefers-reduced-motion:reduce)');
let sceneTick=0,pawUntil=0;
function drawRoom(t){
 ctx.clearRect(0,0,42,32);
 const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)},paper='#fff0c8',fur='#ffcf70',s='#e69a4d',ink='#17293e',m='#88d9bf';
 let up=calm.matches?0:Math.floor(t/4)%2;
 for(let [x,y] of [[4,12],[35,5],[37,21]]){r(x-1,y,3,1,m);r(x,y-1,1,3,m)}
 ctx.save();ctx.translate(0,-up);
 for(let x of [10,25]){r(x+1,4,5,7,fur);r(x,5,7,5,fur);r(x+2,6,3,3,'#f18b6e')}
 r(14,6,14,3,fur);r(10,9,22,12,fur);r(9,12,24,8,fur);r(8,15,26,5,fur);r(19,6,4,8,paper);r(17,12,8,6,paper);r(10,16,22,5,paper);r(12,20,18,3,paper);r(13,23,16,2,s);
 for(let x of [14,26]){if(t%33===5&&!calm.matches)r(x,14,2,1,ink);else r(x,12,2,3,ink);r(x-1,16,4,1,'#fd937b')}
 r(20,15,2,1,ink);r(20,16,2,1,ink);r(18,17,2,1,ink);r(22,17,2,1,ink);
 ctx.restore();
 r(6,27,30,2,'#67859a');r(8,24,26,4,'#bad4d8');
 for(let i=0;i<8;i++)r(9+3*i,25,2,1,ink);r(16,27,10,1,ink);
 for(let x of [12,26]){let y=21+(performance.now()<pawUntil?2:(training||S.jobs.length)?(x===12?up:1-up):0);r(x-1,y,6,3,ink);r(x,y,4,3,paper)}
}
setInterval(()=>{if(!document.hidden&&!calm.matches)drawRoom(++sceneTick)},165);
