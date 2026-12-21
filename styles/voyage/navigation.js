// Each corner is the nearest city in its quadrant, in the closest available era.
let cameFrom=null;
function neighbours(p){
  const choice={}, home=CITIES[p.place];
  for(const period of PERIODS){
    if(period.place===p.place)continue;
    if(period!==cameFrom&&period!==mapTarget(period.place,p))continue;
    const city=period.place, target=CITIES[city], b=mapBearing(home,target), d=km(home,target);
    const q=["ne","se","sw","nw"][Math.floor(b/90)%4];
    if(!choice[q]||d<choice[q].d||period===cameFrom){
      if(choice[q]?.period!==cameFrom)choice[q]={city,b,d,period,jump:false};
    }
  }
  return choice;
}
function timeStep(p,dir){ return PERIODS[PERIODS.indexOf(p)+dir]; }
