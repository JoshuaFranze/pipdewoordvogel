# Pip de Woordvogel

Een kleine website voor de iPad waarmee kinderen uit groep 3 makkelijke Nederlandse woorden oefenen. De kinderen hoeven nog niet te kunnen lezen: ze zien een plaatje, horen het woord en zien het geschreven woord eronder. Onder elk plaatje staat ook het woord in hun thuistaal (Turks, Syrisch-Arabisch, Portugees of Engels), met een eigen luisterknop.

Er zijn 93 woorden in 8 categorieën: dieren, eten, buiten, spullen, in huis, lichaam, kleren en vervoer.

Pip, een vrolijk vogeltje, begeleidt het kind. Er zijn twee spelletjes:

- **Verbinden**: links staan plaatjes, rechts de Nederlandse woorden. Tik op een plaatje om het woord te horen. Onder elk plaatje staat het woord in de thuistaal, ook met een luisterknop. Het kind sleept een lijn van het bolletje bij het plaatje naar het bolletje bij het goede woord. Tikken kan ook: eerst het plaatje, dan het woord. Een woord kun je ook aantikken om te horen.
- **Sorteren**: stop het plaatje in de goede mand. Elke ronde zijn er twee manden van twee categorieën die je aan hebt staan.

Voor een goed antwoord krijgt het kind een sticker. Elke vijf stickers krijgt Pip iets nieuws om aan te trekken.

De site is gewoon HTML, CSS en JavaScript. Er is geen installatie, geen account en geen internet nodig tijdens de les, want alle plaatjes en geluiden staan in de site zelf.

## Lokaal openen (om te proberen)

De site werkt niet als je `index.html` dubbelklikt, omdat de browser dan de onderdelen niet wil laden. Start daarom even een klein servertje. Zet in een terminal in de map van het project:

```bash
python3 -m http.server
```

Open daarna in je browser <http://localhost:8000>. Stoppen doe je met Ctrl+C in de terminal.

## Online zetten met GitHub Pages

Zo kun je de site op de iPad openen zonder dat je laptop aanstaat.

1. Zet het project in een GitHub-repository en push het naar de branch `main`. Het lege bestand `.nojekyll` in de hoofdmap zorgt dat GitHub de bestanden ongewijzigd laat staan.
2. Ga in de repository naar **Settings** en dan naar **Pages**.
3. Kies bij **Source** voor *Deploy from a branch*.
4. Kies bij **Branch** `main` en de map `/ (root)`. Klik op **Save**.
5. Wacht een minuutje. Bovenaan de Pages-instellingen verschijnt het adres, ongeveer `https://jouwnaam.github.io/pipdewoordvogel/`.

Een gratis GitHub-account is genoeg. Let op: een gratis repository is openbaar, dus ook de site is dan voor iedereen te vinden. Er staan geen persoonsgegevens op de site (zie ook het stukje over profielen hieronder).

## Op de iPad op het beginscherm zetten

1. Open het adres van de site in **Safari** (niet in een andere browser).
2. Tik op de deelknop (het vierkantje met het pijltje omhoog).
3. Kies **Zet op beginscherm** en tik op **Voeg toe**.

Pip staat nu als app op het beginscherm en opent schermvullend, zonder adresbalk.

## De stemmen maken met Azure (gratis)

De geluiden zijn mp3-bestanden in de map `audio/`, gemaakt met de stemmen van Microsoft Azure Speech. Dat is een computerstem, maar wel een prettige. Je maakt ze één keer; daarna hoef je Azure niet meer te gebruiken. Zolang de mp3's er niet zijn, spreekt de iPad de woorden uit met de eigen stem van de browser. Dat werkt, maar klinkt minder mooi.

### Een gratis Azure Speech-resource maken

1. Maak een account op <https://portal.azure.com>. Je hebt hiervoor een creditcard nodig om je identiteit te bevestigen. Met het gratis prijsniveau betaal je niets.
2. Zoek bovenaan in de portal naar **Speech services** en kies **Create** (Maken).
3. Vul in:
   - **Subscription**: je abonnement (bijvoorbeeld *Azure subscription 1*).
   - **Resource group**: maak een nieuwe aan, bijvoorbeeld `pip`.
   - **Region**: kies bijvoorbeeld *West Europe*.
   - **Name**: een naam die je zelf verzint, bijvoorbeeld `pip-stemmen`.
   - **Pricing tier**: kies **Free F0**.
