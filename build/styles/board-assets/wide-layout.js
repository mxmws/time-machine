// Added to the shared arranger for the desks. Pack the map as part of the
// right-hand rows so a photo and the map can use the same horizontal band.
const fillRight = (leftKeys, rightKeys) => {
  const y = tb + 2.5;
  for (const w of [43, 51, 59]) {
    const x = L0 + w + G;
    const rightZone = { x, y, w: R1 - x, h: mb - y };
    if (rightZone.w < 23 || rightZone.h < 25) continue;
    const left = packL(leftKeys, { x: L0, y: top, w, h: bottom - top });
    const right = packRows([...rightKeys, "map"], rightZone, K, G, 3, { map: [21, 100] });
    if (!right) continue;
    const { map, ...rightPhotos } = right.box;
    const all = { ...left.box, ...rightPhotos };
    if (map.w < 19 || map.h < 14 || ar2(map) > 2 * Math.max(...Object.values(all).map(ar2))) continue;
    add(all, map, left.dist + right.dist);
  }
};
if (keys.length > 1 && keys.length < 6) {
  if (main.length && side.length) fillRight(main, side);
  if (!main.length) fillRight(keys.slice(0, 1), keys.slice(1));
  for (const key of main) {
    const left = main.filter(k => k !== key);
    if (left.length) fillRight(left, [...side, key].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b)));
  }
}
