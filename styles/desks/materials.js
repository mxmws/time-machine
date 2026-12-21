// Build each material once, with a fixed seed so that the surface doesn't jump between boards.
function deskMaterial(id) {
  const wood = id === "walnut", dark = id === "midnight";
  const canvas = document.createElement("canvas");
  const w = canvas.width = wood ? 1600 : 384, h = canvas.height = wood ? 1024 : 384;
  const ctx = canvas.getContext("2d"), pixels = ctx.createImageData(w,h);
  let seed = 4983;
  const rand = () => (seed = Math.imul(1664525,seed)+1013904223 >>> 0) / 4294967296;
  const field = Float32Array.from({length:65536}, () => rand()*2-1);
  function noise(x,y) {
    const ix = Math.floor(x), iy = Math.floor(y);
    let u=x-ix, v=y-iy;
    u*=u*(3-2*u); v*=v*(3-2*v);
    const i=iy*101+ix;
    return (field[i&65535]*(1-u)+field[(i+1)&65535]*u)*(1-v)
        + (field[(i+101)&65535]*(1-u)+field[(i+102)&65535]*u)*v;
  }
  const tau=Math.PI*2;
  for(let y=0,k=0; y<h; y++) {
    for(let x=0; x<w; x++, k+=4) {
      let tone;
      if(wood) {
        // Slowly bent growth rings, fine longitudinal pores and small changes of colour.
        let z=y+32*noise(x/560,y/230)+4*noise(x/238,y/98)+1.4*noise(x/127,y/34)+x*.018;
        const u=(x-1190)/320, v=(z-648)/82;
        z+=Math.sin(u*2+v*.5)*28/(1+u*u+v*v);
        const ring=Math.sin(z*.42+5*noise(x/479,z/64)+1.7*noise(x/115,z/31));
        const pores=noise(x/12,z*1.6);
        tone=11*noise(x/540,z/85)+8*noise(x/300,z/26)+6*noise(x/172,z/6.4)
          +5*noise(x/115,z/2.5)+6*noise(x/57,z*1.4)+4*ring-8*ring**8
          +pores*3-26*Math.max(0,pores)**5+9*(rand()-.5);
        pixels.data[k]=130+tone*1.35;
        pixels.data[k+1]=81+tone;
        pixels.data[k+2]=52+tone*.84;
      } else {
        const a=x*tau/3+field[y]*.32, b=y*tau/3+field[x+500]*.32;
        const thread=(Math.cos(a)+Math.sin(b))*2.2 + Math.sin(a*.5)*Math.cos(b*.5)*5.5;
        const fibres=(field[y+800]+field[x+900])*2.4 + noise(x/7,y)*2+noise(x,y/9)*2;
        tone=thread+fibres+(rand()-.5)*12+3*noise(x/20,y/20);
        if(dark) tone=tone*.55+(rand()-.5)*5;
        pixels.data[k]=(dark?31:227)+tone;
        pixels.data[k+1]=(dark?49:211)+tone;
        pixels.data[k+2]=(dark?62:181)+tone;
      }
      pixels.data[k+3]=255;
    }
  }
  ctx.putImageData(pixels,0,0);
  return canvas;
}