4. Klik op **Review + create** en daarna op **Create**. Als het klaar is, klik je op **Go to resource**.
5. Open links **Keys and Endpoint**. Kopieer **KEY 1** en onthoud de **Location/Region** (bijvoorbeeld `westeurope`).

Je sleutel is als een wachtwoord. Zet hem nooit in een bestand in het project en deel hem niet.

### Het script draaien

Je hebt [Node.js](https://nodejs.org) nodig (versie 18 of nieuwer). Zet in de terminal, in de map van het project, eerst je sleutel en regio:

```bash
export AZURE_SPEECH_KEY="plak-hier-je-sleutel"
export AZURE_SPEECH_REGION="westeurope"
```

Op Windows (PowerShell) gebruik je:

```powershell
$env:AZURE_SPEECH_KEY="plak-hier-je-sleutel"
$env:AZURE_SPEECH_REGION="westeurope"
```

Kijk eerst wat het script gaat doen, zonder iets te maken:

```bash
node tools/maak-geluiden.mjs --droog
```

En maak dan de geluiden:

```bash
node tools/maak-geluiden.mjs
```

Het script maakt een mp3 voor elk woord, elke categorie en elk zinnetje van Pip, in het Nederlands en in de vier thuistalen (ongeveer 525 bestanden). Het duurt een paar minuten. Bestaat een bestand al, dan slaat het script het over. Gaat er iets mis, draai het dan gewoon nog eens: alleen wat ontbreekt wordt opnieuw gemaakt.

Handige opties:

```bash
node tools/maak-geluiden.mjs --taal ar            # alleen Arabisch
node tools/maak-geluiden.mjs --alleen vis,maan    # alleen deze woorden
node tools/maak-geluiden.mjs --opnieuw            # alles opnieuw maken, ook bestaande bestanden
```

Het gratis niveau (F0) geeft ruim genoeg tekens per maand voor deze lijst.

### De uitspraak controleren

Een computerstem spreekt een los woord soms verkeerd uit. "bad" klonk eerst bijvoorbeeld als het Engelse woord ("bed"). Daarom zegt het script de stem nu altijd expliciet welke taal het is. Om alles na te lopen is er een tweede script. Dat laat Azure elke mp3 beoordelen, zoals bij een taalleerder: elke opname krijgt een score van 0 tot 100.

```bash
node tools/controleer-uitspraak.mjs
```

Hiervoor heb je `ffmpeg` nodig. De uitkomst komt in `tools/uitspraak-rapport.md`, met de laagste scores bovenaan. Daar staat ook of Azure het goede woord terughoorde. Een score van 70 tot 80 bij een heel kort woord is meestal prima. Luister bij twijfel zelf even. Klopt een woord echt niet, dan kun je bovenin `tools/maak-geluiden.mjs` bij `UITSPRAAK` een betere uitspraak opgeven, met klanken (IPA) of een andere spelling. Maak dat woord daarna opnieuw met `--opnieuw --alleen <woord>`.

Het Syrisch-Arabisch wordt beoordeeld als Saoedisch-Arabisch, omdat Azure Syrisch niet kan beoordelen. Daar zijn wat lagere scores dus normaal.

Bij Engels zijn de scores ook lager dan je zou verwachten (gemiddeld rond de 85). Dat komt doordat de Britse beoordeling van Azure eigenlijk met Amerikaanse klanken rekent: een Britse "car" zonder r telt dan als fout. Een Amerikaanse stem scoorde in een test zelfs hoger dan drie Britse stemmen. Kijk bij Engels daarom vooral of Azure het goede woord terughoort (kolom "gehoord"). Bij alle 104 Engelse opnames klopte dat.

### Portugees uit Brazilië in plaats van Portugal

Het script gebruikt standaard Europees Portugees (`pt-PT`). Komen je leerlingen uit Brazilië, dan pas je bovenin `tools/maak-geluiden.mjs` bij `pt` de stem aan naar `pt-BR-FranciscaNeural` en de `lang` naar `pt-BR`. Zet in `js/woorden.js` ook `bcp` van `pt` op `'pt-BR'`. Verwijder daarna de oude `audio/pt/`-bestanden en draai het script opnieuw.

## Eigen opnames gebruiken

Liever je eigen stem, of die van een ouder of collega? Dat kan voor elk woord apart.

1. Neem het woord op en bewaar het als **mp3**.
2. Geef het bestand de naam van het woord, bijvoorbeeld `vis.mp3`.
3. Zet het in de map van de taal: `audio/nl/vis.mp3`, `audio/tr/vis.mp3`, `audio/ar/vis.mp3`, `audio/pt/vis.mp3` of `audio/en/vis.mp3`.

Het script slaat bestaande bestanden over, dus je opname wordt niet overschreven. Het groetje van een thuistaal heet `hallo.mp3` (bijvoorbeeld `audio/ar/hallo.mp3`). De zinnetjes van Pip heten `pip-hallo.mp3`, `pip-goedzo.mp3` enzovoort; de namen vind je in `js/woorden.js`. Voor de categorie "in huis" is dat `inhuis.mp3`.

## Woorden toevoegen of aanpassen

Alle woorden staan in `js/woorden.js`. Een woord ziet er zo uit:

```js
w('vis', 'balık', 'سمكة', 'peixe', 'fish', 'dieren'),
```

De volgorde is: Nederlands woord (dit is ook de bestandsnaam), Turks, Arabisch, Portugees, Engels en de categorie. Voeg een regel toe op dezelfde manier. Dan nog twee dingen:

1. **Plaatje**: de site zoekt het plaatje op `img/woorden/<woord>.svg`. De plaatjes komen van [OpenMoji](https://openmoji.org). Zoek op de site een passend plaatje en klik erop: je ziet de hex-code, bijvoorbeeld `1F41F` voor de vis. Download de kleurenversie als SVG en bewaar die als `img/woorden/vis.svg`.
2. **Geluid**: draai `node tools/maak-geluiden.mjs`. Alleen de nieuwe woorden worden gemaakt.

Kies liever woorden met één duidelijk plaatje dat kinderen herkennen. Een nieuwe categorie vraagt iets meer werk: voeg hem toe aan `CATEGORIEEN` (met een plaatje in `img/categorie/`) en geef hem een kleur in `css/style.css` en `css/spellen.css` (zoek op `data-categorie`). Let op: een categorie mag niet hetzelfde id hebben als een woord, want ze delen dezelfde geluidsmap. Daarom heet de categorie "in huis" `inhuis`.

## De vertalingen laten controleren

De vertalingen zijn gemaakt zonder moedertaalspreker erbij. Laat ze daarom, voordat je ze in de klas gebruikt, nakijken door een ouder, collega of tolk die de taal spreekt. Vraag vooral of het een woord is dat een kind van zes echt zo zegt.

Let op bij het Arabisch: het staat in de **Syrische spreektaal**, niet in het formele Arabisch van boeken en het nieuws. Voorbeelden zijn جاجة (kip), طابة (bal) en تخت (bed). Een Syrische ouder herkent dit meteen. Bij de Arabische woorden staan geen klinkertekens; de stem leest ze zo voor.

Zet een vinkje of verbeter het woord in de kolom **Klopt?**. Pas fouten aan in `js/woorden.js` en maak het geluid van dat woord opnieuw (verwijder het mp3-bestand of gebruik `--opnieuw --alleen woord`).

### Checklijst

Kopieer deze tabel, of print hem, en geef hem mee.

| Nederlands | Turks | Arabisch (Syrisch) | Portugees | Engels | Klopt? |
|---|---|---|---|---|---|
| **dieren** (categorie) | hayvanlar | حيوانات | animais | animals |  |
| vis | balık | سمكة | peixe | fish |  |
| aap | maymun | قرد | macaco | monkey |  |
| kip | tavuk | جاجة | galinha | chicken |  |
| koe | inek | بقرة | vaca | cow |  |
| muis | fare | فارة | rato | mouse |  |
| eend | ördek | بطة | pato | duck |  |
| hond | köpek | كلب | cão | dog |  |
| kat | kedi | بسة | gato | cat |  |
| paard | at | حصان | cavalo | horse |  |
| schaap | koyun | خاروف | ovelha | sheep |  |
| uil | baykuş | بومة | coruja | owl |  |
| konijn | tavşan | أرنب | coelho | rabbit |  |
| **eten** (categorie) | yiyecekler | أكل | comida | food |  |
| ei | yumurta | بيضة | ovo | egg |  |
| kaas | peynir | جبنة | queijo | cheese |  |
| peer | armut | إجاصة | pera | pear |  |
| brood | ekmek | خبز | pão | bread |  |
| melk | süt | حليب | leite | milk |  |
| appel | elma | تفاحة | maçã | apple |  |
| banaan | muz | موزة | banana | banana |  |
| soep | çorba | شوربة | sopa | soup |  |
| ijs | dondurma | بوظة | gelado | ice cream |  |
| taart | pasta | كاتو | bolo | cake |  |
| druif | üzüm | عنب | uva | grape |  |
| wortel | havuç | جزرة | cenoura | carrot |  |
| **buiten** (categorie) | doğa | طبيعة | natureza | nature |  |
| maan | ay | قمر | lua | moon |  |
| zon | güneş | شمس | sol | sun |  |
| boom | ağaç | شجرة | árvore | tree |  |
| roos | gül | وردة | rosa | rose |  |
| ster | yıldız | نجمة | estrela | star |  |
| regen | yağmur | مطر | chuva | rain |  |
| sneeuw | kar | تلج | neve | snow |  |
| wolk | bulut | غيمة | nuvem | cloud |  |
| blad | yaprak | ورقة | folha | leaf |  |
| berg | dağ | جبل | montanha | mountain |  |
| zee | deniz | بحر | mar | sea |  |
| vuur | ateş | نار | fogo | fire |  |
| **spullen** (categorie) | eşyalar | أغراض | coisas | things |  |
| bal | top | طابة | bola | ball |  |
| boek | kitap | كتاب | livro | book |  |
| pen | kalem | قلم | caneta | pen |  |
| sleutel | anahtar | مفتاح | chave | key |  |
| schaar | makas | مقص | tesoura | scissors |  |
| lamp | lamba | لمبة | lâmpada | lamp |  |
| klok | saat | ساعة | relógio | clock |  |
| tas | çanta | شنتاية | mochila | bag |  |
| lepel | kaşık | معلقة | colher | spoon |  |
| kaars | mum | شمعة | vela | candle |  |
| cadeau | hediye | هدية | presente | present |  |
| trommel | davul | طبل | tambor | drum |  |
| **in huis** (categorie) | evde | بالبيت | em casa | at home |  |
| huis | ev | بيت | casa | house |  |
| deur | kapı | باب | porta | door |  |
| bed | yatak | تخت | cama | bed |  |
| stoel | sandalye | كرسي | cadeira | chair |  |
| bank | kanepe | كنباية | sofá | sofa |  |
| bad | küvet | بانيو | banheira | bath |  |
| wc | tuvalet | تواليت | sanita | toilet |  |
| raam | pencere | شباك | janela | window |  |
| spiegel | ayna | مراية | espelho | mirror |  |
| douche | duş | دوش | chuveiro | shower |  |
| tv | televizyon | تلفزيون | televisão | TV |  |
| zeep | sabun | صابون | sabonete | soap |  |
| **lichaam** (categorie) | vücut | جسم | corpo | body |  |
| hand | el | إيد | mão | hand |  |
| voet | ayak | إجر | pé | foot |  |
| oog | göz | عين | olho | eye |  |
| oor | kulak | أدن | orelha | ear |  |
| neus | burun | مناخير | nariz | nose |  |
| mond | ağız | تم | boca | mouth |  |
| been | bacak | رجل | perna | leg |  |
| tand | diş | سن | dente | tooth |  |
| tong | dil | لسان | língua | tongue |  |
| arm | kol | دراع | braço | arm |  |
| **kleren** (categorie) | kıyafetler | تياب | roupa | clothes |  |
| sok | çorap | جورب | meia | sock |  |
| jas | mont | جاكيت | casaco | coat |  |
| broek | pantolon | بنطلون | calças | trousers |  |
| jurk | elbise | فستان | vestido | dress |  |
| pet | şapka | كاب | boné | cap |  |
| schoen | ayakkabı | صباط | sapato | shoe |  |
| laars | çizme | جزمة | bota | boot |  |
| bril | gözlük | نظارة | óculos | glasses |  |
| sjaal | atkı | شال | cachecol | scarf |  |
| shirt | tişört | تيشيرت | t-shirt | T-shirt |  |
| want | eldiven | كفوف | luva | mitten |  |
| **vervoer** (categorie) | taşıtlar | مواصلات | transportes | transport |  |
| auto | araba | سيارة | carro | car |  |
| bus | otobüs | باص | autocarro | bus |  |
| fiets | bisiklet | بسكليت | bicicleta | bike |  |
| boot | tekne | قارب | barco | boat |  |
| trein | tren | قطار | comboio | train |  |
| vliegtuig | uçak | طيارة | avião | plane |  |
| step | scooter | سكوتر | trotinete | scooter |  |
| raket | roket | صاروخ | foguetão | rocket |  |
| taxi | taksi | تكسي | táxi | taxi |  |
| tractor | traktör | تراكتور | trator | tractor |  |
| motor | motosiklet | موتور | mota | motorbike |  |
| ambulance | ambulans | إسعاف | ambulância | ambulance |  |

#### Zinnetjes van Pip

| Zin (Nederlands) | Turks | Arabisch (Syrisch) | Portugees | Engels | Klopt? |
|---|---|---|---|---|---|
| Hoi! Ik ben Pip. Kom je spelen? |  |  |  |  |  |
| Goed zo! |  |  |  |  |  |
| Super! |  |  |  |  |  |
| Wat knap van jou! |  |  |  |  |  |
| Probeer het nog eens. |  |  |  |  |  |
| Je krijgt een sticker! |  |  |  |  |  |
| Maak een lijn naar het goede woord. | Resmi doğru kelimeye bağla. | وصّل الصورة بالكلمة الصح. | Liga a imagem à palavra certa. | Draw a line to the right word. |  |
| Stop het plaatje in de goede mand. | Resmi doğru sepete koy. | حط الصورة بالسلة الصح. | Põe a imagem no cesto certo. | Put the picture in the right basket. |  |
| Kies een dier. Dat ben jij! |  |  |  |  |  |

## Instellingen voor de leerkracht

Rechtsboven staat een klein tandwiel. Kinderen komen er niet per ongeluk in: je moet het **2 seconden ingedrukt houden**. Daar kun je:

- profielen toevoegen en wissen;
- kiezen met welke categorieën de spelletjes werken;
- het volume instellen;
- per kind de voortgang bekijken (hoe vaak een woord goed of fout ging).

## Profielen en stickers

Op een gedeelde iPad kiest elk kind bij het begin een eigen dier. Daar hoeft het niet voor te kunnen lezen. Stickers, Pip-kleertjes en de voortgang per woord horen bij dat dier.

Alles wordt bewaard **op het apparaat zelf** (in de browser, in `localStorage`) en nergens online. Er worden geen namen of andere persoonsgegevens gevraagd. Dat betekent ook: op een andere iPad is de voortgang er niet, en als je de websitegegevens van Safari wist, is alles weg. Het kind kan wel weer opnieuw beginnen.

## Naamsvermelding

De plaatjes zijn van [OpenMoji](https://openmoji.org), het open-source emoji-project. Ze vallen onder de licentie [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). De naamsvermelding staat ook op het startscherm van de site. Als je plaatjes uit de site hergebruikt of aanpast, moet je dezelfde vermelding en dezelfde licentie aanhouden.

Het plaatje van melk (`img/woorden/melk.svg`) is een aangepaste versie van het OpenMoji-glas, met melk erin en een rietje, zodat het geen leeg glas lijkt. Ook dat valt onder CC BY-SA 4.0.

De stemmen zijn gemaakt met Microsoft Azure Speech.

## Mappen in het kort

| Map of bestand | Wat staat er |
|---|---|
| `index.html` | de ene pagina van de site |
| `css/` | uiterlijk |
| `js/woorden.js` | alle woorden, categorieën en zinnetjes |
| `js/` (rest) | de spelletjes, Pip, stickers en het geluid |
| `img/` | plaatjes (OpenMoji): `woorden/`, `categorie/`, `avatar/`, `stickers/` |
| `fonts/` | het lettertype Andika |
| `audio/` | alle mp3's, per taal (zie `audio/LEESMIJ.md`) |
| `tools/maak-geluiden.mjs` | script dat de mp3's maakt |
