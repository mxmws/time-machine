// building / book / sound / famous per period (Commons "File:…" or Wikipedia titles), plus Paris 1925's hand-picked slots
const OTHER = {
  "paris-1900": {
    building: ["Grand Palais", "Exposition Universelle (1900)", "Pont Alexandre III"],
    book:     ["Cyrano de Bergerac (play)", "Claudine at School", "Arsène Lupin"],
    sound:    ["Claude Debussy", "Erik Satie", "Can-can"],
    famous:   ["Sarah Bernhardt", "Auguste Rodin", "Marie Curie"] },
  "paris-1925": {
    building: ["File:L'Exposition des arts décoratifs, Le pavillon de Ruhlmann dit du Collectionneur - A45494.jpg", "File:Paris-FR-75-Expo 1925 Arts décoratifs-le théâtre.jpg", "File:Paris-FR-75-Expo 1925 Arts décoratifs-pavillon des Magasins du Louvre.jpg"],
    canvas:   ["File:Fernand léger, la lettura, 1924.jpg", "File:Juan Gris - Le livre rouge (The Red Book) (1925).jpeg", "File:Robert Delaunay, Rythmes sans fin - La Tour Eiffel, 1926.jpg"],
    book:     ["File:JoyceUlysses2.jpg", "File:The Sun Also Rises (1st ed. cover).jpg", "File:Edition originale du Manifeste du surréalisme éditée le 15 octobre 1924.png"],
    sound:    ["File:1920s street gramophone player.jpg", "File:Ballets suédois.jpg", "File:Josephine Baker bij een feest van Parijse atelier-meisjes (Midinettes), SFA022000113.jpg"],
    street:   ["File:Richard Courtney, Paris - La Place de l'Opéra 1, 1920s.jpg", "File:Pluie à Paris, juin 1925 - btv1b531509477.jpg", "File:Paris, 19-6-25 (la rue Richer, prise du balcon de l'agence Rol) - btv1b531498555.jpg"],
    famous:   ["Josephine Baker", "File:Coco Chanel, ca 1920.jpg", "File:Jean Cocteau b Meurisse 1923.jpg"] },
  "paris-1966": {
    building: ["Maison de la Radio", "CNIT", "UNESCO Headquarters"],
    book:     ["Asterix", "René Goscinny", "Marguerite Duras"],
    sound:    ["File:SylvieVartan-1966.jpg", "Jacques Brel", "France Gall"],
    famous:   ["Brigitte Bardot", "Charles de Gaulle", "Françoise Hardy"] },
  "london-1900": {
    building: ["Tower Bridge", "Harrods", "The Ritz London"],
    book:     ["The War of the Worlds", "The Hound of the Baskervilles", "J. M. Barrie"],
    sound:    ["Edward Elgar", "Music hall", "Marie Lloyd"],
    famous:   ["Queen Victoria", "Oscar Wilde", "Emmeline Pankhurst"] },
  "london-1925": {
    building: ["Bush House", "Selfridges", "Wembley Stadium (1923)"],
    book:     ["Mrs Dalloway", "The Murder of Roger Ackroyd", "Winnie-the-Pooh"],
    sound:    ["Charleston (dance)", "Jack Hylton", "Gramophone record"],
    famous:   ["Virginia Woolf", "Charlie Chaplin", "Agatha Christie"] },
  "london-1966": {
    building: ["BT Tower", "Barbican Estate", "Centre Point"],
    book:     ["Ian Fleming", "Jean Rhys"],
    sound:    ["The Beatles", "File:Rolling Stones 1965.jpg", "The Kinks"],
    famous:   ["File:Twiggy 1967.jpg", "File:Actor Michael Caine 1967 (JOKAHBL3E H04-1).tif", "Bobby Moore"] },
  "new-york-1900": {
    building: ["Flatiron Building", "Brooklyn Bridge", "Ellis Island"],
    book:     ["The House of Mirth", "Sister Carrie", "The Wonderful Wizard of Oz"],
    sound:    ["Scott Joplin", "Tin Pan Alley", "Ragtime"],
    famous:   ["Harry Houdini", "Nikola Tesla", "Mark Twain"] },
  "new-york-1925": {
    building: ["American Radiator Building", "Woolworth Building"],
    book:     ["The Great Gatsby", "Manhattan Transfer (novel)", "Langston Hughes"],
    sound:    ["Duke Ellington", "Rhapsody in Blue", "Bessie Smith"],
    famous:   ["Charles Lindbergh", "Louis Armstrong", "Clara Bow"] },
  "new-york-1966": {
    building: ["File:Pan Am Building from Empire State Building (1965) (4611665772).jpg", "Lincoln Center", "Seagram Building"],
    book:     ["In Cold Blood", "Betty Friedan", "Jacqueline Susann"],
    sound:    ["File:Bob Dylan 1963 promo photo by Don Hunstein.jpg", "The Velvet Underground", "The Supremes"],
    famous:   ["Martin Luther King Jr.", "Muhammad Ali", "Andy Warhol"] },
  "berlin-1900": {
    building: ["Berlin Cathedral", "Reichstag building", "Kaufhaus des Westens"],
    book:     ["Buddenbrooks", "Effi Briest", "The Weavers (play)"],
    sound:    ["Arthur Nikisch", "Paul Lincke", "Richard Strauss"],
    famous:   ["Wilhelm II, German Emperor", "Robert Koch", "Gerhart Hauptmann"] },
  "berlin-1925": {
    building: ["Hufeisensiedlung", "Einstein Tower", "Shell-Haus"],
    book:     ["Berlin Alexanderplatz", "Emil and the Detectives", "Steppenwolf (novel)"],
    sound:    ["The Threepenny Opera", "Kurt Weill", "Friedrich Hollaender"],
    famous:   ["Albert Einstein", "Bertolt Brecht", "Anita Berber"] },
  "berlin-1966": {
    building: ["Berlin Wall", "Berliner Philharmonie", "Berlin TV Tower"],
    book:     ["Heinrich Böll", "Christa Wolf", "Uwe Johnson"],
    sound:    ["File:Nielebock und Drafi Deutscher 1964.jpg", "Kraftwerk", "Hildegard Knef"],
    famous:   ["Willy Brandt", "John F. Kennedy", "Romy Schneider"] },
  "vienna-1900": {
    building: ["Vienna Secession", "Karlsplatz Stadtbahn Station", "Looshaus"],
    book:     ["The Interpretation of Dreams", "La Ronde (play)", "Die Fackel"],
    sound:    ["Vienna State Opera", "Gustav Mahler", "Viennese waltz"],
    famous:   ["Gustav Klimt", "Sigmund Freud", "Empress Elisabeth of Austria"] },
  "vienna-1925": {
    building: ["Karl-Marx-Hof"],
    book:     ["The Man Without Qualities", "Radetzky March (novel)", "The Last Days of Mankind"],
    sound:    ["Alban Berg", "Arnold Schoenberg"],
    famous:   ["Stefan Zweig", "Karl Kraus (writer)", "Joseph Roth"] },
  "vienna-1966": {
    building: ["Wiener Stadthalle", "Donauturm", "Musikverein"],
    book:     ["Ingeborg Bachmann", "Thomas Bernhard"],
    sound:    ["File:Eurovisie Songfestival 1966 te Luxemburg. De winnaar Udo Jürgens met de winnares, Bestanddeelnr 918-9215.jpg", "Vienna Boys' Choir", "Helmut Qualtinger"],
    famous:   ["File:Bruno Kreisky mit UN-Generalsekretär Uthant, 3.9.1962.jpg", "Romy Schneider", "File:Senta Berger in 'The Secret Ways', 1961.jpg"] },
};
