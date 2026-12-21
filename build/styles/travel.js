// Start the visible cards of the next board as soon as the player travels.
// Keep the original route across the map, and carry the whole map with time changes.
async function go(to, dx, dy, time) {
  if (!to || busy || to === current) return;
  busy = true;
  try {
    const layers = current.place === to.place ? [$content, $map] : [$content];
    const distance = scene === "pinewood" ? 14 : scene === "sunroom" ? 24 : 32;
    const pose = n => ({
      opacity: n ? 0 : 1,
      transform: "translate3d(" + n*dx*distance + "px," + n*dy*distance + "px,0) scale(" +
        (n && time ? 1 + .015*n : 1) + ")"
    });
    const glide = (start, end, duration, easing) => Promise.all(layers.map(el =>
      el.animate([pose(start),pose(end)], { duration, easing }).finished.catch(() => {})
    ));
    if (!calm.matches) {
      const first = Object.values(to.slots).filter(arr => arr.length).map(arr => {
        const im = new Image();
        im.src = imgUrl(arr[0], 960);
        return im.decode().catch(() => {});
      });
      // Never hold the outgoing board for a slow response.
      await Promise.race([Promise.all(first), new Promise(r => setTimeout(r, 55))]);
      await glide(0, -1, 150, "cubic-bezier(.42,0,.85,.58)");
    }
    cameFrom = current;
    render(to);
    if (!calm.matches) await glide(1, 0, 330, "cubic-bezier(.17,.8,.25,1)");
  } finally { busy = false; }
}
