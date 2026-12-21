cd /tmp/tp
R='rue|boulevard|avenue|place|street|str\.|straße|strasse|platz|road|broadway|square|graben|ring|linden|allee|damm|gasse|bridge|pont|traffic|verkehr|corner|view|scene|tram|omnibus|bus|kiosk|market|markt|crowd|passant|circus|hill|lane|quai|piccadilly|strand|regent|oxford|fifth|times|bowery|ecke|bahnhof|stadt'
for p in "paris-1900|1900 in Paris" "paris-1966|1966 in Paris" "london-1900|1900 in London" "london-1925|1925 in London" "london-1966|1966 in London" "new-york-1900|1900 in New York City" "new-york-1925|1925 in New York City" "new-york-1966|1966 in New York City" "berlin-1900|1900 in Berlin" "berlin-1925|1925 in Berlin" "berlin-1966|1966 in Berlin" "vienna-1900|1900 in Vienna" "vienna-1925|1925 in Vienna" "vienna-1966|1966 in Vienna"; do
  id="${p%%|*}"; cat="${p#*|}"
  mkdir -p "s-$id"
  node pool.js "s-$id" "$R" "cat:$cat"
  python -I sheet.py "s-$id" 2>/dev/null
done
mkdir -p i1966b
node pool.js i1966b - "cat:1960s interiors" "cat:Interiors in the 1960s" "cat:Living rooms in the 1960s"
python -I sheet.py i1966b 2>/dev/null
echo ALLDONE
