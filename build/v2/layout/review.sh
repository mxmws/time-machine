#!/bin/bash
# before/after screenshots for the review folder: the page before the layout work (review-before.html, the committed site copy) and now
set -e
cd build/v2/layout
R=review
shots() { PAGE=/review-before.html node shot.js $R/before "$@"; node shot.js $R/after "$@"; }
# sparse boards
shots 1440x900 en alexandria-2020s,amman-1980s,amman-1990s,santiago-1920s,luxor-1920s,kyoto-1950s,addis-ababa-1940s
shots 390x844 en alexandria-2020s,amman-1980s,luxor-1920s,kinshasa-1950s,santiago-1920s
shots 844x390 en addis-ababa-1940s,amman-1990s
# full boards
shots 1440x900 en paris-1920s,havana-1930s
shots 390x844 en paris-1920s,tokyo-1940s
# fanned out (every pile open at once)
shots 1440x900 en paris-1920s,jerusalem-2000s open
shots 390x844 en paris-1920s open
shots 1024x768 en amman-1990s open
# one sample per language, sizes spread over the list
shots 1920x1080 en london-1920s
shots 1366x768 de berlin-1920s
shots 390x844 zh shanghai-1930s
shots 1280x800 hi delhi-1950s
shots 844x390 es buenos-aires-1920s
shots 1024x768 fr paris-1900s
shots 1440x900 ar cairo-1920s
shots 360x640 bn dhaka-1970s
shots 820x1180 pt rio-de-janeiro-1950s
shots 1440x900 ru moscow-1960s
shots 390x844 ur lahore-1910s
shots 820x1180 fr berlin-1960s
# worst cases found by the full runs
shots 1920x1080 en seattle-1920s
shots 1440x900 en philadelphia-1920s
shots 820x1180 en casablanca-1940s
shots 844x390 en kinshasa-1930s
shots 360x640 fr moscow-1930s
shots 1366x768 ur yerevan-1900s
shots 820x1180 ur kinshasa-1950s
# one pile hovered (fanned out) at the board's edge
shots 1440x900 en paris-1920s hover=0
shots 390x844 en paris-1920s hover=4
