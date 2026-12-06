# Pip de Woordvogel

Een kleine website voor de iPad waarmee kinderen uit groep 3 makkelijke Nederlandse woorden oefenen. De kinderen hoeven nog niet te kunnen lezen: ze zien een plaatje, horen het woord en zien het geschreven woord eronder. Onder elk plaatje staat ook het woord in hun thuistaal (Turks, Syrisch-Arabisch of Portugees), met een eigen luisterknop.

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

Het script maakt een mp3 voor elk woord, elke categorie en elk zinnetje van Pip, in het Nederlands en in de drie thuistalen (ongeveer 420 bestanden). Het duurt een paar minuten. Bestaat een bestand al, dan slaat het script het over. Gaat er iets mis, draai het dan gewoon nog eens: alleen wat ontbreekt wordt opnieuw gemaakt.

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

### Portugees uit Brazilië in plaats van Portugal

Het script gebruikt standaard Europees Portugees (`pt-PT`). Komen je leerlingen uit Brazilië, dan pas je bovenin `tools/maak-geluiden.mjs` bij `pt` de stem aan naar `pt-BR-FranciscaNeural` en de `lang` naar `pt-BR`. Zet in `js/woorden.js` ook `bcp` van `pt` op `'pt-BR'`. Verwijder daarna de oude `audio/pt/`-bestanden en draai het script opnieuw.

## Eigen opnames gebruiken

Liever je eigen stem, of die van een ouder of collega? Dat kan voor elk woord apart.

1. Neem het woord op en bewaar het als **mp3**.
2. Geef het bestand de naam van het woord, bijvoorbeeld `vis.mp3`.
3. Zet het in de map van de taal: `audio/nl/vis.mp3`, `audio/tr/vis.mp3`, `audio/ar/vis.mp3` of `audio/pt/vis.mp3`.

Het script slaat bestaande bestanden over, dus je opname wordt niet overschreven. Het groetje van een thuistaal heet `hallo.mp3` (bijvoorbeeld `audio/ar/hallo.mp3`). De zinnetjes van Pip heten `pip-hallo.mp3`, `pip-goedzo.mp3` enzovoort; de namen vind je in `js/woorden.js`. Voor de categorie "in huis" is dat `inhuis.mp3`.

## Woorden toevoegen of aanpassen

Alle woorden staan in `js/woorden.js`. Een woord ziet er zo uit:

```js
w('vis', 'balık', 'سمكة', 'peixe', 'dieren'),
```

De volgorde is: Nederlands woord (dit is ook de bestandsnaam), Turks, Arabisch, Portugees en de categorie. Voeg een regel toe op dezelfde manier. Dan nog twee dingen:

