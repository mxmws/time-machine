// Coordinates use a 1440 x 900 desk, anchored to the nearest edge.
// Each scene starts with the same library. The entries below only override the settings that change.
const StudyCatalog = {
  materials: {
    damask: { label:"Midnight damask", color:"#132d4a", pattern:"vine", grain:70, repeat:108, relief:44 },
    leather:{ label:"Navy leather", color:"#152c40", pattern:"leather", grain:70, repeat:75, relief:55 },
    satin:  { label:"Peacock satin", color:"#113841", pattern:"fan", grain:48, repeat:76, relief:48 }
  },
  // Back to front. Repeated kinds have their own settings and can be edited separately.
  items: {
    letter:{kind:"stationery",label:"Letter",x:58,y:784,angle:-24,size:104,style:"Letter",paper:"#e9cc93"},
    score:{kind:"stationery",label:"Sheet music",x:1350,y:107,angle:18,size:122,style:"Music",paper:"#eddbb6",show:false},
    ticket:{kind:"ticket",label:"Rail ticket",x:176,y:838,angle:18,size:102,color:"#b85942",show:false},
    ivy:{kind:"spray",label:"Upper vine",x:0,y:0,angle:0,size:100,petals:"#f4ead2",leaves:"#467358",flowers:82},
    blossom:{kind:"spray",label:"Lower vine",x:1440,y:900,angle:180,size:88,petals:"#879ce0",leaves:"#315f57",flowers:90},
    watch:{kind:"watch",label:"Pocket watch",x:65,y:704,angle:12,size:97,hour:10,face:"#f5e1b5"},
    record:{kind:"record",label:"Record",x:1495,y:212,angle:-24,size:107,color:"#a0352a",show:false},
    tea:{kind:"tea",label:"Porcelain cup",x:1472,y:236,angle:-25,size:101,glaze:"#335883",drink:"Tea"},
    pen:{kind:"pen",label:"Fountain pen",x:1384,y:636,angle:-29,size:97,color:"#803a34"},
    seal:{kind:"seal",label:"Wax seal",x:176,y:802,angle:-11,size:90,color:"#a5372c",show:false}
  },
  presets: {
    garden:{label:"Garden",material:"damask",seed:872,light:69,items:{}},
    post:{label:"Post",material:"leather",seed:413,light:83,items:{
      letter:{x:4,y:686,size:132,angle:19,style:"Envelope",paper:"#efdaad"},
      ticket:{show:true,y:813,x:167,angle:-22,color:"#347373"},
      ivy:{flowers:20,size:86,leaves:"#71834f",petals:"#fff4d8",angle:-10},
      blossom:{show:false},seal:{show:true,x:118,y:711,size:118},
      score:{show:true,x:1460,y:667,angle:-25,size:112,style:"Letter"},
      tea:{glaze:"#e0cba3",drink:"Coffee",x:1488,y:195,angle:17,size:102},
      pen:{angle:21,x:1355,y:606,size:93,color:"#286458"},
      watch:{x:60,y:470,hour:7,size:86,angle:-12}
    }},
    sonata:{label:"Sonata",material:"satin",seed:338,light:52,items:{
      letter:{style:"Music",size:140,angle:-16,y:778,x:20,paper:"#f0dcaf"},
      score:{show:true,x:1472,y:119,angle:18,size:102},
      record:{show:true,x:1463,y:244,size:92},tea:{show:false},watch:{x:70,y:667,angle:18,size:90,hour:3,face:"#e9d9b8"},
      ivy:{leaves:"#486953",petals:"#cc7684",flowers:100,size:84},
      blossom:{leaves:"#477768",petals:"#ecd7b3",flowers:69,angle:181,size:93},
      pen:{angle:20,color:"#344d73",x:1350,y:644,size:82},
      ticket:{show:true,x:136,y:843,size:112,color:"#aa7548",angle:9}
    }}
  },
  // Ink, reflected lamp light, window position and the language of the postmark.
  cities:{
    Paris:["#345476","#ffd899",37,"PARIS"],
    London:["#434863","#c4e0ff",16,"LONDON"],
    Berlin:["#2c506a","#bbd7f0",63,"BERLIN"],
    Madrid:["#6a3943","#ffba75",48,"MADRID"],
    Rome:["#624038","#ffcb84",72,"ROMA"]
  }
};
