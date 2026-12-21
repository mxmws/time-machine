// Original illustrated objects parameterized by the art direction in each plate.
function ephemera(){
  const {kind,heading,subtitle,detail,paper,ink,accent}=p;
  const stock=()=>lin(-90,-78,94,83,tint(paper,1.16),paper,tint(paper,.88));
  const body=(w,h)=>rect(-w/2,-h/2,w,h,2,stock(),tint(paper,.67),1.2);
  const title=(y,font="bold 23px Georgia",max=130)=>text(heading,0,y,font,ink,max);
  const sub=(y,font="bold 12px Georgia",max=124)=>text(subtitle,0,y,font,ink,max);
  const date=(y,font="12px Georgia",max=124)=>text(detail,0,y,font,ink,max);
  const dots=(x,y,n,gap,color)=>{for(let i=0;i<n;i++)oval(x,y+i*gap,1.3,1.3,color);};
  function ticket(transfer){
    frame(224,150);
    const shape="M-102-62H102V-15Q82 0 102 15V62H-102V15Q-82 0-102-15Z";
    path(shape,stock(),tint(paper,.72),1.8);
    rect(-81,-52,162,104,1,null,accent,2);
    dots(-72,-44,12,8,accent);dots(72,-44,12,8,accent);
    line("M-63-24H63M-63 25H63",accent,1.25);
    sub(-34,transfer?"bold 13px Georgia":"bold 12px Georgia");
    title(13,transfer?"bold italic 26px Georgia":"bold 24px Georgia");
    date(43);
  }
  function folio(programme){
    frame(230,260);
    rect(-103,-118,205,237,2,tint(paper,.72),accent,.8);
    rect(-99,-115,201,230,2,"#f0dfb8",tint(paper,.7),.7);
    rect(-103,-120,207,230,2,stock(),tint(paper,.6),1);
    line("M-94-109V103",tint(paper,.68),2.6);
    rect(-83,-100,168,192,1,null,accent,1.5);
    rect(-77,-94,156,180,1,null,accent,.65);
    const art=programme
      ?"M-24-36Q-5-10-25 16M24-36Q5-10 25 16M-24-36H24M-25 16H25M0-31V10M-8-31V10M8-31V10"
      :"M23-29A24 24 0 1 0 23 1A23 23 0 0 1 23-29Z";
    title(-56,programme?"bold 26px Georgia":"bold 36px Georgia",140);
    path(art,programme?null:accent,accent,2.1);
    line("M-59 31H59",accent,1.4);
    sub(51,"bold 14px Georgia",144);
    date(72,"13px Georgia",138);
  }
  function broadside(proof){
    frame(236,245);
    path("M-109-111L108-116L104 110L92 114L-105 111Z",stock(),tint(paper,.59),1);
    if(proof){
      path("M-99-74L96-102V-82L-99-45ZM-50 97L95 49V59L-47 107Z",accent);
      group(-4,-21,-9,()=>title(2,"900 35px 'Arial Black',Arial",156));
      sub(27,"bold 14px Arial",138);
      date(63,"15px 'Courier New'",138);
      line("M-71 66H-52M54-52l26-8",ink,3);
      text("+",69,88,"bold 27px Georgia",ink);
    }else{
      line("M-90-88H90M-90-83H90M-90 88H90",accent,1.5);
      sub(-56,"bold 16px Georgia");
      title(-2,"bold 37px Georgia",156);
      date(48,"bold 16px Georgia",147);
      line("M-103 18Q0 20 106 18",tint(paper,.8),1.3);
      line("M-102 21Q0 23 106 21",tint(paper,1.19),1.7);
    }
  }
  function timetable(){
    frame(235,251);
    rect(-105,-115,211,231,3,tint(paper,.68),accent,1);
    body(206,221);
    path("M-101-75L101 12V73L-101-13Z",accent);
    path("M-65 77L54-24L78-32L77-23L57-6L-38 85Z",tint(paper,1.22));
    line("M-73 88Q27 75 84-10",tint(paper,1.16),1.2);
    rect(-83,-96,166,63,2,paper);
    title(-66,"bold 24px Georgia",152);
    sub(-46,"bold 13px Arial",146);
    rect(-65,75,130,27,2,paper);
    date(93,"bold 13px Georgia");
  }
  function marketTag(){
    frame(205,241);
    line("M0-62Q-28-102 0-112Q36-116 13-65",tint(paper,.61),5);
    line("M2-64Q-27-102 0-114Q34-116 13-66",tint(paper,1.27),1.7);
    path("M-91-48L-54-80H55L93-48V105H-91Z",stock(),tint(paper,.66),1.1);
    oval(4,-61,7,7,tint(paper,.59),accent,1.5);
    rect(-74,-37,148,121,3,null,accent);
    title(-2,"bold 24px Georgia",134);sub(31,"bold 14px Arial");date(64);
    line("M-53 8H53",accent,1.5);
  }
  function railSlip(){
    frame(240,141);
    body(220,119);
    path("M-109-59H109V-34H-109Z",accent);
    dots(91,-28,8,10,tint(paper,.60));
    sub(-10,"bold 13px Arial",144);
    title(21,"bold 23px Arial",150);
    date(44,"13px 'Courier New'");
    line("M-84 30H83",accent,1);
  }
  function fareCard(){
    frame(249,163);
    rect(-114,-70,228,140,11,lin(-110,-69,95,60,tint(paper,1.35),paper,tint(paper,.80)),tint(paper,.54),2.2);
    const plastic=new Path2D();
    plastic.roundRect(-111,-67,222,134,9);
    c.save();c.clip(plastic);
    path("M-120 36Q-26 20 102-63L115-41Q-5 42-120 59Z",accent);
    line("M-121 62Q-29 49 121-32",tint(paper,1.65),1.6);
    rect(-74,-57,148,92,8,paper);
    title(-20,"italic bold 29px Arial",124);
    sub(4,"bold 12px Arial");date(24,"13px Arial");
    line("M-95-55H90",tint(paper,1.45),1.25);
    c.restore();
  }
  const format={
    tram:()=>ticket(false),transfer:()=>ticket(true),
    journal:()=>folio(false),programme:()=>folio(true),
    typeProof:()=>broadside(true),handbill:()=>broadside(false),
    timetable,marketTag,railSlip,fareCard
  };
  format[kind]();
}
