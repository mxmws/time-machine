// The only stops in the demo, in chronological order.
// Layer tuples are [asset, x, y, angle, scale %] on a 1440 × 900 layout.
// Coordinates follow the nearest horizontal edge. Branches grow from the corners.
const VoyagePlates = {
  "cairo-2500-bc": {
    surface:"#18475a", ink:"#103440", gold:"#e4b25f", sun:"#ffd087", at:32, fabric:"lotus", font:"Cinzel",
    layers:[["blueCollar",8,187,115,107],["nile",16,636,18,105],["blueLotus",92,708,-7,84],["lotusBud",18,803,14,55],
      ["tealBowl",1478,241,0,96],["reed",1331,616,-19,101],["nile",1440,885,151,64],["lotusBud",1387,799,12,53]]
  },
  "rome-100": {
    surface:"#6e2630",ink:"#492126",gold:"#ecbe72",sun:"#ffd493",at:62,fabric:"mosaic",font:"Cinzel",
    layers:[["laurel",28,9,-14,103],["laurel",10,8,-74,74],["tablet",36,699,-19,103],["coins",115,741,24,80],
      ["terracotta",1455,235,0,91],["laurel",1455,919,181,81],["stylus",1350,609,17,94]]
  },
  "baghdad-800": {
    surface:"#172d4e",ink:"#073f50",gold:"#ecc77c",sun:"#94d7ef",at:24,fabric:"stars",font:"Della Respira",
    layers:[["jasmine",0,0,-3,81],["astronomy",30,655,17,92],["astrolabe",68,685,18,81],
      ["jasmine",1440,891,180,69],["lapisInk",1373,242,-12,85],["reed",1363,535,-20,103],["tealBook",1461,853,20,78]]
  },
  "timbuktu-1350": {
    surface:"#894728",ink:"#452725",gold:"#ffd489",sun:"#ffe5a7",at:46,fabric:"mudcloth",font:"Stardos Stencil",
    layers:[["basket",5,222,28,95],["amber",2,276,-6,82],["shells",97,726,14,81],
      ["umberBook",1455,202,-14,91],["blackInk",1388,521,22,82],["reed",1329,646,14,97],["shells",1434,777,54,46]]
  },
  "mexico-city-1500": {
    surface:"#174a42",ink:"#163733",gold:"#ffc477",sun:"#ffca91",at:26,fabric:"steps",font:"Marcellus",
    layers:[["jade",23,343,7,93],["mirror",5,201,-7,100],["sunFeather",94,473,12,89],["redFeather",31,490,-9,73],
      ["goldBowl",1470,231,3,102],["jade",1422,414,8,90],["quetzal",1368,573,-18,82],["shells",1352,796,16,66]]
  },
  "tokyo-1700": {
    surface:"#47283b",ink:"#412137",gold:"#efbb8a",sun:"#f5b5b5",at:39,fabric:"waves",font:"Shippori Mincho",
    layers:[["sakura",0,0,-2,100],["paperFan",26,791,16,106],["sakura",1440,899,178,83],["blackInk",1376,204,8,94],["brush",1346,517,-18,99]]
  },
  "paris-1920s": {
    surface:"#132d4a",ink:"#142438",gold:"#efc37b",sun:"#ffd899",at:45,fabric:"damask",font:"Limelight",
    layers:[["letter",58,784,-24,104],["ivy",0,0,0,100],["blossom",1440,900,180,88],
      ["watch",65,704,12,97],["tea",1472,236,-25,101],["pen",1384,636,-29,97]]
  },
  "rio-de-janeiro-1960s": {
    surface:"#176466",ink:"#153f45",gold:"#ffda89",sun:"#ffe294",at:31,fabric:"copacabana",font:"Shrikhand",
    layers:[["tropical",0,0,-2,81],["guitar",-12,591,10,89],["bossa",34,784,15,66],["tropical",1440,901,183,76],
      ["orange",1408,202,18,94],["shades",1363,559,-69,95]]
  },
  "new-york-1980s": {
    surface:"#25223e",ink:"#251d41",gold:"#ffad82",sun:"#ae88ef",at:66,fabric:"grid",font:"Archivo Black",
    layers:[["lp",0,194,12,91],["headphones",31,561,-7,93],["tape",98,766,14,78],
      ["tape",1447,198,-21,92],["pencil",1357,583,16,102],["pinkLp",1502,870,16,104]]
  },
  "sydney-2020s": {
    surface:"#386270",ink:"#163746",gold:"#ffe2b7",sun:"#ffd6b0",at:55,fabric:"canvas",font:"Jost",
    layers:[["gum",28,27,-16,113],["phone",62,601,-13,95],["shells",163,841,32,55],["flatWhite",1462,244,28,101],
      ["gum",1429,903,166,82],["shades",1352,595,71,94]]
  }
};
if(typeof module!=="undefined")module.exports=VoyagePlates;
