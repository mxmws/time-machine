// Botanical borders, ironwork and street furniture sit in front of the skyline.
Atlas.foreground=function(g,v,c) {
  const {ctx,width:W,h:H,edge:E,mobile,bank,rect,stroke,poly,circle,path,local,rand,halo,color,mix,spark}=g;
  const {ink,near,trim,n,light,glow,paper,deep}=c;
  const green=mix("#617641",deep,n*.84),wood=mix("#72503b",deep,.16+n*.74);
  const F=v.foliage/100, unit=mobile?.55:Math.min(1.24,W/1480);
  const dark=mix(ink,"#091526",.35);
  function leaf(size) {
    const face=mix(green,"#ced66e",rand(0,.41)*(1-.88*n));
    local(0,0,size,()=>{
      path("M0 0 Q-18 -9 -6 -27 L0 -35 Q16 -17 0 0Z",face,color(ink,.55),.76);
      path("M0 0 Q-9 -21 0 -35 Q15 -16 0 0Z",color(ink,.28));
      path("M0 3 Q-3 -17 0 -32 M-1 -8L-8 -15M-1 -12L5 -21M-1 -18L-6 -23",null,color(trim,.59),.65);
    });
  }
  function flower(rose) {
    const petals=rose?9:5;
    const pink=mix(rose?"#fff1c8":"#ffd8db",rose?"#ea8b62":"#f4829a",rand(.03,.62));
    const petal=mix(pink,deep,.39*n);
    for(let i=0;i<petals;i++){
      local(0,0,rand(.82,1.15),()=>{
        path("M0 0C-16 -5 -11 -25 0 -19C11 -26 15 -5 0 0Z",petal,color(wood,.39),.72);
        path("M0 0L-3 -11L1 -6L5 -14L1 0Z",color("#b64456",.22));
      },i*Math.PI*2/petals);
    }
    circle(0,0,4.7,"#da9044");
    for(let j=0;j<7;j++)circle(Math.cos(j)*4,Math.sin(j)*4,1.26,"#ffee97");
  }
  function branch(span) {
    const blossom=v.edges==="blossom";
    path("M-12 -6Q"+span*.46+" 17 "+span+" 106L"+span*.7+" 63 Q"+span*.4+" 27 -12 7Z",wood);
    for(let i=0;i<14+F*14;i++) {
      const t=rand(.04,1.04),a=rand(-1.6,1.42),l=rand(.34,.95);
      const x=span*t,y=22*t+84*t*t;
      local(x,y,l,()=>{
        path("M0 0Q-16 20 -4 60",null,wood,2.1);
        for(let j=0;j<4;j++)local(-7,12+j*12,rand(.72,1.3),()=>{
          if(blossom || v.edges==="roses" && j===3 && i%3===0)flower(!blossom);
          else leaf(rand(1.03,1.54));
        },(j%2?1:-1)*rand(.89,2.77));
      },a);
    }
  }
  function palm() {
    path("M-20 312Q23 158 0 0Q39 122 10 312Z",wood);
    for(let i=0;i<12;i++){
      const side=i%2?1:-1,reach=rand(65,145),drop=rand(-78,135);
      for(let j=0;j<36;j++){
        const a=j/36,x=side*a*reach,y=(drop+110)*a*a-110*a;
        const col=mix(ink,green,i*.055);
        const length=(1-a)*rand(39,70);
        poly([x,y,x+side*7,y+1,x+side*(length*.7),y+length],col);
        poly([x,y+2,x+side*6,y+1,x+side*(length*.51),y-length*.3],mix(col,trim,.17));
      }
    }
  }
  function lamp() {
    const brass=mix(ink,trim,.43);
    rect(-8,-4,16,399,dark);rect(-4,0,2,389,brass);
    for(const [w,y,h] of [[15,0,7],[12,9,10],[13,26,4],[12,230,8],[18,247,11],[22,263,7],[15,270,119]]) {
      rect(-w,y,2*w,h,dark);rect(-w,y,w*1.6,1.6,brass);
    }
    path("M-14 228Q-14 166 -34 163C-61 155 -35 129 -31 148Q-26 162 -38 153 M14 228Q14 166 34 163C61 155 35 129 31 148Q26 162 38 153",null,dark,3.8);
    halo(0,-39,135,"#ffbd55",.27+.32*n);
    poly([-15,0,-29,-71,29,-71,15,0],mix(light,paper,.32),dark,5);
    poly([-9,-1,-15,-69,0,-69,0,-1],paper);
    stroke([-7,-1,-12,-68],brass,2.8);stroke([7,-1,12,-68],brass,2.8);
    poly([-36,-69,-24,-81,-13,-86,0,-110,13,-86,24,-81,36,-69],dark);
    stroke([-33,-70,0,-75,33,-70],brass,2.2);
    circle(0,-107,5,brass);circle(0,-113,3,trim);
    halo(0,-37,55,"#fff4af",.59);
  }
  if(v.edges==="lamps") {
    local(W-E*.58,609,unit*1.27,lamp);
    local(17,bank+33,unit*.68,lamp);
  }
  if(v.edges==="wires") {
    const x=W-E*.49;
    rect(x,175,10,H-175,dark);
    for(let j=0;j<5;j++){
      const y=224+j*22;
      rect(x-32,y,75,5,dark);
      path("M"+W+" "+(y-12)+"L"+x+" "+y+" Q"+(x-115)+" "+(y+120)+" "+(x-320)+" "+(y+185+j*7),null,color(dark,.75),j===1?4:1.55);
      circle(x-26,y-3,3,trim);
    }
    local(x-12,363,unit,()=>{
      halo(-8,72,113,c.accent,.32);
      rect(-37,-6,57,195,dark);rect(-33,0,49,183,c.accent);rect(-31,2,45,179,ink);
      for(let i=0;i<4;i++) {
        const y=23+i*43;
        circle(-9,y,13,c.accent);circle(-9,y,10,deep);
        local(-9,y,.99,()=>spark(0,0,8,i%2?trim:light));
      }
      rect(-26,161,34,2,trim);
    });
  }
  if(v.edges==="palms"){
    local(W-E*.41,bank-264,unit*(.53+F*.82),palm,-.14);
    local(E*.25,bank-49,unit*.72,palm,.14);
    local(W-E*1.05,bank-75,unit*.54,palm,.13);
  }
  if(["roses","ivy","blossom"].includes(v.edges)){
    const size=unit*(.44+.68*F);
    local(-12,-19,size,()=>branch(384),-.14);
    local(W+18,-8,size,()=>{ctx.scale(-1,1);branch(265)},.09);
    local(-18,338,size*.92,()=>branch(191),.73);
    local(W+3,382,size,()=>branch(282),1.26);
  }
  if(v.edges!=="clear" && v.edges!=="wires") {
    for(let side of [-1,1]){
      const x=side<0?0:W;
      for(let i=0;i<F*93;i++){
        const a=rand(0,Math.PI*.5),distance=rand(12,267)*unit;
        const tx=x+Math.cos(a)*distance*-side,ty=H-Math.sin(a)*distance*.64;
        stroke([x,H+10,(x+tx)*.5,ty+(H-ty)*.7,tx,ty],green,1.6*unit);
        local(tx,ty,rand(.73,1.67)*unit,()=>{
          if(i%6===0&&["roses","blossom"].includes(v.edges))flower(v.edges==="roses");
          else leaf(rand(.7,1.64));
        },rand(-1.51,1.51));
      }
    }
  }
  if(v.design==="deco" || v.design==="ink") {
    // Suspended metallic arcs across the upper corners
    for(const side of [0,1]){
      ctx.save();if(side){ctx.translate(W,0);ctx.scale(-1,1)}
      ctx.scale(unit,unit);
      for(let i=0;i<3;i++){
        const d=290+i*71;
        path("M-25 16 Q"+d*.67+" "+(145-i*24)+" "+d+" -10",null,color(trim,.71),1.3);
      }
      for(const [x,y] of [[214,63],[245,49],[281,31],[333,32],[386,22]]) {
        stroke([x,y-8,x,y+13],trim,1);spark(x,y+15,6,trim);
      }
      ctx.restore();
    }
  }
};
