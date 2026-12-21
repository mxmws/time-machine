  const to=p.place, from=mapAt;
  mapAt=to;
  // Sydney's closest destinations are across the sea in Southeast Asia.
  const span=to==="Sydney"?112:MAP_SPAN;
  const goal={x:wx(to),y:wy(to),span};
  // The map glides to the new place instead of jumping there.
  glideMap(goal,calm.matches||from===to?0:700);
  const trip=$map.querySelector(".trip");
  trip.classList.remove("go");
  if(calm.matches||!from||from===to)return;
  const dx=((wx(from)-goal.x+540)%360)-180,dy=wy(from)-goal.y;
  const scale=Math.min(1,span*.48/Math.max(1,Math.hypot(dx,dy)));
  const x=goal.x+dx*scale,y=goal.y+dy*scale;
  const cx=(x+goal.x)/2-dy*scale*.17,cy=(y+goal.y)/2+dx*scale*.17;
  trip.setAttribute("d",`M${x} ${y}Q${cx} ${cy} ${goal.x} ${goal.y}`);
  trip.classList.add("go");
}
