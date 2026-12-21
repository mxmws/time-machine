// Paint once per scene change. Use an isotropic coordinate system so moons,
// landmarks and flowers keep their shape on small and ultrawide screens.
Atlas.paint = function(canvas,p,v,c,seed) {
  const {mix}=Atlas;
  const {n,w,mid,top,glow,deep,day,stone,trim,ink,light,near,far,dusk,fog,electric}=c;
  const ctx=canvas.getContext("2d",{alpha:false});
  const h=900,width=innerWidth/innerHeight*h,mobile=width<910;
  const scale=Math.min(2.4,innerHeight/900*Math.min(2,devicePixelRatio));
  canvas.width=Math.round(width*scale); canvas.height=Math.round(h*scale);
  ctx.scale(canvas.width/width,canvas.height/h);
  ctx.lineJoin="round"; ctx.lineCap="round";
  let random=rng(seed);
  const rand=(a,b)=>a+(b-a)*random();
  const color=(x,alpha)=>x+Math.round(Math.min(1,Math.max(0,alpha))*255).toString(16).padStart(2,"0");
  function paint(fill,line,pen) {
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    if(line){ctx.lineWidth=pen;ctx.strokeStyle=line;ctx.stroke()}
  }
  function poly(points,fill,line=null,pen=1) {
    ctx.beginPath();ctx.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
    if(fill)ctx.closePath();
    paint(fill,line,pen);
  }
  function stroke(points,line,pen=1){poly(points,null,line,pen)}
  function path(d,fill,line=null,pen=1) {
    const shape=new Path2D(d);
    if(fill){ctx.fillStyle=fill;ctx.fill(shape)}
    if(line){ctx.lineWidth=pen;ctx.strokeStyle=line;ctx.stroke(shape)}
  }
  function rect(x,y,a,b,fill){ctx.fillStyle=fill;ctx.fillRect(x,y,a,b)}
  function circle(x,y,r,fill) {ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);paint(fill)}
  function linear(y1,y2,...colors){
    const l=ctx.createLinearGradient(0,y1,0,y2);
    colors.forEach((s,i)=>l.addColorStop(i/(colors.length-1),s));return l;
  }
  function halo(x,y,r,fill,alpha) {
    const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color(fill,alpha));g.addColorStop(1,color(fill,0));
    rect(x-r,y-r,2*r,2*r,g);
  }
  function local(x,y,s,fn,rotation=0){
    ctx.save();ctx.translate(x,y);ctx.rotate(rotation);ctx.scale(s,s);fn();ctx.restore();
  }
  function spark(x,y,r,col) {
    poly([x-r,y,x-r*.13,y-r*.14,x,y-r*1.35,x+r*.13,y-r*.14,x+r,y,x+r*.13,y+r*.14,x,y+r*1.35,x-r*.13,y+r*.14],col);
  }
  const bank=mobile ? 804 : 775-v.water*.86;
  const margin=mobile ? width*.09:Math.max(width*.072,(width-1110)*.24);
  const skyline=v.skyline,metro=skyline==="towers",desert=skyline==="dunes";
  const landmark=Atlas.landmarks(null,p.place,p.y);
  const sunX=mobile ? width*.39 : width-margin*1.03, sunY=mobile?117:169+dusk*95;
  // Sky wash, starlight, sun and moon
  rect(0,0,width,h,linear(0,bank,top,mid,glow));
  halo(sunX,sunY,mobile?129:390,c.dark?c.sunset:"#ffedab",.2+.22*dusk+.2*(1-n));
  if(n>.32) {
    for(let i=0;i<width*.24;i++){
      const x=rand(0,width),y=Math.pow(random(),1.7)*bank,r=rand(.28,1.32);
      const tone=color("#fff2cf",Math.max(0,n-.3)*rand(.36,1.6));
      if(i%11===0)spark(x,y,r*5,tone);else circle(x,y,r,tone);
    }
  }
  const disc=mobile?15:34+dusk*14;
  const moon=v.palette==="sakura" && !c.dark?"#de6252":mix("#fffbe1","#ffeeae",n);
  halo(sunX,sunY,disc*2.7,moon,.51);
  ctx.save();ctx.translate(sunX,sunY);ctx.rotate(-.53);
  if(n>.64) {
    const phase=Math.min(1,(n-.64)/.36),r=disc;
    ctx.beginPath();ctx.arc(0,0,r,-Math.PI/2,Math.PI/2,true);
    ctx.ellipse(0,0,Math.abs(1-1.72*phase)*r,r,0,Math.PI/2,-Math.PI/2,phase<1/1.72);
    paint(moon);
  } else circle(0,0,disc,moon);
  for(const k of [1.32,1.47]) {
    ctx.beginPath();ctx.arc(0,0,disc*k,0,Math.PI*2);paint(null,color(moon,.51),.83);
  }
  ctx.restore();
  if(v.design==="deco" || v.design==="stone") {
    for(let i=0;i<44;i++) {
      const t=i*Math.PI/22, x=Math.cos(t)*disc,y=Math.sin(t)*disc,r=i%2?1.77:2.16;
      stroke([sunX+x*1.5,sunY+y*1.5,sunX+x*r,sunY+y*r],color(trim,.7),.95);
    }
  }
  // Wisps and long bands of cloud
  const cloud=mix("#fff9e6",c.sunset,n*.92);
  for(let i=0;i<24;i++) {
    const x=rand(-120,width),y=rand(69,bank*.79),s=rand(.37,1.4);
    local(x,y,s,()=>{
      ctx.globalAlpha=rand(.05,.28)*(1-n*.62);
      path("M-128 8Q-95 4-73 4 Q-59 -6-42 -2 Q-25 -9-16 -23 Q5 -49 27 -17 Q56 -25 62 -8 Q96 -7 110 4 L152 9 Q55 16-128 8Z",cloud);
      rect(-124,17,rand(70,174),2.3,cloud);
    });
  }
  if(!mobile) for(let j=0;j<7;j++){
    const x=rand(14,width),y=rand(120,390);
    local(x,y,rand(.3,.84),()=>path("M-14 -4Q-4 -5 0 1Q4 -6 15 -7Q4 -3 0 4Z",color(ink,.55)));
  }
  // Several receding layers of terrain
  random=rng(seed+"hills");
  for(let j=0;j<4;j++) {
    const base=bank-(3-j)*46;
    const points=[-24,h];
    let slope=0;
    for(let x=-24;x<width+46;x+=18) {
      slope=slope*.89+rand(-7,7);
      const y=base+slope+Math.sin(x*.006+j*4)*(desert?21:53)+Math.sin(x*.014+j)*17;
      points.push(x,y);
    }
    points.push(width+40,h);
    poly(points,mix(glow,stone,.12+j*.12));
  }
  if(skyline==="eaves" && p.place==="Tokyo") {
    local(width-margin*1.15,bank-66,mobile?.53:1,()=>{
      path("M-252 0 Q-126 -39-32 -179L-15 -177L6 -183L28 -176Q122 -42 244 0Z",mix(far,stone,.25));
      path("M-88 -110L-32 -179L-15 -177L6 -183L28 -176L86 -113L48 -139L57 -121L24 -148L14 -118L-4 -149L-32 -105L-26 -143Z",color("#fff7ef",.79));
    });
  }
  // A building's roof, facade, deep return wall, window grid and cornice
  function building(x,y,b,ground,wall,front) {
    const shadow=mix(wall,deep,.31),rim=mix(wall,glow,.34),side=b*.22;
    const cap=mix(wall,ink,front?.39:.18);
    rect(x,y,b,ground-y,wall);
    rect(x,y,side,ground-y,shadow);
    if(skyline==="roofs" || skyline==="oldtown"){
      const e=b*rand(.2,.48);
      poly([x-3,y,x+b*.14,y-e,x+b*.87,y-e,x+b+2,y],cap);
      poly([x-3,y,x+b*.14,y-e,x+side*1.2,y],shadow);
      rect(x+b*.29,y-e-8,b*.09,e,cap);rect(x+b*.27,y-e-10,b*.13,2,cap);
      if(front && b>39)for(let k=1;k<=3;k++){
        rect(x+k*b/4-4,y-e*.48,8,e*.48,wall);
        poly([x+k*b/4-6,y-e*.5,x+k*b/4,y-e*.5-5,x+k*b/4+6,y-e*.5],cap);
      }
    } else if(skyline==="eaves"){
      for(let j=0;j<2;j++) {
        const a=y-j*b*.39,d=b*(1-j*.16);
        const u=x+(b-d)/2;
        rect(u,a-b*.34,d,b*.35,wall);
        path("M"+(u-6)+" "+(a-7)+" q"+(d*.4)+" 1 "+(d*.5+6)+" "+(-d*.36)+" q"+(d*.18)+" "+(d*.38)+" "+(d*.5+6)+" 0 l-7 9h"+(-d)+"Z",cap);
      }
    } else if(skyline==="domes" && random()<.45){
      circle(x+b*.5,y,b*.49,cap);rect(x,y,b,ground-y,wall);
      rect(x+b*.48,y-b*.74,1.6,b*.29,cap);
    } else {
      rect(x+b*.3,y-b*.19,b*.41,b*.19,shadow);
      if(metro && random()>.58){
        rect(x+b*.51,y-41,1.7,42,shadow);
        if(n>.55)circle(x+b*.51,y-41,1.4,c.accent);
      }
    }
    rect(x-1,y,b+2,2,rim);
    if(!front && b<25)return;
    const cols=Math.max(2,Math.floor(b/(metro?8:13))),step=b*.77/cols;
    const rows=Math.floor((ground-y-5)/(metro?11:21));
    for(let j=0;j<rows;j++){
      const y1=y+6+j*(metro?11:21);
      const lit=random();
      for(let k=0;k<cols;k++) {
        const x1=x+b*.23+step*(k+.19),on=random()<n*.53+.08;
        const lamp=on?mix(light,electric&&lit<.55?trim:"#fffbc9",random()*.8):shadow;
        rect(x1,y1,step*.51,metro?4.6:10,color(lamp,front?.86:.5));
        if(!metro && front) {
          rect(x1-1,y1+10,step*.51+2,1.35,rim);
          rect(x1,y1+3.5,step*.51,.75,wall);
        }
      }
      if(!metro && front && j%2===0)rect(x-1,y1+14,b+2,1.7,rim);
    }
    if(metro && front && electric && random()>.31){
      const neon=random()>.5?trim:c.accent;
      rect(x+1,y+1,b-2,2,neon);rect(x+b-2,y+2,2,ground-y-2,color(neon,.5));
      if(ground-y>70){
        rect(x+2,y+20,10,49,ink);rect(x+3,y+21,8,47,neon);
        for(let i=0;i<6;i++)rect(x+4,y+24+i*7,6,3,ink);
      }
    }
  }
  function town(layer) {
    random=rng(seed+"buildings"+layer);
    for(let x=-35;x<width+20;){
      const b=rand(.65,1.34)*(layer?55:28);
      let rise=rand(.36,1)*(metro?235:146)*(.48+v.city/95);
      if(desert)rise*=.28;
      if(layer)rise*=.68;
      if(mobile)rise*=.52;
      if(landmark && Math.abs(x-margin)<margin*.96)rise*=.49;
      if(layer && Math.abs(x-width*.5)<width*.33)rise*=.55;
      const wall=mix(layer?near:far,glow,rand(.04,.33));
      building(x,bank-rise,b,bank+1,wall,layer===1);x+=b+rand(-2,1);
    }
  }
  town(0);
  rect(0,0,width,bank,linear(0,bank,color(glow,0),color(glow,.14+fog*.48)));
  town(1);
  // A soft edge behind the collection, leaving the skyline visible on both sides.
  const wash=ctx.createLinearGradient(0,0,width,0);
  for (const [stop,amount] of [[0,0],[.09,0],[.20,.95],[.8,.95],[.91,0],[1,0]])
    wash.addColorStop(stop,color(mid,amount));
  rect(0,0,width,bank,wash);
  if(landmark) {
    const [draw,height,size]=landmark;
    const x=mobile?width*.093:margin;
    const scale=mobile?Math.min(96,width*.25)*size/height:Math.min(418,margin*4.4)*size/height;
    const y=mobile?Math.min(285,225+width*.108):bank-8;
    const detail={stroke,rect,path,poly,circle,mix,ink:mix(ink,stone,.11+fog*.22),shine:mix(trim,glow,.18),light};
    local(x,y,scale,()=>draw(detail));
    if(mobile) {
      rect(x-width*.077,y,width*.154,1.3,detail.ink);
      rect(x-width*.062,y+3,width*.124,.8,detail.ink);
    } else if(height<265) {
      for(let i=0;i<2;i++)rect(x-123*scale,y+i*4,246*scale,3.8,detail.ink);
    }
  }
  rect(0,bank-9,width,10,near);rect(0,bank-10,width,1.7,mix(near,trim,.37));
  if(v.water>0) {
    rect(0,bank,width,h-bank,linear(bank,h,mix(near,glow,.47),near));
    // Draw the skyline reflection in short, increasingly distorted strips.
    random=rng(seed+"reflections");
    for(let dy=1;dy<h-bank;dy+=3){
      const offset=rand(-1,1)*(dy*.085+2);
      ctx.globalAlpha=.61-dy/620;
      ctx.drawImage(canvas,0,(bank-dy-4)*canvas.height/h,canvas.width,3.6*canvas.height/h,offset,bank+dy,width,3.5);
    }
    ctx.globalAlpha=1;
    for(let i=0;i<width*.52;i++){
      const x=rand(0,width),y=rand(bank+2,h);
      const col=Math.abs(x-sunX)<(y-bank)*.45+17?light:random()>.5?glow:ink;
      rect(x,y,rand(2,28),rand(.4,2.1),color(col,rand(.09,.64)));
    }
  } else {
    rect(0,bank,width,h-bank,linear(bank,h,mix(stone,glow,.62),near));
    for(let i=0;i<5;i++){
      const y=bank+rand(2,120);
      path("M0 "+y+" Q"+width*.22+" "+(y-90)+" "+width*.52+" "+y+" T"+width+" "+y+"V900H0Z",color(near,.18));
    }
  }
  const titleX=mobile?width*.43:width*.74;
  halo(titleX,mobile?218:215,mobile?width*.34:width*.26,c.dark?deep:c.paper,.59);
  random=rng(seed+"foreground");
  Atlas.foreground({ctx,width,h,edge:margin,mobile,bank,rect,stroke,poly,circle,path,local,rand,halo,color,mix,spark},v,c);
  if(fog>.45)for(let i=0;i<14;i++){
    const y=rand(390,bank+100);
    rect(0,y-48,width,96,linear(y-48,y+48,color(mid,0),color(mid,rand(.04,.14)*fog),color(mid,0)));
  }
};
