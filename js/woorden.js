// Woordenlijst, categorieën en zinnetjes van Pip.
// Vertalingen (tr / ar / pt) moeten nog gecheckt worden door een moedertaalspreker.

export const TALEN = {
  nl: { naam: 'Nederlands', dir: 'ltr', bcp: 'nl-NL', hallo: 'Hoi!' },
  tr: { naam: 'Türkçe',    dir: 'ltr', bcp: 'tr-TR', hallo: 'Merhaba!' },
  ar: { naam: 'العربية',   dir: 'rtl', bcp: 'ar-SY', hallo: 'مرحبا!' },
  pt: { naam: 'Português', dir: 'ltr', bcp: 'pt-PT', hallo: 'Olá!' },
};

export const THUISTALEN = ['tr', 'ar', 'pt'];

export const CATEGORIEEN = [
  { id: 'dieren',  nl: 'dieren',  tr: 'hayvanlar',  ar: 'حيوانات', pt: 'animais', plaatje: 'img/categorie/dieren.svg' },
  { id: 'eten',    nl: 'eten',    tr: 'yiyecekler', ar: 'أكل',     pt: 'comida',  plaatje: 'img/categorie/eten.svg' },
  { id: 'buiten',  nl: 'buiten',  tr: 'doğa',       ar: 'طبيعة',   pt: 'natureza', plaatje: 'img/categorie/buiten.svg' },
  { id: 'spullen', nl: 'spullen', tr: 'eşyalar',    ar: 'أغراض',   pt: 'coisas',  plaatje: 'img/categorie/spullen.svg' },
];

const w = (id, tr, ar, pt, categorie) => ({
  id, nl: id, tr, ar, pt, categorie, plaatje: `img/woorden/${id}.svg`,
});

export const WOORDEN = [
  // dieren
  w('vis', 'balık', 'سمكة', 'peixe', 'dieren'),
  w('aap', 'maymun', 'قرد', 'macaco', 'dieren'),
  w('kip', 'tavuk', 'جاجة', 'galinha', 'dieren'),
  w('koe', 'inek', 'بقرة', 'vaca', 'dieren'),
  w('muis', 'fare', 'فارة', 'rato', 'dieren'),
  w('eend', 'ördek', 'بطة', 'pato', 'dieren'),
  // eten
  w('ei', 'yumurta', 'بيضة', 'ovo', 'eten'),
  w('kaas', 'peynir', 'جبنة', 'queijo', 'eten'),
  w('peer', 'armut', 'إجاصة', 'pera', 'eten'),
  w('brood', 'ekmek', 'خبز', 'pão', 'eten'),
  w('melk', 'süt', 'حليب', 'leite', 'eten'),
  w('appel', 'elma', 'تفاحة', 'maçã', 'eten'),
  // buiten
  w('maan', 'ay', 'قمر', 'lua', 'buiten'),
  w('zon', 'güneş', 'شمس', 'sol', 'buiten'),
  w('boom', 'ağaç', 'شجرة', 'árvore', 'buiten'),
  w('roos', 'gül', 'وردة', 'rosa', 'buiten'),
  w('ster', 'yıldız', 'نجمة', 'estrela', 'buiten'),
  w('regen', 'yağmur', 'مطر', 'chuva', 'buiten'),
  // spullen
  w('bal', 'top', 'طابة', 'bola', 'spullen'),
  w('boek', 'kitap', 'كتاب', 'livro', 'spullen'),
  w('bed', 'yatak', 'تخت', 'cama', 'spullen'),
  w('pen', 'kalem', 'قلم', 'caneta', 'spullen'),
  w('huis', 'ev', 'بيت', 'casa', 'spullen'),
  w('deur', 'kapı', 'باب', 'porta', 'spullen'),
];

export const ZINNEN = [
  { id: 'pip-hallo',   nl: 'Hoi! Ik ben Pip. Kom je spelen?' },
  { id: 'pip-goedzo',  nl: 'Goed zo!' },
  { id: 'pip-super',   nl: 'Super!' },
  { id: 'pip-knap',    nl: 'Wat knap van jou!' },
  { id: 'pip-nogeens', nl: 'Probeer het nog eens.' },
  { id: 'pip-sticker', nl: 'Je krijgt een sticker!' },
  { id: 'pip-verbind', nl: 'Maak een lijn naar het goede woord.',
    tr: 'Resmi doğru kelimeye bağla.', ar: 'وصّل الصورة بالكلمة الصح.', pt: 'Liga a imagem à palavra certa.' },
  { id: 'pip-sorteer', nl: 'Stop het plaatje in de goede mand.',
    tr: 'Resmi doğru sepete koy.', ar: 'حط الصورة بالسلة الصح.', pt: 'Põe a imagem no cesto certo.' },
  { id: 'pip-kies',    nl: 'Kies een dier. Dat ben jij!' },
];
