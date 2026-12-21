// Small studio of independent high-resolution Canvas illustrations. No downloaded artwork.
const StudyArt=(()=>{
  const PI=Math.PI, turn=PI*2, deg=PI/180;
  const brass=["#592911","#a55d28","#ffdd8e","#fff1b7","#c58639","#7b451e","#da9c46","#ffdf97","#925322"];
  function random(seed){
    let s=seed|0;
    return ()=> (s=Math.imul(s,1664525)+1013904223>>>0)/4294967296;
  }
  function tint(hex,f){
    const c=parseInt(hex.slice(1),16);
    return "rgb("+[c>>16,(c>>8)&255,c&255].map(n=>Math.round(f<=1?n*f:n+(255-n)*(f-1))).join(",")+")";
  }
  function paint(kind,p,seed,place,year) {
    const rand=random(seed), between=(a,b)=>a+rand()*(b-a);
    const canvas=document.createElement("canvas");
    const density=kind==="spray"?1.5:2;
    let c;
    function frame(w,h,x=w/2,y=h/2) {
      canvas.width=w*density; canvas.height=h*density;
      canvas.dataset.width=w;canvas.dataset.height=h;canvas.dataset.ox=x;canvas.dataset.oy=y;
      c=canvas.getContext("2d",{willReadFrequently:true});
      c.scale(density,density);c.translate(x,y);
      c.lineCap=c.lineJoin="round";
    }
    function group(x,y,angle,fn,s=1,t=s){
      c.save();c.translate(x,y);c.rotate(angle*deg);c.scale(s,t);fn();c.restore();
    }
    function gradient(g,colors){
      colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
    }
    const lin=(x,y,X,Y,...colors)=>gradient(c.createLinearGradient(x,y,X,Y),colors);
    const rad=(x,y,r,...colors)=>gradient(c.createRadialGradient(x,y,0,x,y,r),colors);
    function finish(fill,stroke,w=1){
      if(fill){c.fillStyle=fill;c.fill();}
      if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke();}
    }
    function path(d,fill,stroke,w=1){
      const shape=new Path2D(d);
      if(fill){c.fillStyle=fill;c.fill(shape);}
      if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(shape);}
    }
    const line=(d,stroke,w)=>path(d,null,stroke,w);
    function oval(x,y,a,b,fill,stroke,w=1){ c.beginPath();c.ellipse(x,y,a,b,0,0,turn);finish(fill,stroke,w); }
    const disk=(r,fill,stroke,w)=>oval(0,0,r,r,fill,stroke,w);
    function rect(x,y,a,b,r,fill,stroke,w=1){
      c.beginPath();c.roundRect(x,y,a,b,r);finish(fill,stroke,w);
    }
    function text(txt,x,y,font,color,maxWidth=canvas.width){
      c.font=font;c.fillStyle=color;c.textAlign="center";c.fillText(txt,x,y,maxWidth);
    }
    function shadow(blur=0,y=0,ink="#080b13aa"){
      c.shadowColor=blur?ink:"transparent";c.shadowOffsetY=y*density;c.shadowBlur=blur*density;
    }
    function rays(n,fn){
      for(let i=0;i<n;i++)group(0,0,360*i/n,()=>fn(i));
    }
    function rim(r,colors=brass){
      return lin(-r*.76,-r*.78,r*.67,r*.69,...colors);
    }
    function emboss(r,n,metal){
      rays(n,()=>{oval(0,-r,1.3,1.7,"#502b14");oval(-.26,-r-.6,1.1,1.1,metal);});
    }
    function blossom(x,y,s,color) {
      group(x,y,between(-180,180),()=>{
        const n=Math.floor(between(5,9));
        shadow(4,4);
        rays(n,()=>oval(0,-14,8,15,tint(color,.8)));
        shadow();
        rays(n,()=>group(0,0,between(-8,8),()=>{
          const base=tint(color,between(.7,.9)), lit=tint(color,between(1,1.44));
          path("M0-1C-5-8-16-26-5-31Q-1-33 0-30Q5-33 8-27C13-19 6-7 0-1",
            lin(-9,-12,8,-17,base,lit,color,base,lit),"#f9dfbb72",.65);
          line("M0-3Q2-21-3-28M1-7Q6-19 5-24M-1-8Q-6-20-6-24","#62441b38",.7);
          line("M-3-8Q-7-19-3-26","#ffffed86",.85);
        },between(.83,1.2),between(.82,1.13)));
        disk(7,rad(-2,-3,10,"#ffd573","#9f4e12","#5d3517"));
        rays(17,()=>{const l=between(7,11);line("M0 0V-"+l,"#ffcc6d",.6);oval(0,-l,1.15,1.6,"#ffca54","#8c481e",.38);});
        rays(9,()=>oval(0,-4,1.25,1.35,"#ffe097"));
      },s,s*between(.7,1));
    }
    function leaf(x,y,ang,s,color,lobed) {
      group(x,y,ang,()=>{
        const edge=lobed?"M0 0C-8 9-27 4-36-14Q-39-22-49-24Q-36-24-30-31Q-36-49-30-55C-14-55-12-73 1-97Q9-79 14-69Q19-57 37-54Q28-49 32-35Q35-24 47-24Q43-11 20-8Q12 4 0 0Z":
          "M0 0Q-21-16-18-43Q-16-66 3-89C11-62 26-40 16-22Q10-6 0 0Z";
        const a=tint(color,between(.56,1.09)),b=tint(color,between(1.09,1.36));
        shadow(5,4);
        path(edge,lin(-30,-25,27,-62,b,a,tint(color,.46),color,b),tint(color,.56),1.2);
        shadow();
        c.save();c.clip(new Path2D(edge));
        path("M0 0Q-4-38 2-98L-55-80L-55 10Z","#d9ce7824");
        for(let i=0;i<78;i++)oval(between(-33,33),between(-86,0),between(.5,2.1),between(.3,1.8),i%2?"#f7dd981f":"#000d101e");
        const ribs=lobed?"M0 2Q-4-30 1-97M0 1Q-9-24-31-54M1 1Q9-24 37-54M0 1Q-18-17-44-24M0 1Q25-20 47-24":"M0 3Q-3-41 3-87";
        line(ribs,"#202d1f6b",3);line(ribs,"#d1cd84ad",1.24);
        for(let i=1;i<7;i++){
          const y=-i*11;
          line("M-1 "+y+"q8-10 19-17M-1 "+y+"q-10-9-18-21","#e6dc9960",.82);
        }
        c.restore();
        line("M-1 0Q-3-11-2-29","#eada99a8",1.3);
      },s*between(.8,1.13),s);
    }
    function spray(){
      frame(740,846,155,145);
      const blooms=[];
      // A cubic stem with alternating stems growing from its tangent.
      function stem(a,b,d,e,n,scale,ivy=true){
        const curve="M"+a+"C"+b+" "+d+" "+e;
        shadow(4,3);
        line(curve,"#19221a",6*scale);shadow();
        line(curve,"#86723f",3.3*scale);line(curve,"#c0a060",.9*scale);
        for(let i=0;i<n;i++){
          const t=(i+between(.1,.8))/n,v=1-t;
          const [x,y]=[0,1].map(k=>a[k]*v**3+3*b[k]*v*v*t+3*d[k]*v*t*t+e[k]*t**3);
          const [dx,dy]=[0,1].map(k=>(b[k]-a[k])*v*v+2*(d[k]-b[k])*v*t+(e[k]-d[k])*t*t);
          const side=i%2?1:-1, angle=Math.atan2(dy,dx)/deg+90+side*between(38,88);
          const s=scale*(1.12-.5*t)*between(.71,1.1);
          const X=x+Math.sin(angle*deg)*s*25,Y=y-Math.cos(angle*deg)*s*25;
          line("M"+x+" "+y+"Q"+(x+6)+" "+Y+" "+X+" "+Y,"#9f8446",1.9*s);
          leaf(X,Y,angle,s,p.leaves,ivy);
          // Consume the same random samples at every density to leave the branches in place.
          if(i%3===0) blooms.push([x+side*between(1,18),y+between(-6,13),s*between(.65,1.28),rand()]);
          if(i%4===0){
            for(let j=0;j<4;j++){
              const xx=x+between(-26,22),yy=y+between(-26,22);
              line("M"+x+" "+y+"L"+xx+" "+yy,"#b49555",1);
              oval(xx,yy,4.2,4.4,rad(xx-1.6,yy-2,6,"#fff3b7","#d39537","#6e391c"));
            }
          }
        }
      }
      stem([-24,-51],[133,93],[274,-33],[429,28],17,.79);
      stem([-45,118],[185,42],[196,166],[371,44],13,.6,false);
      stem([-20,-30],[38,194],[110,200],[14,480],19,1.04);
      stem([-44,302],[30,330],[154,307],[152,453],12,.66,false);
      stem([-34,340],[95,442],[-18,545],[45,595],12,.77);
      stem([-53,272],[10,230],[148,283],[181,133],12,.78);
      for(const [x,y,s,chance] of blooms){
        if(chance>=p.flowers/100)continue;
        blossom(x,y,s,rand()<.72?p.petals:"#f4e4bc");
      }
      // A handful of loose petals and flecks of pollen in the gaps.
      for(let i=0;i<31;i++){
        const side=i%2, x=side?between(121,205):between(214,455),y=side?between(180,566):between(28,114);
        if(i%4===0&&p.flowers>28)group(x,y,between(0,360),()=>{
          shadow(2,2);
          path("M0 0Q-8-12-3-18Q5-21 5-14Q6-9 0 0",lin(-4,0,6,-2,tint(p.petals,.58),p.petals,tint(p.petals,1.32)));
          shadow();
        },between(.51,1.12));
        else oval(x,y,1.2,1.2,"#f1c368a8");
      }
    }

    function tea(){
      frame(416,416);
      const h=p.glaze, gold=rim(192);
      const porcelain=lin(-170,-95,179,128,tint(h,.44),tint(h,1.32),h,tint(h,.54),tint(h,.92));
      // Fluted porcelain, hand gilded along the rim.
      c.beginPath();
      for(let i=0;i<720;i++){
        const a=i/720*turn,r=192+2.6*Math.sin(a*24);
        c.lineTo(Math.cos(a)*r,Math.sin(a)*r);
      }
      c.closePath();finish(porcelain,gold,5);
      disk(184,null,"#ead398",1.3);
      disk(177,null,gold,2.4);
      rays(36,()=> {
        const foil=lin(-9,-171,8,-148,"#fff3b9","#ac7027","#ffe3a1");
        line("M-15-160Q-9-168 0-160Q8-152 15-160",foil,1.65);
        path("M0-160Q-3-171 10-172Q6-163 0-160M0-160Q1-152-9-149Q-9-157 0-160",foil);
        oval(-11,-170,1.8,1.8,foil);
      });
      disk(144,rad(2,7,152,"#101a23","#17232f",tint(h,.66),h),gold,1.6);
      shadow(16,12,"#09101bd9");
      // The cup handle points to the lower left.
      group(0,0,-13,()=>{
        const handle="M-94 24C-119 39-175 5-177-14C-181-45-124-41-102-24";
        line(handle,"#583c23",21);shadow();
        line(handle,lin(-177,-15,-110,7,tint(h,.75),tint(h,1.5),h,tint(h,.55)),18);
        line(handle,lin(-170,-38,-113,23,...brass),6);
        line(handle,"#fff2bd99",1.6);
      });
      shadow(11,10);
      disk(118,lin(-90,-65,60,130,tint(h,.58),tint(h,1.65),tint(h,1.3),tint(h,.4)),rim(116),4);
      shadow();disk(112,rad(10,13,123,"#fffbe0","#fff5d5","#dfc393","#a28b67"),"#fff3dd",3);
      const brew=p.drink==="Tea"?["#321308","#5f2106","#903809","#cf7016","#873a06"]:["#1b0d0a","#2f140c","#43200e","#693817","#492106"];
      disk(102,rad(-17,-18,135,...brew),"#ad7731",2);
      disk(100,null,"#ffc25c75",1.7);
      rays(83,i=>{
        const r=between(93,99),w=between(.3,2.5);
        if(i%13>4)oval(0,-r,w,w,"#59230598","#ffdc90aa",.7);
      });
      line("M-96 15Q-94 65-42 85","#ffc779a0",2.4);
      path("M-95 4A94 94 0 0 1-56-78L-38-48L-64 4ZM-53-80A94 94 0 0 1 4-95L0-69L-34-51Z","#ffecbd47");
      line("M-85-59Q-68-87-42-92","#fff4da",2.5);
      path("M60 77Q97 48 97 0Q91 62 60 77","#edbf68af");
    }

    function watch(){
      frame(490,568,276,425);
      const r=rim(120),ivory=p.face;
      // Linked chain, bow and winding crown.
      for(let i=0;i<49;i++){
        const t=i/48,x=-210*t+55*Math.sin(5.3*t),y=-165-227*t+48*Math.sin(6*t);
        group(x,y,Math.atan2(-227+288*Math.cos(6*t),-210+291*Math.cos(5.3*t))/deg,()=>{
          oval(0,0,9,i%2?3.2:5.7,null,"#412915",4.6);
          oval(0,0,9,i%2?3.2:5.7,null,lin(-6,-3,6,3,...brass),3.2);
        });
      }
      oval(0,-140,28,30,null,"#4f2c12",11);
      oval(0,-140,28,30,null,lin(-28,-166,28,-114,...brass),8);
      oval(0,-140,26,28,null,"#f8ce81ab",1.3);
      rect(-12,-144,24,34,4,lin(-10,0,10,0,...brass));
      rect(-17,-147,34,20,7,lin(-19,0,18,0,...brass),"#4c2917",1.4);
      for(let i=-6;i<=6;i++)line("M"+i*2.35+" -146v17","#482910a3",.96);
      disk(126,r,"#50311c",2.8);
      disk(121,lin(-30,-113,36,117,...brass),"#693f1f",1.8);
      disk(117,r,"#fbd991",1.2);
      emboss(114,164,"#ffe7a0");
      disk(110,r,"#542d14",1.7);
      disk(103,rad(-13,-20,119,tint(ivory,1.5),ivory,tint(ivory,.94),tint(ivory,.68)),"#623a1e",2.6);
      const ink="#342517";
      disk(96,null,ink,.86);disk(89,null,ink,.64);
      rays(120,i=>line("M0-96v"+(i%10===0?10:i%2===0?7:3.5),ink,i%10===0?2.45:.73));
      rays(12,i=>text(["XII","I","II","III","IV","V","VI","VII","VIII","IX","X","XI"][i],0,-65,"bold 20px Georgia",ink));
      disk(58,null,"#866537",.72);disk(56,null,"#866537",.7);
      text("✦",0,-36,"14px Georgia","#906424");
      text(place.split("").join(" "),0,-25,"8px Georgia",ink);
      group(0,36,0,()=>{
        disk(21,rad(-6,-5,25,"#fff5ce","#cba568"),"#7f5a34");
        disk(18,null,"#7f5a34");
        rays(30,i=>line("M0-18v"+(i%5===0?4:2),ink,.66));
        line("M-10 12L4-5","#6d341b",1.6);disk(2,"#75461e");
      });
      for(const [a,s] of [[p.hour*30+6,.75],[64,1]]) group(0,0,a,()=>{
        shadow(1.7,1);
        path("M0 16L-2 0L-1-37Q-11-46-2-53L0-87L2-53Q11-46 1-37L2 0Z","#162128");
        shadow();oval(0,-45,2.9,4.4,ivory);
      },1,s);
      disk(6,r,"#683a16",1.3);disk(2,ink);
      path("M-99-6A100 100 0 0 1 44-89Q-69-48-99-6","#ffffef2a");
      line("M-90-43Q-75-73-54-82","#fff5d1b3",1.65);
    }
    function pen(){
      frame(64,458);
      const lacquer=lin(-21,0,22,0,tint(p.color,.28),p.color,tint(p.color,1.34),tint(p.color,.77),tint(p.color,.44),tint(p.color,.25),p.color);
      const metal=lin(-20,0,20,0,...brass);
      path("M0-224L18-167Q9-147 14-137H-14Q-11-150-18-167Z",metal,"#512f1b");
      line("M0-224V-181","#3b2312",1.25);
      oval(0,-182,2.7,3.8,"#352113");
      line("M-11-173L0-149L11-173M-11-180L0-155L11-180M0-161L-4-168L0-175L4-168Z","#865221",.88);
      const body="M-17-138Q-12-114-21-66L-22 136Q-20 216-13 220Q0 225 13 220Q20 216 22 136L21-66Q12-114 17-138Z";
      path(body,lacquer,"#18151a",1.4);
      c.save();c.clip(new Path2D(body));
      for(let i=0;i<180;i++){
        group(between(-20,20),between(-136,218),between(14,49),()=>oval(0,0,between(.3,1.5),between(.5,6),i%2?"#fff0c51f":"#000d1a42"));
      }
      line("M-8-50V177","#ffffff40",1.7);c.restore();
      for(const [y,h,w] of [[-139,8,18],[-79,3,20],[-71,14,22],[-52,2,22],[113,3,23],[119,18,23],[141,3,22],[205,5,17]]){
        rect(-w,y,2*w,h,1.5,metal,"#482916",.7);
      }
      for(let i=-4;i<=4;i++)line("M"+(i*5)+" 128l2-5 2 5-2 5Z","#692f1799",.9);
    }

    function stationery(){
      frame(360,270);
      const ink="#5b3e2f", h=p.paper;
      const paper=lin(-161,-49,159,62,tint(h,.83),h,tint(h,1.12),h,tint(h,.91));
      rect(-171,-124,342,248,2,paper,"#966134",2);
      rect(-165,-118,330,236,1,null,"#977748",.66);
      rect(-162,-115,324,230,1,null,"#977748",1.3);
      if(p.style==="Music"){
        text("N O C T U R N E",0,-83,"bold 20px Georgia",ink);
        text(place+"   ·   "+year,0,-66,"9px Georgia",ink);
        for(let i=0;i<4;i++)group(-148,-47+40*i,0,()=>{
          for(let j=0;j<5;j++)line("M0 "+(j*5)+"h296",ink,.7);
          for(let j=0;j<4;j++)line("M"+(j*74)+" 0v20",ink,1.1);
          for(let j=0;j<24;j++){
            const x=j*12+6, y=2.5*Math.floor(between(-1,10));
            oval(x,y,3.8,2.55,ink);line("M"+(x+3.1)+" "+y+"v-16",ink,1);
          }
        });
      }else{
        if(p.style==="Envelope"){
          for(let i=-9;i<10;i++){
            for(const y of [-121,111])path("M"+(i*17-6)+" "+y+"h10l4 10h-10Z",i%2?"#92362d":"#2e4960");
          }
          path("M-157 105L0-10L157 105","#956f3726","#87664490",1.4);
          path("M-163-108L-9 12Q0 21 9 12L163-108",paper,"#684b35a9",1.6);
          line("M-156-109L0 8L156-109","#b49a67",1);
        }else{
          // Vary the joins, loops and letter spacing along each line of cursive.
          line("M-136-106V106","#b2624d6e",.85);
          text(place+"   •   "+year,-74,-90,"italic 13px Georgia",ink);
          for(let j=0;j<8;j++){
            let x=-129,y=-65+j*22;
            while(x<(j<2?28:133)){
              const count=Math.floor(between(3,10));
              for(let i=0;i<count && x<142;i++){
                const strokes=["M0 0Q11-18 5-15Q-2-2 2 0Q4 0 7-4","M0-1Q8-8 7-5Q3 3 2-1Q0-4 8-7L5 0L9-2","M-1 0Q8-6 4-6Q-2-4 1-1T9-3","M0-2L3-6L2-1Q9-11 7-4Q4 1 9-2","M0-1L5-6Q1 8-2 8T7-2","M0-1Q4-8 8-6L6-2Q4 1 9-2"];
                const w=between(.52,.96);
                group(x,y+between(-.7,.7),between(-8,7),()=>line(strokes[Math.floor(rand()*strokes.length)],"#473427bb",1.14),w,between(.67,1.07));
                x+=7*w;
              }
              x+=9;
            }
          }
        }
        group(99,-68,8,()=>{
          const ink="#473a34bf";
          disk(33,null,ink,1.7);disk(29,null,ink,.93);
          text(place.split("").join(" "),0,-12,"bold 8px Georgia",ink);
          text(year,0,5,"14px Georgia",ink);
          line("M-30-8H30M-30 9H30",ink,1.1);
          text("✦",0,23,"13px Georgia",ink);
          for(let i=0;i<4;i++)line("M-79 "+(i*5-7)+"q12-8 22 0t22 0",ink,1.15);
        });
      }
    }
    function ticket(){
      frame(248,112);
      rect(-120,-50,240,100,2,"#e8c895");
      rect(-116,-46,232,92,2,null,p.color,3);
      rect(-110,-40,220,80,2,null,p.color,1.4);
      line("M-72-40V40M70-40V40M-70 20H70",p.color,1.7);
      text("E X P R E S S",0,-22,"bold 11px Georgia",p.color);
      text(place,0,10,"bold 23px Georgia",p.color,132);
      text(year,0,34,"bold 13px Georgia",p.color);
      for(const x of [-92,90])group(x,0,90,()=>text("Nº "+(seed%8900+1002),0,6,"bold 14px Georgia",p.color));
    }
    function seal(){
      frame(124,124);
      const h=p.color;
      c.beginPath();
      for(let i=0;i<100;i++){
        const a=i/100*turn,r=48+4*Math.sin(a*5)+3*Math.cos(a*3)+1.2*Math.cos(a*12);
        c.lineTo(r*Math.cos(a),r*Math.sin(a));
      }
      c.closePath();
      finish(lin(-45,-39,28,44,tint(h,.64),tint(h,1.44),h,tint(h,.65)),tint(h,.43),2);
      disk(39,tint(h,.47),tint(h,.65),3);
      group(1,2,0,()=>{
        disk(36,rad(-9,-12,56,tint(h,1.2),h,tint(h,.61)),tint(h,1.27),1.7);
        disk(31,null,tint(h,.52),2);
        rays(8,()=>path("M0-3Q-12-17 0-27Q12-17 0-3",tint(h,.83),tint(h,1.2),1.5));
        disk(7,tint(h,1.08),tint(h,.59),1.4);
      });
    }
    function record(){
      frame(446,446);
      const shine=c.createConicGradient(.1,0,0);
      gradient(shine,["#11131e","#35363c","#999181","#28292b","#10131a","#171922","#222530","#5c6060","#252933","#0b0d13","#11131e"]);
      disk(218,shine,"#06070a",5);
      for(let i=66;i<216;i+=1.46)disk(i,null,i%39<3?"#080808db":"#00000085",.76);
      disk(65,p.color,"#1d1513",4);
      disk(61,null,"#f1cb85",2.5);disk(56,null,"#f1cb85",.72);
      rays(22,()=>oval(0,-52,1,1,"#ecca8b"));
      text("♫",0,-27,"20px Georgia","#f6d69a");
      text("N O C T U R N E",0,-11,"bold 9px Georgia","#f6d69a");
      text(place,0,23,"bold 13px Georgia","#f6d69a");
      text(year,0,37,"9px Georgia","#f6d69a");disk(5,"#0a1119","#d59c62");
    }
    const artists={spray,tea,watch,pen,stationery,ticket,seal,record};
    artists[kind]();
    // Fine irregularities in every finish prevent large flat areas, even on a retina display.
    const pixels=c.getImageData(0,0,canvas.width,canvas.height), data=pixels.data;
    const strength=kind==="spray"?22:kind==="stationery"?17:11;
    for(let i=0;i<data.length;i+=4) if(data[i+3]){
      const f=(rand()-.5)*strength;
      data[i]+=f;data[i+1]+=f;data[i+2]+=f;
    }
    c.putImageData(pixels,0,0);
    return canvas;
  }
  return {paint,random};
})();
