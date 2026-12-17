const questionsByCategory = {
  croatia: [
    ["What is the capital of Croatia?", "Zagreb"],
    ["Which sea borders Croatia’s coast?", "Adriatic", ["Adriatic Sea"]],
    ["What is the official language of Croatia?", "Croatian", ["Hrvatski"]],
    ["What currency did Croatia adopt in 2023?", "Euro"],
    ["What was Croatia’s currency before the euro?", "Kuna", ["Croatian kuna"]],
    [
      "What pattern forms the central shield on Croatia’s flag?",
      "Checkerboard",
      ["Chequerboard", "Šahovnica"],
    ],
    ["Which Croatian city grew around Diocletian’s Palace?", "Split"],
    [
      "Which walled Croatian city was the centre of the Republic of Ragusa?",
      "Dubrovnik",
    ],
    [
      "Which Croatian city is famous for its Roman amphitheatre called the Arena?",
      "Pula",
    ],
    ["Which Croatian city has the Sea Organ on its waterfront?", "Zadar"],
    ["In which Croatian city is the Cathedral of St James?", "Šibenik"],
    [
      "Which Istrian town is home to the Euphrasian Basilica?",
      "Poreč",
      ["Parenzo"],
    ],
    [
      "Which UNESCO-listed town lies on an islet west of Split, beside Čiovo?",
      "Trogir",
    ],
    [
      "Which Croatian national park is famous for 16 lakes connected by waterfalls?",
      "Plitvice",
      ["Plitvice Lakes", "Plitvička jezera"],
    ],
    [
      "Which river gives its name to the national park around Skradinski Buk?",
      "Krka",
    ],
    [
      "Which Croatian archipelago is protected by a national park of the same name?",
      "Kornati",
    ],
    [
      "Which Croatian national park has two saltwater lakes on an island near Dubrovnik?",
      "Mljet",
    ],
    [
      "Which national park in the Velebit mountains includes the Velika Paklenica gorge?",
      "Paklenica",
    ],
    ["On which Croatian island is the Zlatni Rat beach?", "Brač"],
    ["On which island is the UNESCO-listed Stari Grad Plain?", "Hvar"],
    [
      "Which Croatian island lends its name to a famous sheep’s-milk cheese called paški sir?",
      "Pag",
    ],
    ["Which island lies across the Pelješac Channel from Orebić?", "Korčula"],
    [
      "Which Croatian peninsula borders Slovenia near Umag?",
      "Istria",
      ["Istra"],
    ],
    [
      "Which Croatian peninsula is home to Orebić and the vineyards of Dingač?",
      "Pelješac",
    ],
    [
      "Which fortified town on Pelješac is known for its long walls and salt pans?",
      "Ston",
    ],
    [
      "Which Croatian city lies on the Drava and contains the old fortress quarter of Tvrđa?",
      "Osijek",
    ],
    [
      "Which city at the mouth of the Vuka River is known for its water tower?",
      "Vukovar",
    ],
    [
      "Which major port city on Kvarner Bay is home to Trsat Castle?",
      "Rijeka",
      ["Fiume"],
    ],
    [
      "Which resort town near Rijeka is known for the Villa Angiolina?",
      "Opatija",
    ],
    ["Which river runs through Zagreb?", "Sava"],
    [
      "Which mountain rises just north of Zagreb and has Sljeme as its highest peak?",
      "Medvednica",
    ],
    [
      "What is the name of Zagreb’s main square named after a Croatian ban?",
      "Ban Jelačić Square",
      ["Trg bana Jelačića", "Jelačić Square"],
    ],
    [
      "What is the name of the farmers’ market just north of Zagreb’s main square?",
      "Dolac",
    ],
    ["In which Croatian village was Nikola Tesla born?", "Smiljan"],
    [
      "Which Croatian region includes Osijek, Đakovo and Vinkovci?",
      "Slavonia",
      ["Slavonija"],
    ],
    [
      "Which mountain contains the highest point in Croatia?",
      "Dinara",
      ["Sinjal"],
    ],
    ["In which Croatian city is the Museum of Broken Relationships?", "Zagreb"],
    [
      "Which Croatian island is connected to the mainland by a bridge near Kraljevica?",
      "Krk",
    ],
    [
      "Which Croatian town is famous for its medieval old town and rocky peninsula below the Church of St Euphemia?",
      "Rovinj",
      ["Rovigno"],
    ],
    [
      "Which Croatian city lies where the Korana flows into the Kupa and is known for its four rivers?",
      "Karlovac",
    ],
  ],
  serbia: [
    ["What is the capital of Serbia?", "Belgrade", ["Beograd"]],
    ["What currency is used in Serbia?", "Dinar", ["Serbian dinar", "RSD"]],
    [
      "What language is the official language of Serbia?",
      "Serbian",
      ["Srpski"],
    ],
    [
      "Alongside Latin script, which alphabet is widely used to write Serbian?",
      "Cyrillic",
      ["Cyrillic alphabet", "Ćirilica"],
    ],
    ["Which river joins the Danube in Belgrade?", "Sava"],
    [
      "Which city is the administrative centre of Serbia’s Vojvodina province?",
      "Novi Sad",
    ],
    [
      "Which fortress overlooks the Danube opposite central Novi Sad?",
      "Petrovaradin",
      ["Petrovaradin Fortress"],
    ],
    ["What is the name of the park next to Belgrade Fortress?", "Kalemegdan"],
    [
      "Which Belgrade pedestrian street is named after Prince Mihailo?",
      "Knez Mihailova",
      ["Knez Mihailova Street"],
    ],
    [
      "Which saint gives his name to the large Orthodox church on Belgrade’s Vračar hill?",
      "Saint Sava",
      ["Sava", "Sveti Sava"],
    ],
    [
      "Which hill south of Belgrade is topped by a telecommunications tower and the Monument to the Unknown Hero?",
      "Avala",
    ],
    [
      "Which Belgrade district on the Danube is home to the Gardoš Tower?",
      "Zemun",
    ],
    [
      "In which Serbian city was the Roman emperor Constantine the Great born?",
      "Niš",
      ["Naissus"],
    ],
    [
      "Which Serbian city lies on the Lepenica River and is known for the Zastava car factory?",
      "Kragujevac",
    ],
    [
      "Which northern Serbian city is famous for its Art Nouveau City Hall and lies near Lake Palić?",
      "Subotica",
    ],
    [
      "Which lake and resort lie just east of Subotica?",
      "Palić",
      ["Lake Palić", "Palić Lake"],
    ],
    [
      "Which Serbian town on the Danube has a large triangular fortress built for Despot Đurađ Branković?",
      "Smederevo",
    ],
    [
      "Which Danube town gives its name to the fortress at the western entrance to the Iron Gates?",
      "Golubac",
      ["Golubac Fortress"],
    ],
    [
      "What is the Serbian name for the Danube gorge known as the Iron Gates?",
      "Đerdap",
      ["Djerdap", "Iron Gates"],
    ],
    [
      "Which river flows through the Iron Gates gorge between Serbia and Romania?",
      "Danube",
      ["Dunav"],
    ],
    [
      "Which river forms much of the border between Serbia and Bosnia and Herzegovina?",
      "Drina",
    ],
    [
      "What is the name of the northern Serbian province that includes Novi Sad and Subotica?",
      "Vojvodina",
    ],
    [
      "Which mountain in Vojvodina is known for its Orthodox monasteries?",
      "Fruška Gora",
    ],
    [
      "Which Serbian mountain region has the well-known ski resort around Pančić’s Peak?",
      "Kopaonik",
    ],
    [
      "Which western Serbian mountain and resort has a name that means golden pine?",
      "Zlatibor",
    ],
    [
      "Which national park in western Serbia includes the Banjska Stena viewpoint over the Drina?",
      "Tara",
      ["Tara National Park"],
    ],
    [
      "Which Serbian river is famous for the dramatic meanders in its special nature reserve near Sjenica?",
      "Uvac",
    ],
    [
      "Which Serbian spa town near Kraljevo is home to the Bridge of Love?",
      "Vrnjačka Banja",
    ],
    [
      "Which Serbian village is the main departure point for the Šargan Eight railway?",
      "Mokra Gora",
    ],
    [
      "Which medieval monastery founded by Stefan Nemanja is known for its white marble Church of the Virgin?",
      "Studenica",
      ["Studenica Monastery"],
    ],
    [
      "What is the name of the Roman palace site near Zaječar associated with Emperor Galerius?",
      "Gamzigrad",
      ["Felix Romuliana", "Gamzigrad-Romuliana"],
    ],
    [
      "Which historic Serbian town is home to the Patriarchal Court and the Four Lions Fountain?",
      "Sremski Karlovci",
    ],
    [
      "What is the name of the roasted pepper spread often served with grilled food in Serbia?",
      "Ajvar",
    ],
    [
      "What is the name of the creamy dairy spread often served with bread in Serbia?",
      "Kajmak",
      ["Kaymak"],
    ],
    [
      "What is the name of the Serbian cornbread traditionally made from cornmeal?",
      "Proja",
      ["Proya"],
    ],
    [
      "What is the name of the Serbian cheese pie made with layers of thin pastry?",
      "Gibanica",
    ],
    [
      "What is the name of the Serbian fruit brandy made from plums?",
      "Šljivovica",
      ["Slivovitz", "Plum rakija"],
    ],
    [
      "What is the name of the grilled Balkan meat patty often served in a flatbread in Serbia?",
      "Pljeskavica",
    ],
    [
      "Which city in southern Serbia is especially associated with its style of grilled meats and roštilj?",
      "Leskovac",
    ],
    [
      "What is the Serbian name for a family’s celebration of its patron saint?",
      "Slava",
      ["Krsna slava"],
    ],
  ],
  europe: [
    [
      "Which European capital stands on both sides of the Danube and includes Buda and Pest?",
      "Budapest",
    ],
    ["What is the capital of Slovenia?", "Ljubljana"],
    ["What is the capital of Montenegro?", "Podgorica"],
    ["What is the capital of North Macedonia?", "Skopje"],
    ["What is the capital of Bosnia and Herzegovina?", "Sarajevo"],
    ["What is the capital of Albania?", "Tirana"],
    ["What is the capital of Bulgaria?", "Sofia"],
    ["What is the capital of Romania?", "Bucharest", ["București"]],
    ["Which city is the capital of Slovakia?", "Bratislava"],
    ["What is the capital of Lithuania?", "Vilnius"],
    ["Which country has Riga as its capital?", "Latvia"],
    ["Which country has Tallinn as its capital?", "Estonia"],
    ["In which European capital can you see the Brandenburg Gate?", "Berlin"],
    ["In which European capital is the Atomium located?", "Brussels"],
    ["In which city can you visit the Colosseum?", "Rome", ["Roma"]],
    ["Which city is home to the Uffizi Gallery?", "Florence", ["Firenze"]],
    ["In which Spanish city is the Sagrada Família basilica?", "Barcelona"],
    ["Which Spanish city is home to the Alhambra?", "Granada"],
    [
      "Which Portuguese capital stands at the mouth of the Tagus?",
      "Lisbon",
      ["Lisboa"],
    ],
    ["Which city is home to the Parthenon on its Acropolis?", "Athens"],
    [
      "Which city is home to Charles Bridge over the Vltava?",
      "Prague",
      ["Praha"],
    ],
    [
      "Which European capital is home to Schönbrunn Palace?",
      "Vienna",
      ["Wien"],
    ],
    [
      "Which city is home to the Little Mermaid statue by its harbour?",
      "Copenhagen",
    ],
    [
      "Which capital lies on the northern shore of the Gulf of Finland?",
      "Helsinki",
    ],
    [
      "Which European capital includes the historic district of Gamla Stan?",
      "Stockholm",
    ],
    ["Which Norwegian capital lies at the head of the Oslofjord?", "Oslo"],
    [
      "In which country is the Blue Lagoon geothermal spa near Grindavík?",
      "Iceland",
    ],
    [
      "Which European country is famous for its western fjords and the city of Bergen?",
      "Norway",
    ],
    ["In which country is the medieval city of Bruges?", "Belgium"],
    ["In which country is the mountain town of Zermatt?", "Switzerland"],
    ["Which country uses the zloty as its currency?", "Poland"],
    ["Which country uses the forint as its currency?", "Hungary"],
    [
      "Which currency did Austria use before the euro?",
      "Schilling",
      ["Austrian schilling"],
    ],
    ["Which European country has the cities of Cork and Galway?", "Ireland"],
    ["In which country is the region of Transylvania?", "Romania"],
    ["In which country is the historic port city of Kotor?", "Montenegro"],
    ["In which European country is Lake Bled?", "Slovenia"],
    [
      "In which city does the bridge called Stari Most cross the Neretva?",
      "Mostar",
    ],
    [
      "Which river flows through Vienna, Bratislava, Budapest and Belgrade?",
      "Danube",
    ],
    ["Which river runs through central London?", "Thames"],
    ["Which river runs through central Paris?", "Seine"],
    [
      "Which river crosses Rome and reaches the sea near Ostia?",
      "Tiber",
      ["Tevere"],
    ],
    ["Which river flows through Cologne?", "Rhine", ["Rhein"]],
    [
      "Which sea separates Sweden and Finland from the three Baltic states?",
      "Baltic Sea",
      ["Baltic"],
    ],
    [
      "Which sea lies to the west of Georgia and east of Bulgaria?",
      "Black Sea",
    ],
    [
      "What strait separates southern Spain from northern Morocco?",
      "Strait of Gibraltar",
      ["Gibraltar"],
    ],
    [
      "What mountain range forms much of the natural border between Spain and France?",
      "Pyrenees",
    ],
    ["Which mountain range runs down the Italian peninsula?", "Apennines"],
    [
      "Which mountain range curves through Slovakia, Ukraine and Romania?",
      "Carpathians",
    ],
    ["Which Italian island is home to Mount Etna?", "Sicily", ["Sicilia"]],
    [
      "Which Greek island is home to the palace of Knossos?",
      "Crete",
      ["Kriti"],
    ],
    ["In which country is the Leaning Tower of Pisa?", "Italy"],
    [
      "In which country did flamenco develop, particularly in Andalusia?",
      "Spain",
    ],
    [
      "Which Italian city is especially associated with the origin of the Margherita pizza?",
      "Naples",
      ["Napoli"],
    ],
    ["Which country is the traditional home of feta cheese?", "Greece"],
    ["Which country is associated with the stew called goulash?", "Hungary"],
    ["Which Portuguese city gave its name to port wine?", "Porto", ["Oporto"]],
    [
      "Which Swiss cheese takes its name from the town of Gruyères and is often used in fondue?",
      "Gruyère",
    ],
    [
      "Which country is home to the Giant’s Causeway, on the coast of County Antrim?",
      "Northern Ireland",
      ["United Kingdom", "UK"],
    ],
    [
      "Which flower is famously displayed each spring at Keukenhof in the Netherlands?",
      "Tulip",
      ["Tulips"],
    ],
  ],
  general: [
    [
      "Which Japanese dish uses vinegared rice and often includes fish or vegetables?",
      "Sushi",
    ],
    [
      "What is the main ingredient in hummus?",
      "Chickpeas",
      ["Chickpea", "Garbanzo beans"],
    ],
    ["Which fruit is mashed to make guacamole?", "Avocado", ["Avocados"]],
    [
      "What type of leaf is used to make traditional Japanese matcha powder?",
      "Green tea",
      ["Tea leaves", "Green tea leaves"],
    ],
    [
      "Which spice gives many curry blends their bright yellow colour?",
      "Turmeric",
    ],
    [
      "Which plant’s beans are used to make chocolate?",
      "Cacao",
      ["Cocoa", "Cacao tree"],
    ],
    [
      "Which fruit is traditionally fermented to make cider?",
      "Apples",
      ["Apple"],
    ],
    [
      "What ingredient is fermented to make kimchi most commonly?",
      "Cabbage",
      ["Napa cabbage", "Chinese cabbage"],
    ],
    ["What main grain is used to make risotto?", "Rice"],
    [
      "What is the Latin American caramel-like spread made from milk and sugar called?",
      "Dulce de leche",
    ],
    ["What seaweed sheet is wrapped around many sushi rolls?", "Nori"],
    [
      "What type of pastry is used in traditional baklava?",
      "Filo",
      ["Phyllo", "Filo pastry"],
    ],
    [
      "Which bean is used to make tofu?",
      "Soybean",
      ["Soy", "Soybeans", "Soya"],
    ],
    ["What creamy spread is made from ground sesame seeds?", "Tahini"],
    [
      "Which South Asian country is widely associated with the birthplace of yoga?",
      "India",
    ],
    ["In which country is the Taj Mahal?", "India"],
    [
      "In which country are the Great Pyramid and the Great Sphinx of Giza?",
      "Egypt",
    ],
    ["In which country is the ancient city of Petra?", "Jordan"],
    ["In which country is the mountain citadel of Machu Picchu?", "Peru"],
    ["In which country is the temple complex of Angkor Wat?", "Cambodia"],
    [
      "In which city is the landmark Opera House beside Sydney Harbour?",
      "Sydney",
    ],
    ["In which country is Mount Fuji?", "Japan"],
    ["In which country is the Serengeti National Park?", "Tanzania"],
    ["In which country is the city of Marrakech?", "Morocco"],
    ["Which country has Brasília as its capital?", "Brazil"],
    ["Which city is the capital of Argentina?", "Buenos Aires"],
    [
      "Which tropical forest spans much of northern Brazil?",
      "Amazon rainforest",
      ["Amazon"],
    ],
    [
      "Which desert covers much of northern Africa?",
      "Sahara",
      ["Sahara Desert"],
    ],
    [
      "Which mountain range separates the Indian subcontinent from the Tibetan Plateau?",
      "Himalayas",
      ["Himalaya"],
    ],
    [
      "Which waterway connects the Mediterranean and Red seas?",
      "Suez Canal",
      ["Suez"],
    ],
    [
      "Which sea separates the Arabian Peninsula from much of northeastern Africa?",
      "Red Sea",
    ],
    [
      "Which ocean borders both the east coast of Africa and the west coast of Australia?",
      "Indian Ocean",
    ],
    ["Which African river flows through Cairo?", "Nile", ["Nile River"]],
    ["Which country is home to Mount Kilimanjaro?", "Tanzania"],
    [
      "Which barrier reef lies off the coast of Queensland?",
      "Great Barrier Reef",
    ],
    ["Which animal has the longest neck of any living land animal?", "Giraffe"],
    [
      "Which large flightless bird is native to Australia and appears on its coat of arms?",
      "Emu",
    ],
    [
      "Which black-and-white bear is famous for eating bamboo?",
      "Giant panda",
      ["Panda"],
    ],
    [
      "What is the name of the movement of water from a liquid into a gas?",
      "Evaporation",
    ],
    [
      "Which gas in the air do plants absorb for photosynthesis?",
      "Carbon dioxide",
      ["CO2"],
    ],
    [
      "What force keeps planets in orbit around the Sun?",
      "Gravity",
      ["Gravitation"],
    ],
    ["Which planet is closest to the Sun?", "Mercury"],
    ["Which planet has the most prominent system of rings?", "Saturn"],
    [
      "What part of a plant usually absorbs water from the soil?",
      "Roots",
      ["Root"],
    ],
    ["What is the natural satellite of Earth called?", "Moon"],
    ["What organ pumps blood throughout the human body?", "Heart"],
    [
      "What coloured part of the eye controls how much light enters the pupil?",
      "Iris",
    ],
    [
      "What is the Italian word for the frozen dessert often compared to ice cream?",
      "Gelato",
    ],
    [
      "What is the main raw material in traditional paper made from wood?",
      "Wood pulp",
      ["Pulp", "Cellulose"],
    ],
    ["What device is used to measure air pressure?", "Barometer"],
  ],
};

export const curatedQuestions = Object.entries(questionsByCategory).flatMap(
  ([category, questions]) =>
    questions.map(([question, answer, aliases], index) => ({
      id: `curated-${category}-${index + 1}`,
      category,
      question,
      answer,
      ...(aliases && { aliases }),
    })),
);
