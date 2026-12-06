# Geluiden

Hier komen de mp3-bestanden, per taal in een eigen map:

```
audio/nl/   Nederlands
audio/tr/   Turks
audio/ar/   Arabisch (Syrisch)
audio/pt/   Portugees
```

Elk bestand heet `<id>.mp3`. De id's staan in `js/woorden.js`:

- elk woord, bijvoorbeeld `vis.mp3`, `ambulance.mp3`
- elke categorie, bijvoorbeeld `dieren.mp3`, `inhuis.mp3` (de categorie "in huis")
- elk zinnetje van Pip, bijvoorbeeld `pip-goedzo.mp3` (de thuistalen hebben alleen `pip-verbind` en `pip-sorteer`)
- `hallo.mp3` in de drie thuistalen (`tr`, `ar`, `pt`)

Maak ze met `node tools/maak-geluiden.mjs` (zie de README), of neem ze zelf op en zet ze hier neer.
Bestaat een bestand niet, dan spreekt de browser het woord zelf uit.
