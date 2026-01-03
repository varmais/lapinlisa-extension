// ABOUTME: Finnish written number dictionary
// ABOUTME: Maps between written Finnish numbers and numeric values

const BASIC_NUMBERS = {
  nolla: 0,
  yksi: 1,
  kaksi: 2,
  kolme: 3,
  neljä: 4,
  viisi: 5,
  kuusi: 6,
  seitsemän: 7,
  kahdeksan: 8,
  yhdeksän: 9,
  kymmenen: 10,
  yksitoista: 11,
  kaksitoista: 12,
  kolmetoista: 13,
  neljätoista: 14,
  viisitoista: 15,
  kuusitoista: 16,
  seitsemäntoista: 17,
  kahdeksantoista: 18,
  yhdeksäntoista: 19,
  kaksikymmentä: 20,
  kolmekymmentä: 30,
  neljäkymmentä: 40,
  viisikymmentä: 50,
  kuusikymmentä: 60,
  seitsemänkymmentä: 70,
  kahdeksankymmentä: 80,
  yhdeksänkymmentä: 90,
  sata: 100,
  tuhat: 1000
};

const WRITTEN_TO_NUMERIC = { ...BASIC_NUMBERS };

// Build reverse mapping for basic numbers
const NUMERIC_TO_WRITTEN = {};
for (const [word, num] of Object.entries(BASIC_NUMBERS)) {
  if (num <= 19 || num >= 100) {
    NUMERIC_TO_WRITTEN[num] = word;
  }
}

// Add compound numbers 21-99
const tens = ['kaksikymmentä', 'kolmekymmentä', 'neljäkymmentä', 'viisikymmentä', 
              'kuusikymmentä', 'seitsemänkymmentä', 'kahdeksankymmentä', 'yhdeksänkymmentä'];
const ones = ['', 'yksi', 'kaksi', 'kolme', 'neljä', 'viisi', 'kuusi', 'seitsemän', 'kahdeksan', 'yhdeksän'];

for (let i = 21; i <= 99; i++) {
  const tensDigit = Math.floor(i / 10);
  const onesDigit = i % 10;
  const tensWord = tens[tensDigit - 2];
  const onesWord = ones[onesDigit];
  
  if (onesWord) {
    NUMERIC_TO_WRITTEN[i] = `${tensWord}${onesWord}`;
  } else {
    NUMERIC_TO_WRITTEN[i] = tensWord;
  }
}

module.exports = {
  WRITTEN_TO_NUMERIC,
  NUMERIC_TO_WRITTEN
};

