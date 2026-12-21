# Time Machine scene settings

Open [the eight examples](../examples.html) or [the full atlas](../atlas.html) directly in a browser. Use the arrows beside Scenes to visit the examples without reloading. The sliders icon opens the editor. Edits follow the board within that tab until a reload or a trip to the gallery. **Copy JSON** copies the current board. **Export all** downloads the existing overrides plus edits from this tab. The editor uses English labels.

## What changes

The scene is a stylized illustration. Each board starts from its city, country, latitude, and year. A stable seed keeps the scenery consistent between visits. The same palette drives the Canvas landscape, map, card borders, signs, and date controls. The original counter animation still follows the actual era. Changing the illustration leaves the historical content alone.

[boards.json](boards.json) is a dictionary of partial overrides keyed by the exact board slug. This example changes just two settings.

```json
{
  "paris-1920s": { "night": 74, "warmth": 90 }
}
```

| Setting | Range or choices |
| --- | --- |
| palette | linden, plum, lapis, river, ochre, sakura, iris, copper, pine, tile |
| design | stone, ink, print, nouveau, deco, metro, neon, glass |
| skyline | dunes, oldtown, domes, eaves, roofs, towers |
| edges | clear, ivy, roses, blossom, palms, lamps, wires |
| night | 0 daylight through twilight to 100 night |
| warmth | 0 cool to 100 warm |
| haze | 0 clear to 100 foggy |
| city | 0 low to 100 tall buildings |
| water | 0 dry ground, 1–100 increasing foreground water |
| foliage | 0–100 vegetation density for foregrounds with plants |

Numeric fields are integers. The skyline and foreground are separate from the city landmarks. The first hand-drawn landmarks are in [landmarks.js](landmarks.js). Other cities use the shared scenery and local variations. [settings.js](settings.js) contains the palette swatches, defaults, and allowed fields.

## Later batch tuning

Run from the timeline directory. The command below prints 20 boards starting at offset 0 with their English titles, historic aliases, current values, allowed fields, and a short instruction for a model. Increase the offset for the next group. It makes no API calls.

```powershell
node build/styles/catalog.js batch 0 20
```

Ask for one JSON object per group. Merge each returned board's fields into its existing entry by slug, keeping fields it omitted. Save the combined dictionary as a candidate file. Check it before replacing the local overrides.

```powershell
node build/styles/catalog.js check candidate.json
```

After putting the approved values into `styles/atlas/boards.json`, rebuild the previews. This embeds the overrides for direct local use. It leaves the original Time Machine and publishing files in place.

```powershell
node build/styles/build.js
```

The example gallery shows captured previews. If the eight examples change, refresh those captures with Python Playwright.

```powershell
python build/styles/preview.py atlas:paris-1900s atlas:paris-1920s atlas:berlin-1920s atlas:london-1900s atlas:tokyo-1850 atlas:tokyo-1980s atlas:cairo-2500-bc atlas:new-york-1930s
```