1. **Plaatje**: de site zoekt het plaatje op `img/woorden/<woord>.svg`. De plaatjes komen van [OpenMoji](https://openmoji.org). Zoek op de site een passend plaatje en klik erop: je ziet de hex-code, bijvoorbeeld `1F41F` voor de vis. Download de kleurenversie als SVG en bewaar die als `img/woorden/vis.svg`.
2. **Geluid**: draai `node tools/maak-geluiden.mjs`. Alleen de nieuwe woorden worden gemaakt.

Kies liever woorden met één duidelijk plaatje dat kinderen herkennen. Een nieuwe categorie vraagt iets meer werk: voeg hem toe aan `CATEGORIEEN` (met een plaatje in `img/categorie/`) en geef hem een kleur in `css/style.css` en `css/spellen.css` (zoek op `data-categorie`). Let op: een categorie mag niet hetzelfde id hebben als een woord, want ze delen dezelfde geluidsmap. Daarom heet de categorie "in huis" `inhuis`.

## De vertalingen laten controleren

De vertalingen zijn gemaakt zonder moedertaalspreker erbij. Laat ze daarom, voordat je ze in de klas gebruikt, nakijken door een ouder, collega of tolk die de taal spreekt. Vraag vooral of het een woord is dat een kind van zes echt zo zegt.

Let op bij het Arabisch: het staat in de **Syrische spreektaal**, niet in het formele Arabisch van boeken en het nieuws. Voorbeelden zijn جاجة (kip), طابة (bal) en تخت (bed). Een Syrische ouder herkent dit meteen. Bij de Arabische woorden staan geen klinkertekens; de stem leest ze zo voor.

Zet een vinkje of verbeter het woord in de kolom **Klopt?**. Pas fouten aan in `js/woorden.js` en maak het geluid van dat woord opnieuw (verwijder het mp3-bestand of gebruik `--opnieuw --alleen woord`).

### Checklijst

Kopieer deze tabel, of print hem, en geef hem mee.

| Nederlands | Turks | Arabisch (Syrisch) | Portugees | Klopt? |
|---|---|---|---|---|
| **dieren** (categorie) | hayvanlar | حيوانات | animais |  |
| vis | balık | سمكة | peixe |  |
| aap | maymun | قرد | macaco |  |
| kip | tavuk | جاجة | galinha |  |
| koe | inek | بقرة | vaca |  |
| muis | fare | فارة | rato |  |
| eend | ördek | بطة | pato |  |
| hond | köpek | كلب | cão |  |
| kat | kedi | بسة | gato |  |
| paard | at | حصان | cavalo |  |
| schaap | koyun | خاروف | ovelha |  |
| uil | baykuş | بومة | coruja |  |
| konijn | tavşan | أرنب | coelho |  |
| **eten** (categorie) | yiyecekler | أكل | comida |  |
| ei | yumurta | بيضة | ovo |  |
| kaas | peynir | جبنة | queijo |  |
| peer | armut | إجاصة | pera |  |
| brood | ekmek | خبز | pão |  |
| melk | süt | حليب | leite |  |
| appel | elma | تفاحة | maçã |  |
| banaan | muz | موزة | banana |  |
| soep | çorba | شوربة | sopa |  |
| ijs | dondurma | بوظة | gelado |  |
| taart | pasta | كاتو | bolo |  |
| druif | üzüm | عنب | uva |  |
| wortel | havuç | جزرة | cenoura |  |
| **buiten** (categorie) | doğa | طبيعة | natureza |  |
| maan | ay | قمر | lua |  |
| zon | güneş | شمس | sol |  |
| boom | ağaç | شجرة | árvore |  |
| roos | gül | وردة | rosa |  |
| ster | yıldız | نجمة | estrela |  |
| regen | yağmur | مطر | chuva |  |
| sneeuw | kar | تلج | neve |  |
| wolk | bulut | غيمة | nuvem |  |
| blad | yaprak | ورقة | folha |  |
| berg | dağ | جبل | montanha |  |
| zee | deniz | بحر | mar |  |
| vuur | ateş | نار | fogo |  |
| **spullen** (categorie) | eşyalar | أغراض | coisas |  |
| bal | top | طابة | bola |  |
| boek | kitap | كتاب | livro |  |
| pen | kalem | قلم | caneta |  |
| sleutel | anahtar | مفتاح | chave |  |
| schaar | makas | مقص | tesoura |  |
| lamp | lamba | لمبة | lâmpada |  |
| klok | saat | ساعة | relógio |  |
| tas | çanta | شنتاية | mochila |  |
| lepel | kaşık | معلقة | colher |  |
| kaars | mum | شمعة | vela |  |
| cadeau | hediye | هدية | presente |  |
| trommel | davul | طبل | tambor |  |
| **in huis** (categorie) | evde | بالبيت | em casa |  |
| huis | ev | بيت | casa |  |
| deur | kapı | باب | porta |  |
| bed | yatak | تخت | cama |  |
| stoel | sandalye | كرسي | cadeira |  |
| bank | kanepe | كنباية | sofá |  |
| bad | küvet | بانيو | banheira |  |
| wc | tuvalet | تواليت | sanita |  |
| raam | pencere | شباك | janela |  |
| spiegel | ayna | مراية | espelho |  |
| douche | duş | دوش | chuveiro |  |
| tv | televizyon | تلفزيون | televisão |  |
| zeep | sabun | صابون | sabonete |  |
| **lichaam** (categorie) | vücut | جسم | corpo |  |
| hand | el | إيد | mão |  |
| voet | ayak | إجر | pé |  |
| oog | göz | عين | olho |  |
| oor | kulak | أدن | orelha |  |
| neus | burun | مناخير | nariz |  |
| mond | ağız | تم | boca |  |
| been | bacak | رجل | perna |  |
| tand | diş | سن | dente |  |
| tong | dil | لسان | língua |  |
| arm | kol | دراع | braço |  |
| **kleren** (categorie) | kıyafetler | تياب | roupa |  |
| sok | çorap | جورب | meia |  |
| jas | mont | جاكيت | casaco |  |
| broek | pantolon | بنطلون | calças |  |
| jurk | elbise | فستان | vestido |  |
| pet | şapka | كاب | boné |  |
| schoen | ayakkabı | صباط | sapato |  |
| laars | çizme | جزمة | bota |  |
| bril | gözlük | نظارة | óculos |  |
| sjaal | atkı | شال | cachecol |  |
| shirt | tişört | تيشيرت | t-shirt |  |
| want | eldiven | كفوف | luva |  |
| **vervoer** (categorie) | taşıtlar | مواصلات | transportes |  |
| auto | araba | سيارة | carro |  |
| bus | otobüs | باص | autocarro |  |
| fiets | bisiklet | بسكليت | bicicleta |  |
| boot | tekne | قارب | barco |  |
| trein | tren | قطار | comboio |  |
| vliegtuig | uçak | طيارة | avião |  |
| step | scooter | سكوتر | trotinete |  |
| raket | roket | صاروخ | foguetão |  |
| taxi | taksi | تكسي | táxi |  |
| tractor | traktör | تراكتور | trator |  |
| motor | motosiklet | موتور | mota |  |
| ambulance | ambulans | إسعاف | ambulância |  |

#### Zinnetjes van Pip

| Zin (Nederlands) | Turks | Arabisch (Syrisch) | Portugees | Klopt? |
|---|---|---|---|---|
| Hoi! Ik ben Pip. Kom je spelen? |  |  |  |  |
| Goed zo! |  |  |  |  |
| Super! |  |  |  |  |
| Wat knap van jou! |  |  |  |  |
| Probeer het nog eens. |  |  |  |  |
| Je krijgt een sticker! |  |  |  |  |
| Maak een lijn naar het goede woord. | Resmi doğru kelimeye bağla. | وصّل الصورة بالكلمة الصح. | Liga a imagem à palavra certa. |  |
| Stop het plaatje in de goede mand. | Resmi doğru sepete koy. | حط الصورة بالسلة الصح. | Põe a imagem no cesto certo. |  |
| Kies een dier. Dat ben jij! |  |  |  |  |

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
