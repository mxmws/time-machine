// Small ink illustrations in local coordinates. The painter supplies the
// time of day, light, stroke colours and scale. Each drawing sits on y=0.
Atlas.landmarks = (() => {
  function lattice(g, red=false) {
    const {rect,poly,stroke,circle,light,ink,shine,path,mix}=g;
    const steel=red?"#eb5d49":ink, trim=red?"#fff1c8":shine;
    const width=t=>7+74*t**3.25;
    for(const side of [-1,1]) {
      const px=(i,a)=>side*(width(i/32)-a*(4+17*(i/32)**2));
      for(let i=1;i<=32;i++) {
        const y=-390+12*i, a=red && Math.floor(i/4)%2===0 ? trim:steel;
        for(const j of [0,1]) {
          stroke([px(i-1,j),y-12,px(i,j),y],a,3.8);
          stroke([px(i-1,j),y-12,px(i,1-j),y],a,1.3);
        }
        stroke([px(i,0),y,px(i,1),y],a,1.7);
        if (i<26) stroke([px(i,1),y,px(i-1,1)*-1,y-12],steel,1.25);
        if(i%2===0) circle(px(i,0),y,1.5,light);
      }
    }
    path("M-68 0Q0-116 68 0L53-34Q0-101-53-34Z",steel);
    for (const x of [-70,70])rect(x-14,-6,28,7,steel);
    for(const [w,y,h] of [[15,-381,10],[37,-145,11],[61,-69,12]]) {
      rect(-w,y,2*w,h,steel); rect(-w-3,y-2,2*w+6,3,steel);
      rect(-w,y+2,2*w,1.3,trim);
      for(let x=-w+2;x<w;x+=5)rect(x,y+5,2.1,3,light);
    }
    poly([-11,-384,0,-396,11,-384],steel);
    stroke([0,-421,0,-388],steel,2.6);
    if(red) {
      for(let i=0;i<6;i++)rect(-2,-422+5*i,4,4,i%2?steel:trim);
      rect(-22,-284,44,21,steel);rect(-20,-281,40,11,ink);
      for(let i=-17;i<18;i+=5)rect(i,-279,3,7,trim);
      rect(-40,-154,80,5,trim);
    }
    circle(0,-422,2.6,light);
  }
  function pagoda(g) {
    const {rect,stroke,path,ink,light,shine,mix,circle}=g;
    const lacquer=mix(ink,"#b43826",.57);
    stroke([0,-367,0,-288],ink,3);
    for(let i=0;i<10;i++)rect(-2-i*.57,-357+i*4.4,4+i*1.14,2.4,ink);
    circle(0,-369,3.4,shine);
    for(let i=4;i>=0;i--){
      const w=103-i*8,y=-i*60,a=w*.54;
      rect(-a,y-65,2*a,65,lacquer);
      rect(-a,y-48,2*a,29,ink);
      for(let j=0;j<7;j++){
        const x=-a+j*a*2/7;
        rect(x+2,y-35,a*.21,24,light);rect(x,y-45,3,43,lacquer);
        rect(x+6,y-35,1.4,25,lacquer);
      }
      rect(-a,y-21,a*2,2,lacquer);
      rect(-a-8,y-10,2*a+16,10,ink);
      rect(-a-8,y-11,2*a+16,2,shine);
      for(let x=-a-5;x<a+7;x+=8)rect(x,y-15,2,9,lacquer);
      path("M"+(-w)+" "+(y-62)+" q"+(w*.61)+" 6 "+w+" -31 q"+(w*.39)+" 37 "+w+" 31 q"+(-w*.1)+" 24 "+(-w)+" 24 q"+(-w*.9)+" 0 "+(-w)+" -24",ink);
      path("M"+(-w)+" "+(y-60)+" q"+w+" 23 "+w*2+" 0",null,shine,2.3);
      rect(-a-4,y-42,2*a+8,4,lacquer);
    }
  }
  function clock(g) {
    const {rect,poly,stroke,ink,light,shine,mix,circle}=g;
    const stone=mix(ink,shine,.27);
    rect(-39,-257,78,257,ink);
    for(let i=-32;i<36;i+=9) {
      rect(i,-159,3,159,stone);
      for(let j=-150;j<0;j+=28)rect(i+4,j,2,14,shine);
    }
    for (const y of [-245,-175,-166,-112,-56]) {
      rect(-45,y,90,7,ink); rect(-44,y,88,2,shine);
    }
    for(const x of [-39,39]){
      rect(x-4,-260,8,260,stone);
      poly([x-6,-250,x,-291,x+6,-250],ink);
      rect(x,-298,1.7,30,ink);
    }
    poly([-40,-257,-16,-302,16,-302,40,-257],ink);
    for(let x=-15;x<=16;x+=5)stroke([x,-302,x*2,-257],stone,1.5);
    rect(-19,-326,38,25,ink);
    for(let x=-15;x<16;x+=6)rect(x,-322,2.2,15,light);
    poly([-24,-327,0,-383,24,-327],ink);
    stroke([0,-402,0,-370],ink,2.3);circle(0,-389,3,shine);
    circle(0,-211,32,shine);circle(0,-211,30,ink);circle(0,-211,27,light);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6,x=Math.sin(a),y=Math.cos(a);
      stroke([20*x,-211+20*y,26*x,-211+26*y],ink,1.65);
    }
    stroke([-14,-221,0,-211,18,-225],ink,2.7);circle(0,-211,2.9,ink);
  }
  function pyramids(g) {
    const {poly,stroke,ink,shine,mix}=g;
    for(const [x,h,f] of [[78,112,.5],[-68,139,.37],[8,195,.21]]){
      const rock=mix(shine,ink,f);
      poly([x-h*1.02,0,x,-h,x+h*.96,0],rock);
      poly([x+h*.32,0,x,-h,x+h*.96,0],mix(rock,ink,.5));
      poly([x-h*.12,-h*.88,x,-h,x+h*.035,-h*.88],shine);
      for(let j=1;j<24;j++) {
        const y=-h+h*j/24;
        stroke([x-h*j/24,y,x+h*j/78,y],mix(rock,ink,.1),1.3);
      }
    }
  }
  function gate(g) {
    const {rect,poly,stroke,path,ink,shine,mix,circle}=g;
    const face=mix(ink,shine,.44),shadow=mix(ink,shine,.2);
    for(const x of [-99,-62,-25,25,62,99]) {
      rect(x-10,-131,18,132,shadow);
      rect(x-7,-130,9,129,face);
      rect(x-7,-127,2,125,shine);
      for(const y of [-128,-120,-8,-3])rect(x-12,y,23,5,face);
    }
    for(const [w,y,h,col] of [[122,-136,12,ink],[119,-156,21,face],[124,-164,9,shadow],[107,-177,14,face],[43,-186,11,ink]]){
      rect(-w,y,2*w,h,col);rect(-w,y,2*w,2,shine);
    }
    for(let x=-113;x<116;x+=12)rect(x,-153,6,14,shadow);
    // Quadriga seen against the sky
    for(const x of [-27,-12,12,27]){
      poly([x-5,-185,x-7,-202,x-3,-214,x+5,-218,x+8,-212,x+5,-205,x+6,-195,x+3,-185],ink);
      stroke([x-2,-185,x,-197,x+6,-187],face,1.5);
    }
    path("M-8 -185 L-3 -210 Q-40 -234 -14 -225 L-2 -216 L1 -216 L14 -224 Q40 -231 4 -209 L7 -185Z",ink);
    circle(0,-218,5,ink);
    stroke([6,-207,10,-243],ink,2.8);
    circle(10,-236,8.5,ink);circle(10,-236,5.5,face);
    poly([-1,-249,10,-246,21,-249,11,-239],ink);
  }
  function spire(g) {
    const {rect,stroke,ink,light,shine,mix}=g;
    for(const [w,h] of [[7,366],[13,329],[22,304],[36,279],[44,242],[53,178],[62,84]]){
      rect(-w,-h,2*w,h,ink);
      rect(-w,-h,2*w,2,shine);
      for(let x=-w+4;x<w-2;x+=6){
        rect(x-1,-h+4,3.8,h-4,mix(ink,shine,.28));
        for(let y=-h+7;y<0;y+=10) if((x+y*17)%7)rect(x,y,1.7,5,light);
      }
    }
    stroke([0,-406,0,-355],ink,3);
  }
  function television(g) {
    const {circle,poly,ink,shine,rect}=g;
    poly([-10,0,-2,-398,2,-398,10,0],ink);
    circle(0,-272,25,ink);circle(-4,-276,17,shine);
    rect(-27,-274,54,6,ink);
    for(let i=0;i<9;i++)rect(-2,-393+i*8,4,3,shine);
    circle(0,-399,2.5,"#ff947b");
  }
  return (g,place,year)=>{
    if(place==="Paris" && year>=1900)return [lattice,420,1];
    if(place==="Tokyo")return year>=1960 ? [c=>lattice(c,true),420,1]:[pagoda,370,.86];
    if(place==="Kyoto")return [pagoda,370,.85];
    if(place==="Cairo" || place==="Luxor" && year<0)return [pyramids,195,.5];
    if(place==="London" && year>=1900)return [clock,400,.95];
    if(place==="Berlin" && year>=1800)return year>=1970?[television,400,1]:[gate,248,.58];
    if(place==="New York" && year>=1930)return [spire,400,.95];
    return null;
  };
})();
