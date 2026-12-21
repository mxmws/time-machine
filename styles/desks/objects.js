// All the side objects are drawn at print scale in their own local coordinates.
function deskObjects(material) {
  function gradient(id,colors,radial=false) {
    const tag=radial?"radialGradient":"linearGradient";
    return '<'+tag+' id="'+id+'">'+colors.split(" ").map((c,i,a)=>
      '<stop offset="'+(i/(a.length-1))+'" stop-color="#'+c+'"/>').join("")+'</'+tag+'>';
  }
  const gold=gradient("gold","5f3d21 b6803d ecd08a fff3c7 d4a158 9f682c 744523 d5a356 744222");
  const ring=gradient("ring","75502b dcb16d fde2a0 975124 d2a560 f9dfac 855325");
  function svg(name,w,h,body,defs=""){
    return '<svg class="object '+name+'" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'"><defs>'+defs+'</defs>'+body+'</svg>';
  }
  function repeat(n,f) { return Array.from({length:n},(_,i)=>f(i)).join(""); }
  const spin=(n,f)=>repeat(n,i=>`<g transform="rotate(${360*i/n})">${f(i)}</g>`);

  if(material==="linen"){
    const leaf=(x,y,r,s=1)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">
      <path d="M0 0Q-11-9-13-24Q-20-52 2-87Q27-44 12-19Q6-7 0 0Z" fill="url(#sage)"/>
      <path d="M0 0Q-11-9-13-24Q-20-52 2-87Q-4-42 0 0" fill="#404e27" opacity=".27"/>
      <path d="M0 4Q-4-42 2-84M-1-24l-10-14M-1-38l11-19M-1-14l13-20M-1-48l-8-16" stroke="#cfca92" stroke-width="1" opacity=".65" fill="none"/></g>`;
    const daisy=(x,y,r,s)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">
      ${spin(14,i=>`<g transform="scale(${1+.1*Math.cos(i*44)} ${1+.14*Math.sin(i*12)})">
        <path d="M0-5C-3-7-11-34-3-36Q1-38 4-36C10-33 6-14 0-5" fill="url(#petal)" stroke="#d6c69d" stroke-width=".34"/>
        <path d="M0-12L-2-29M1-15L2-31" fill="none" stroke="#a285593d" stroke-width=".6"/></g>`)}
      <circle r="11" fill="url(#pollen)"/>${spin(19,i=>`<circle cy="-8.4" r="1" fill="#ae641f"/><circle cy="-5.4" r="1.25" fill="${i%2?"#ffc750":"#cb8529"}"/>`)}
    </g>`;
    const stems=svg("flowers",245,685,`
      <g fill="none" stroke-linecap="round">
        <path d="M-10 672Q57 521 81 349Q104 163 147 91M27 564Q126 423 190 342M92 264Q66 195 37 168M63 439Q42 366 27 335" stroke="#79673f" stroke-width="4"/>
        <path d="M-9 671Q57 521 81 349Q104 163 147 91M27 563Q126 423 190 342M92 264Q66 195 37 168" stroke="#b09a61" stroke-width="1.6"/>
        <path d="M79 354Q142 255 173 229M112 198Q116 111 97 78M25 581Q139 521 162 481" stroke="#918353" stroke-width="2.5"/>
      </g>
      ${[[20,582,57,1.3],[36,554,-42,1.24],[50,492,-15,1.28],[55,466,68,1.1],
          [68,410,-32,1.2],[77,376,45,1.25],[87,308,-52,.98],[102,316,52,.83],
          [98,231,51,1.13],[90,260,-14,.95],[76,223,-54,.9],[65,200,-10,.85],
          [118,168,54,.96],[112,138,-42,.84],[137,112,25,.89],[113,108,-16,.96],
          [123,426,12,.69],[149,392,55,.90],[146,259,-3,.72],[102,528,64,.98],
          [150,277,49,.55],[132,504,20,.75],[27,567,8,.95]].map(a=>leaf(...a)).join("")}
      ${daisy(105,89,13,1.1)}${daisy(37,156,25,.77)}${daisy(177,223,-6,.76)}
      ${daisy(100,300,18,1.03)}${daisy(190,344,12,.66)}${daisy(57,424,13,1.17)}
      ${daisy(162,482,-5,.9)}
      <path d="M10 600l21 8m-19-13 21 9m-19-14 21 10m-18-15 18 10" stroke="#b48b5d" stroke-width="5"/>`,
      gradient("sage","536039 727e51 959762 627246 414a2b")+gradient("petal","e0d4b8 f9f3dc fffdf2 f6ecd2 e2d4b6")+gradient("pollen","dda137 f5b032 e19821 9b601d",true));
    const pencil=svg("pencil",30,470,`
      <rect x="2" y="46" width="26" height="376" fill="url(#paint)"/>
      <path d="M8 49V421M21 49V421" stroke="#d5cd91" stroke-width=".7" opacity=".55"/>
      <path d="M2 50L15 0L28 50Q24 40 21 50Q14 39 8 50Q6 42 2 50Z" fill="url(#cedar)"/>
      <path d="M12 12L15 0L18 12Q15 16 12 12" fill="#302c2a"/>
      <path d="M14 180V220M14 253V380" stroke="#ebcc91" opacity=".75"/>
      <g transform="translate(15 236) rotate(45)" fill="none" stroke="#efcf91"><rect x="-4" y="-4" width="8" height="8"/><rect x="-2" y="-2" width="4" height="4"/></g>
      <rect x="2" y="424" width="26" height="45" rx="6" fill="url(#rubber)"/>
      <rect x="1" y="411" width="28" height="31" rx="1" fill="url(#gold)"/>
      ${[415,418,434,437].map(y=>'<path d="M1 '+y+'h28" stroke="#724427" stroke-width="1.5"/>').join("")}`,
      gold+gradient("paint","253b32 314f3e 516753 405940 294333 183128")+gradient("cedar","9b6239 e8b878 f7daa6 d8995b 99582e")+gradient("rubber","985445 cd8674 e49d89 ba7461 9e5541"));
    return stems+pencil+'<div class="loose clip"></div><div class="loose clip second"></div>';
  }

  if(material==="walnut"){
    const cup=svg("coffee",360,374,`<g transform="translate(181 182)">
      <circle r="174" fill="url(#ceramic)" stroke="#ad8053" stroke-width="3"/>
      <circle r="168" fill="none" stroke="#fffada" stroke-width="4"/>
      <circle r="155" stroke="#9e7546" stroke-width="2.6" fill="none"/>
      <circle r="150" stroke="#9e7546" fill="none"/>
      ${spin(36,()=>'<path d="M0-140q-6-4 0-7q6 3 0 7" fill="#657164"/>')}
      <circle r="136" fill="url(#shade)"/>
      <circle cx="7" cy="12" r="119" fill="#543012" opacity=".25" style="filter:blur(8px)"/>
      <g transform="rotate(49)"><rect x="-23" y="88" width="46" height="88" rx="17" fill="url(#handle)" stroke="#bda37d" stroke-width="2"/>
      <path d="M-8 113V152Q0 171 8 152V113" stroke="#917043" stroke-width="3" fill="none"/></g>
      <circle r="113" fill="url(#handle)" stroke="#b08b58" stroke-width="3"/>
      <circle r="107" fill="url(#ceramic)"/><circle r="100" fill="url(#coffee)" stroke="#9d6835" stroke-width="2"/>
      <path d="M-97-6A98 98 0 0 1 36-91A92 89 0 0 0-97-6" fill="#be8544" opacity=".78"/>
      ${spin(87,i=>`<circle r="${.45+(Math.cos(73*i)+1)*1.47}" cy="${93+Math.sin(i*5)*3}" stroke="#e8b772" stroke-width=".8" opacity=".48" fill="#612d13"/>`)}
      <path d="M-88 3A84 84 0 0 1-71-49L-49-33L-65 10ZM-66-56A90 90 0 0 1-18-88L-8-59L-42-40Z" fill="#fff5ce" opacity=".22" style="filter:blur(2px)"/>
      <path d="M24 89Q77 76 90 25" fill="none" stroke="#ffdda1" stroke-width="3" stroke-linecap="round" opacity=".58"/>
      </g>`,gradient("ceramic","f0e2c7 b5a993 fffae9 d7cdaf fff4de",true)+gradient("shade","473325 70543a 9d805f e4d7b8 eee4cf",true)+gradient("handle","94846e e2d6be fffceb f9f1d7 c9b9a2 96846c")+gradient("coffee","2c1911 28140c 32160a 411e0f 57290c 89502b",true));
    return '<div class="journal"><i></i><b></b></div>'+cup+'<div class="ringmark"></div>';
  }

  const watch=svg("watch",260,590,`
    <g fill="none" stroke="url(#ring)" stroke-width="3">
    ${repeat(35,i=>{
      const t=i/34;
      return `<ellipse cx="${134-185*t+36*Math.sin(t*5)}" cy="${303-293*t}" rx="${i%2?7:4}" ry="8" transform="rotate(${-15+50*t} ${134-185*t+36*Math.sin(t*5)} ${303-293*t})"/>`;
    })}
    </g>
    <g transform="translate(130 463)">
      <circle cy="-142" r="26" fill="none" stroke="url(#ring)" stroke-width="8"/>
      <rect x="-16" y="-150" width="32" height="22" rx="8" fill="url(#gold)"/>
      <rect x="-10" y="-134" width="20" height="30" fill="url(#gold)"/>
      <circle r="124" fill="url(#ring)" stroke="#4e2f1e" stroke-width="3"/>
      <circle r="119" fill="url(#case)" stroke="#664523" stroke-width="1"/>
      <circle r="109" fill="url(#ring)" stroke="#4e2f1e" stroke-width="1.5"/>
      <circle r="103" fill="url(#enamel)" stroke="#57401f" stroke-width="2.3"/>
      <circle r="93" fill="none" stroke="#46372c"/>
      ${spin(60,i=>`<path d="M0-93v${i%5===0?9:4}" stroke="#452e1e" stroke-width="${i%5===0?2:1}"/>`)}
      ${spin(12,i=>`<text fill="#3c3028" y="-65" font-family="Georgia,serif" text-anchor="middle" font-size="18">${["XII","I","II","III","IV","V","VI","VII","VIII","IX","X","XI"][i]}</text>`)}
      <g transform="translate(0 41)" fill="none" stroke="#695438">
        <circle r="18"/><circle r="15" stroke-dasharray="1 3"/><path d="M-5 5L10-10" stroke-width="2"/>
      </g>
      <path d="M4 3L-32-24L-39-22L-51-37L-33-31L-33-27L4-2ZM-3 3L40-47L39-56L52-65L46-50L43-46L3 5Z" fill="#2b3030"/>
      <circle r="6" fill="url(#ring)" stroke="#543212"/>
      <path d="M-96 4A96 96 0 0 1 72-68Q-29-35-96 4" fill="white" opacity=".14"/>
    </g>`,gold+ring+gradient("case","795323 ba853a 79461c e6bd6d 8f581e 3d2616",true)+gradient("enamel","f9efd6 e9d5a5 f1e8cd e6d6ad c8ab76",true));
  const pen=svg("pen",46,494,`
      <path d="M23 1L41 58Q31 75 37 96H9Q16 72 5 58Z" stroke="#523318" fill="url(#gold)"/>
      <path d="M23 2V43M12 52L23 73L34 52M15 54L23 67L31 54" stroke="#4f301723" stroke-width="2" fill="none"/>
      <path d="M23 1V42" stroke="#4b2f18" stroke-width="1.4"/><circle cx="23" cy="42" r="3.1" fill="#301b0c"/>
      <path d="M5 89H41L37 103Q35 125 43 159L45 356Q44 472 33 486Q23 492 13 486Q2 472 1 356L3 159Q11 125 9 103Z" fill="url(#lacquer)" stroke="#171415"/>
      <rect x="4" y="89" width="38" height="8" rx="2" fill="url(#gold)"/>
      <rect x="1" y="154" width="44" height="16" rx="3" fill="url(#gold)"/>
      <path d="M3 177H43M3 181H43M2 351H44" stroke="url(#gold)" stroke-width="3"/>
      <path d="M15 185V339M16 358V443" stroke="#fff1d2" stroke-width="2" opacity=".21"/>
      <rect x="3" y="409" width="40" height="16" rx="3" fill="url(#gold)"/>
      <path d="M6 433H40M9 460H37" stroke="url(#gold)" stroke-width="3"/>
    `,gradient("lacquer","130f14 472226 70373a 462126 301619 251317 140f10 452527 231012"));
  return '<div class="inlay"></div>'+watch+pen;
}
