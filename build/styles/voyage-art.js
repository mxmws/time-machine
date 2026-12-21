// Additional painters share the small coordinate system and brushes in study/illustrations.js.
// The build inserts them inside paint(), never into the published site.
function morePaintings(){
  const ink="#342314",gold="#e1af55";
  const metal=(r)=>lin(-r,0,r,0,...brass);
  const wood=(r)=>lin(-r,0,r,0,"#37160e","#ad5123","#e4a95c","#6b2d16","#381408");
  const bead=(x,y,r,h)=>oval(x,y,r,r,rad(x-r*.36,y-r*.38,r*1.52,"#fff4c9",tint(h,1.12),h,tint(h,.42)),ink,.6);
  function polygon(n,r,fill,stroke,w=1){
    c.beginPath();
    for(let i=0;i<n;i++)c.lineTo(r*Math.sin(turn*i/n),-r*Math.cos(turn*i/n));
    c.closePath();finish(fill,stroke,w);
  }
  function rosette(r,h,n=12){
    rays(n,()=>path("M0-2Q"+r*.36+" -"+r*.5+" 0 -"+r+"Q-"+r*.36+" -"+r*.5+" 0-2",h,"#6e391b",.7));
    disk(r*.19,metal(15),ink);
  }
  function lotus(){
    frame(282,310);
    const color=p.color;
    for(const [n,r,scale] of [[15,10,1],[12,24,.82],[9,0,.62]])group(0,0,r,()=>{
      rays(n,()=>group(0,0,between(-5,5),()=>{
        shadow(4,2);
        path("M0 5C-29-28-28-79 0-131C24-65 33-36 0 5Z",
          lin(-15,-96,22,-16,tint(color,.52),color,tint(color,1.45),"#fff5cd","#d68a25"),"#d1ccdb",.9);
        shadow();
        line("M0-16Q-6-52 0-117M-5-26Q-16-58-5-93M6-20Q14-60 1-114","#fef5ed8f",1.3);
      },between(.8,1.04)));
    },scale);
    disk(29,"#ae5623");
    rays(53,()=>{
      const y=between(-42,-15);line("M0 0L0 "+y,"#ffe589",1.6);oval(0,y,2,4,"#ffcc46","#ab591a",.8);
    });disk(11,rim(11));rays(8,()=>oval(0,-6,1.6,1.6,"#864c18"));
  }
  function collar(){
    frame(500,500);
    const palette=["#2ea9ae","#135680","#d05a27","#267991","#323f72","#319fa4"];
    const start=PI*.8,end=PI*2.22;
    for(let j=0;j<6;j++){
      const radius=88+j*25,h=palette[j];
      c.beginPath();c.arc(0,0,radius,start,end);finish(null,rim(220),26);
      const n=28+j*8;
      for(let i=0;i<n;i++){
        group(0,0,(start+(end-start)*(i+.5)/n)/deg+90,()=>{
          const col=i%8===0?"#db9e42":h;
          rect(-6,-radius-11,12,22,4,lin(-6,0,6,0,tint(col,.42),col,tint(col,1.5),col,tint(col,.58)),ink,.74);
          if(!j||j===5)bead(0,-radius-13,3,"#dba04e");
          if(j===5)path("M0-225 Q-13-233 0-246 Q13-233 0-225",lin(-6,0,6,0,...brass),ink,.7);
        });
      }
    }
  }
  function tool(){
    frame(60,490);
    const brush=p.style==="brush",stylus=p.style==="brass",pencil=p.style==="pencil";
    const color=brush?"#281e19":pencil?p.color:"#c98746";
    rect(-11,-158,22,390,5,stylus?metal(11):lin(-11,0,11,0,tint(color,.42),color,tint(color,1.24),color,tint(color,.62)),ink);
    for(let i=0;i<34;i++)line("M"+between(-10,10)+" "+between(-154,136)+"v"+between(5,90),"#3b1a102f",.85);
    if(brush){
      path("M-12-153Q-30-198 8-237Q3-221 16-196Q25-175 11-153Z",lin(-20,-174,14,-190,"#211714","#65412a","#e9ce95","#926945","#2a1c17"),ink);
      path("M-6-194Q-9-220 8-237Q1-217 10-204Z","#171716");
    }else if(stylus){
      path("M-10-157L0-235L10-157",metal(10));rect(-16,198,32,39,4,metal(16));
    }else{
      path("M-11-151L2-214L11-151",lin(-9,0,10,0,"#934823","#f5d490","#ac6332"),ink);
      path("M-1-201L2-214L5-201","#292221");
      if(pencil)rect(-11,199,22,35,5,"#d66d61");
    }
    for(const [y,h] of [[-159,10],[-145,3],[163,2],[169,22],[195,5]])rect(-12,y,24,h,1,metal(12),ink,.65);
  }
  function tablet(){
    frame(312,426);
    rect(-150,-203,300,410,14,wood(170),ink,3);
    rect(-143,-197,286,395,9,null,"#d49550",3);
    rect(-125,-175,250,350,4,lin(-102,-145,33,150,"#251b1b","#663d26","#91633e","#412819"),"#351c0f",5);
    for(let j=0;j<80;j++)line("M-118 "+between(-171,171)+"h"+between(60,235),"#f3c07913",.8);
    for(let x=-85;x<=85;x+=85)bead(x,-189,5,"#c18034");
    for(let y=-147;y<=125;y+=28)for(let x=-104;x<105;x+=13){
      const shape=["M0 1L4-12L9 1M2-4H7","M1 1L6-12","M1-12L0 0H9","M0-11L4 0L10-12","M8-11H1V0H8M1-6H6","M1 1L0-11 9 0 8-12",""][Math.floor(rand()*7)];
      group(x,y,between(-5,5),()=>{line(shape,"#c8986288",2.4);c.translate(-1,-1);line(shape,"#2b1d1b",1.7);});
    }
  }
  function coins(){
    frame(232,250);
    for(const [x,y,a,s] of [[-35,-65,11,.93],[38,-37,37,.9],[-58,29,-17,1],[41,64,5,.9]])group(x,y,a,()=>{
      shadow(5,3);disk(49,rim(47),"#5d3919",2);shadow();
      disk(44,rim(44),"#ffe1a0",.9);emboss(42,52,"#ffdf94");
      rays(18,i=>text("SENATVS POPVLVSQVE"[i],0,-32,"bold 8px Georgia","#6d391e"));
      const profile="M-19 18Q-1 8-10 3C-27-14-12-28 4-23Q13-21 13-13L22-4L16-3Q21 8 10 6L20 21Z";
      path(profile,rim(26),"#5d331c",1.3);line("M8-10L14-11M11-8H13M15 1H18M1-6Q-10-10-3-1","#5a331f",1.2);
      for(let i=0;i<11;i++)oval(-11+12*Math.cos((i+3)*.33),-10+10*Math.sin((i+3)*.33),4,3,rim(12),"#71401a",.66);
    },s);
  }
  function greens(){
    frame(370,606,106,58);
    const h=p.color;
    for(let k=0;k<3;k++)group(k*50,k*125,k*13-4,()=>{
      const d="M-87-12Q125 39 21 312";
      line(d,"#321e13",7);line(d,"#997037",3);
      for(let j=0;j<17;j++){
        const t=j/18,x=-87*(1-t)**2+250*t*(1-t)+21*t*t,y=-12*(1-t)**2+78*t*(1-t)+312*t*t;
        const a=j%2?65:-65;
        leaf(x,y,108+76*t+a+between(-12,10),between(.72,1.3),h,false);
        if(k===1||j%3===0)bead(x+between(-13,10),y+9,between(4,9),p.berry||"#613634");
      }
    },1-k*.19);
  }
  function instrument(){
    frame(380,435,190,240);
    const g=rim(180);
    oval(0,-195,26,32,null,metal(26),9);
    path("M-65-147L-13-204H13L65-147Z",g,ink,2);
    disk(179,g,ink,3);disk(169,rad(-52,-68,238,"#f8d990","#c58a40","#93602f"),ink,1.7);
    disk(157,null,ink);disk(145,null,ink);disk(137,"#614226",gold,3);
    rays(180,i=>line("M0-168v"+(i%5?7:13),ink,1.1));
    rays(36,i=>text(String(i%9*10),0,-147,"11px Georgia",ink));
    c.save();disk(135,rad(-36,-55,209,"#f9d98e","#b17c42","#825020"));c.clip();
    for(let i=0;i<14;i++){
      const v=i*14;oval(0,115-v,145-i*5,120-i*7,null,"#48341f",.91);
      oval(-180+27*i,0,120,168,null,"#523a2299",.83);
    }
    shadow(3,3);
    oval(0,-31,101,101,null,ink,16);oval(0,-31,101,101,null,g,13);
    group(0,-31,0,()=>rays(36,()=>line("M0-94v-12","#4e3019",.8)));
    rays(8,()=>{
      line("M0-7Q-5-83 55-93Q28-33 0-7",g,5);
      path("M44-92L61-93L56-79Z",g,ink,.8);
    });
    shadow();c.restore();
    group(0,0,42,()=>{
      shadow(3,4);path("M-10-142L8-145L7 142L-11 145Z",metal(10),ink,1.5);shadow();
      for(let i=-136;i<=136;i+=4)line("M-9 "+i+"h"+(i%12?5:12),ink,1);
    });
    disk(17,g,ink,1.6);bead(0,0,10,"#de932e");
  }
  function folio(){
    frame(385,455);
    const h=p.color;
    rect(-177,-211,354,429,11,tint(h,.54),ink,2);
    for(let j=0;j<13;j++)rect(-172,-207+j,341,411,6,lin(-172,0,170,0,"#8d5629","#fcdb97","#ac7544","#e7c999"),"#60402a",.56);
    rect(-176,-218,349,420,9,lin(-167,-119,148,210,tint(h,.61),tint(h,1.18),h,tint(h,.5)),ink,2);
    for(let i=0;i<3;i++)rect(-161+i*7,-203+i*7,319-i*14,387-i*14,3,null,i===1?"#ffdb85":"#bc8546",i===1?2:1);
    for(const x of [-125,125])for(const y of [-168,150])group(x,y,0,()=>rosette(24,"#e3b367",8));
    group(0,-10,0,()=>{
      for(let i=0;i<2;i++)group(0,0,45*i,()=>polygon(4,112,null,"#e8c178",2));
      disk(73,null,"#e5af5d",2);rosette(68,rim(75),16);
      disk(25,tint(h,.7),gold,1.5);rosette(23,rim(30),8);
    });
    for(const y of [-121,111])rect(-185,y,366,11,4,lin(0,y,0,y+11,"#361c12","#ae6e32","#562c15"),ink,.6);
  }
  function well(){
    frame(186,190);
    const h=p.color;
    polygon(8,90,lin(-84,-27,80,40,tint(h,.47),tint(h,1.24),h,tint(h,.36)),rim(82),4);
    polygon(8,81,null,"#e4b761",1.3);
    rays(8,()=>group(0,-72,0,()=>rosette(10,"#f8d88c",6)));
    disk(55,rim(53),ink,2);disk(46,"#231a18","#b08350",1.6);disk(41,rad(12,-36,65,"#314556","#111720","#0d1119"));
    line("M-35-16Q-29-32-9-38","#d4ecfa9f",3);
  }
  function beads(){
    frame(380,690,130,50);
    const colors=[p.color,"#dd8b29","#664235","#cf512a","#fcd070",p.color];
    for(let n=0;n<3;n++)group(n*33,0,0,()=>{
      const pt=t=>[-46+106*Math.sin(t*PI)+47*Math.sin(2*PI*t),583*t];
      const count=26+n*5;
      for(let j=0;j<=count;j++){
        const [x,y]=pt(j/count),[X,Y]=pt((j+1)/count);
        line("M"+x+" "+y+"L"+X+" "+Y,"#6e3d1a",4);
        const r=between(9,12)-n*.7;
        shadow(2,2);bead(x,y,r,colors[(Math.floor(j/3)+n)%6]);shadow();
        if(j%3===0)group(x,y,-14,()=>line("M-"+r+" 1Q0-3 "+r+" 1","#ffebaeb5",1.5));
      }
    });
  }
  function basket(){
    frame(390,390);
    disk(187,"#784120");
    for(let j=0;j<21;j++){
      const r=181-j*8.6;
      rays(12*(23-j),i=>{
        const f=(Math.floor((i/(12*(23-j)))*24)+Math.floor(Math.abs(9-j)/2))%4;
        const h=j<2?"#cb955c":f===0?"#803725":f===1?"#392929":"#dfaf6c";
        rect(-2,-r,4,8,1,lin(0,-r,0,-r+8,tint(h,.65),tint(h,1.05),h,tint(h,.68)),ink,.55);
      });
    }
    disk(177,rad(-9,-7,181,"#08060c8a","#24140749","#230c0306"));
  }
  function shells(){
    frame(238,216);
    for(const [x,y,a] of [[-60,-29,32],[44,34,-52],[76,-64,51],[-38,61,72]]){
      group(x,y,a,()=>{
        shadow(4,3);
        oval(0,0,25,40,lin(-23,0,24,0,"#b48352","#fff5d5","#dfb77d","#fff7e2","#af7c4c"),"#916636");
        shadow();line("M2-36Q-8-13 2 9Q9 21 3 35","#7b4c29",5);
        for(let i=-6;i<=6;i++){
          const xx=Math.sin(i/2)*3;
          line("M"+(xx-8)+" "+i*5+"h6m4 0h6","#a37149",1.4);
          line("M"+(xx-8)+" "+(i*5+1.6)+"h6m4 0h6","#fff9e3",1.7);
        }
      });
    }
  }
  function feather(){
    frame(182,564,90,286);
    const d="M0 226Q-23 191-45 76Q-89-100 35-268Q105-110 40 95Q37 154 0 226";
    path(d,lin(-56,0,78,0,tint(p.color,.48),p.color,tint(p.color,1.18),tint(p.color,.5),p.color));
    c.save();c.clip(new Path2D(d));
    for(let i=0;i<270;i++){
      const y=230-i*1.83,x=33*((y-180)/450)**2-6;
      line("M"+x+" "+y+"q-44-44-94-138M"+x+" "+y+"q64-71 83-119",i%2?"#dcebd64d":"#081f2f47",between(.35,1.4));
    }
    c.restore();line("M-6 270Q-15-21 34-259","#302317",4);line("M-5 269Q-14-21 35-259","#cfa85b",2.5);
  }
  function mirror(){
    frame(382,382);
    disk(185,"#813618",rim(184),4);
    for(let i=0;i<4;i++){
      const r=180-i*16;
      rays(78-i*7,j=>{
        const h=j%7===0?"#b8452a":j%3===0?"#e1a84e":p.color;
        rect(-6,-r,12,15,2,lin(-6,0,6,0,tint(h,.59),tint(h,between(1,1.25)),h),ink,.9);
      });
    }
    disk(116,rim(110),ink,2);
    disk(108,lin(-79,-80,80,74,"#050f17","#25343b","#49555c","#161a23","#0c0f13","#292836"),ink,2);
    path("M-93 45Q-83-110 93-47Q-30-63-93 45","#b9dbe348");
  }
  function dish(){
    frame(382,382);
    const h=p.color,paint=p.lotus?"#123759":"#421c18";
    disk(184,rim(180),ink,2.4);
    disk(179,rad(-33,-39,230,tint(h,.64),h,tint(h,.83),tint(h,1.3)),paint,4);
    disk(170,null,paint,3);
    rays(p.lotus?32:28,()=>{
      if(p.lotus){
        path("M0-129Q-21-146 0-168Q21-146 0-129",paint,gold);
        line("M0-139V-161",gold,2);
      }else line("M-15-132V-163H9V-144H-2V-152M-15-132H15",paint,5);
    });
    disk(124,rad(14,32,158,tint(h,1.09),h,tint(h,.49)),paint,4);
    disk(110,null,paint,2);
    rosette(96,paint,p.lotus?12:8);
    disk(44,h,paint,4);rosette(36,paint,10);
    line("M-127 105A159 159 0 0 1-147-70","#fff9d63d",4.4);
  }
  function fan(){
    frame(485,400,242,325);
    const h=p.color;
    for(let i=0;i<24;i++)group(0,0,(i-11.5)*5,()=>{
      const f=i%2?1.08:.81;
      path("M0 0L-3-289H3Z",wood(3),ink,.6);
      path("M-5-101L-13-294H13L5-101Z",lin(-9,0,10,0,tint(h,f),tint(h,f+.12),tint(h,f)),tint(h,.66),.65);
      for(const y of [105,115,256,274,284])line("M-"+y*.044+" -"+y+"h"+y*.088,"#d4a654",y===274?6:1.75);
      line("M0-108V-290","#fffae650",1.1);
    });
    for(const x of [-60,60])group(0,0,x,()=>rect(-5,-298,10,315,4,wood(5),ink));
    line("M-152-228Q-56-145 145-165M-98-191Q6-233 64-210","#392424",3.5);
    for(let i=0;i<18;i++)blossom(between(-126,121),between(-211,-155),between(.18,.48),"#fed6cf");
    bead(0,0,8,"#d3913f");
  }
  function cherry(){
    frame(592,572,98,54);
    const branch=(d,w)=>{line(d,"#20141a",w);line(d,"#734133",w*.66);line(d,"#e8bf7b66",w*.19);};
    branch("M-35-20Q69 136 166 75Q234 38 415 43",16);
    branch("M-10 10Q105 156 49 296L78 410",12);
    branch("M49 288Q152 175 187 97M95 218L157 214M204 61L310 7",5);
    for(const [x,y] of [[93,90],[206,57],[312,20],[395,46],[67,189],[113,210],[62,313],[65,384],[1,62],[146,141]]){
      for(let j=0;j<4;j++)blossom(x+between(-35,35),y+between(-25,25),between(.44,1),p.color);
    }
    for(let i=0;i<21;i++)group(between(82,185),between(115,480),between(0,360),()=>oval(0,0,4,9,lin(0,0,4,7,p.color,"#fcc6bd")));
  }
  function guitar(){
    frame(435,784,224,363);
    const d="M-46-350H46L54-196C152-190 208-87 153 15C110 99 192 99 202 225C214 463-220 461-213 213C-198 78-126 82-158 15C-200-86-162-182-54-196Z";
    path(d,lin(-180,0,204,0,"#5a240f","#bd6226","#f2ac5d","#cb6d2a","#682509"),"#3b1b10",10);
    line(d,"#ffd69b",3);
    c.save();c.clip(new Path2D(d));
    for(let i=0;i<400;i++)line("M"+between(-213,213)+" -190v586","#54290e22",between(.3,1.8));
    c.restore();
    disk(91,"#30190e",gold,3);disk(85,null,"#d39643",2);
    rays(60,i=>rect(-3,-81,6,9,0,i%3?"#d8b576":"#9d3621"));
    disk(65,"#140e11","#ecb35a",2);
    rect(-47,-354,94,276,4,"#35201a",ink,3);
    for(let i=-337;i<-88;i+=26)line("M-45 "+i+"h90","#c9ac82",3);
    rect(-105,178,210,41,12,"#4c2616",ink);rect(-42,184,84,7,2,"#f7dfa1");
    for(let i=-5;i<6;i+=2){line("M"+i*7+" -350V201","#301e13ad",3);line("M"+i*7+" -350V201","#f2d394",1.6);bead(i*7,203,5,"#f3d9b2");}
  }
  function glasses(){
    frame(324,149);
    for(const s of [-1,1])group(s*74,0,0,()=>{
      const d="M-66-36Q-53-66 55-48Q72-44 61-9Q45 57-10 52Q-58 45-66-36";
      path(d,lin(-52,-49,48,66,"#201b2b","#83614f","#342239","#102536"),metal(58),8);
      path("M-49-33Q-28-47 21-40L-31 16Z","#fff2b439");
      line("M-52-30L-25 28","#e1cf9e49",2);
    },s,1);
    line("M-17-19Q0-32 17-19M-28-45H28",rim(34),6);
  }
  function juice(){
    frame(262,277);
    disk(122,rad(-12,-38,152,"#ffe273","#eb862b","#ac431c"),"#fff8dabb",6);
    disk(114,null,"#ae5623",3);
    for(let i=0;i<6;i++)group(between(-70,68),between(-69,57),between(0,70),()=>rect(-22,-21,48,48,7,"#fffee445","#fff1d063",2));
    group(-46,-69,0,()=>{
      disk(57,"#81a339","#485d22",3);disk(48,"#d3d34c","#fff2c2",5);
      rays(10,()=>{line("M0 0V-48","#fff5d6",2);oval(5,-26,1.4,6,"#fff9aa");});
    });
    line("M50 25L98-126","#fdefbb",11);for(let i=0;i<7;i++)line("M"+(47+7*i)+" "+(17-22*i)+"l12-3","#c94428",6);
    line("M-103 59Q-79 101-26 113","#fffada",4);
  }
  function cassette(){
    frame(357,238);
    rect(-170,-105,340,218,14,"#111823","#131018",3);
    rect(-170,-109,340,214,14,lin(-130,-109,123,110,"#787489","#3d404f","#232438","#44434b"),"#9a9ca5",2);
    rect(-152,-92,304,152,8,"#f7e1bc",ink,2);
    for(let i=0;i<5;i++)rect(-152,5+i*10,304,10,1,["#fdbe4e","#df7149","#ea3e6c","#854993","#343558"][i]);
    rect(-114,-31,228,70,30,"#171727","#a78b6a",3);
    for(const s of [-1,1])group(s*79,4,0,()=>{
      disk(21,"#efebdc","#b5a68f",3);disk(16,"#121c27");
      rays(6,()=>rect(-3,-17,6,6,1,"#e8dcc5"));
    });
    text("SIDE  A", -118,-68,"bold 12px Arial","#393644");text("90",122,-61,"bold 25px Arial","#332b3d");
    text("N Y C   /   8 5",-6,-56,"italic bold 23px Georgia","#243447");
    line("M-91-49H97","#363041",1.3);
    path("M-118 105L-99 69H99L118 105Z","#3f4456","#16141d",3);
    for(const x of [-76,76])oval(x,91,9,9,"#13141c");
    for(const x of [-159,159])for(const y of [-96,91])bead(x,y,5,"#a4a8ba");
  }
  function cans(){
    frame(378,613,186,171);
    const h=p.color;
    line("M-134 78Q-202-167 0-151Q204-145 139 78","#171723",34);
    line("M-135 76Q-207-165 0-151Q207-146 140 76","#535361",7);
    line("M-128-53Q-91-156 0-140Q102-136 130-47","#181625",28);
    line("M128 81C165 367-148 124-100 327Q-60 440 187 354","#181520",8);
    line("M128 81C165 367-148 124-100 327Q-60 440 187 354","#807c87",1.7);
    for(const s of [-1,1])group(s*112,81,-s*22,()=>{
      oval(0,0,59,86,rad(-20,-34,113,tint(h,1.35),h,tint(h,.53)),tint(h,.6),3);
      oval(s*15,0,41,70,lin(-33,0,48,0,"#111324","#5d6576","#1c2030","#161321"),"#181723",4);
      oval(s*15,0,30,57,"#252630","#959eaa",2);
      for(let j=-5;j<=5;j++)line("M"+(s*15-15)+" "+8*j+"h30","#121323",4);
    });
  }
  function phone(){
    frame(212,417);
    rect(-102,-204,204,408,32,"#111420","#a0abb5",4);
    rect(-94,-195,188,390,27,lin(-10,-190,20,180,"#4882a5","#f7d8b8","#6ca5ad","#103c5b"));
    oval(18,9,32,32,"#fff4c2");
    for(let i=0;i<11;i++)path("M-94 "+(30+10*i)+"q70 40 122-1q33-27 66-16v53h-188Z",i%3===0?"#88c4c6":"#317b85","#bbe6e160",2);
    for(const x of [-58,58])oval(x,153,16,16,"#0e243976");
    rect(-32,-187,64,16,8,"#0c1220");rect(-35,181,70,4,2,"#f8f2ed");
    text("SYDNEY",0,-125,"bold 12px Arial","#f5f8ee");
    text("08:26",0,-71,"52px Arial","#fffdf7");
  }
  function espresso(){
    frame(369,369);
    disk(180,rad(30,18,215,"#2c484d","#597e80","#b3ccc2","#51868b"),"#e4e6d9",2.5);
    disk(150,null,"#325869",1.4);
    shadow(9,9);
    oval(-123,0,48,27,null,"#c6c6b6",19);shadow();
    oval(-123,-4,45,24,null,"#fff8e4",15);
    shadow(10,9);disk(114,rad(7,9,123,"#c59156","#fae8c0","#fcf6e8"),"#eff8f5",3);
    shadow();disk(103,rad(-18,-29,137,"#c78745","#ab5b26","#ecd09b","#78391d"),"#efcfaf",2);
    for(let i=0;i<8;i++){
      const y=49-i*12,r=76-i*6;
      for(const s of [-1,1])group(0,y,0,()=>{
        path("M0 0Q"+r+" 15 "+r+" -41Q"+(r-15)+"-9 1-13","#fff0d0");
      },s,1);
    }
    path("M0-41C-45-83-13-86 0-76C23-92 32-62 0-41L4 76H-2Z","#fff8e6");
    rays(66,()=>oval(0,between(95,102),1.6,1.2,"#69341196","#f9d6899c",.7));
  }
  return {lotus,collar,tool,tablet,coins,greens,instrument,folio,well,beads,basket,shells,feather,mirror,dish,fan,cherry,guitar,glasses,juice,cassette,cans,phone,espresso};
}
