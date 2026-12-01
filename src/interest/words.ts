const BELOW_TWENTY = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
  'thirteen',
  'fourteen',
  'fifteen',
  'sixteen',
  'seventeen',
  'eighteen',
  'nineteen',
] as const;

const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'] as const;

const SCALES = [
  { value: 10000000, name: 'crore' },
  { value: 100000, name: 'lakh' },
  { value: 1000, name: 'thousand' },
] as const;

export function loanAmountWords(value: string): string | null {
  const trimmed = value.trim().replace(/,/g, '');
  if (!/^\d+(\.\d+)?$/.test(trimmed)) {
    return null;
  }
  const rupees = Math.floor(Number(trimmed));
  if (!Number.isFinite(rupees) || rupees <= 0) {
    return null;
  }
  return `Rupees ${capitalize(inWords(rupees))} Only`;
}

function inWords(amount: number): string {
  let rest = amount;
  const parts: string[] = [];
  for (const scale of SCALES) {
    if (rest < scale.value) {
      continue;
    }
    const count = Math.floor(rest / scale.value);
    parts.push(`${belowThousand(count)} ${scale.name}`);
    rest %= scale.value;
  }
  if (rest > 0) {
    parts.push(belowThousand(rest));
  }
  return parts.join(' ');
}

function belowThousand(amount: number): string {
  if (amount < 100) {
    return belowHundred(amount);
  }
  const hundreds = Math.floor(amount / 100);
  const rest = amount % 100;
  const head = `${BELOW_TWENTY[hundreds]} hundred`;
  return rest === 0 ? head : `${head} ${belowHundred(rest)}`;
}

function belowHundred(amount: number): string {
  if (amount < 20) {
    return BELOW_TWENTY[amount];
  }
  const tens = Math.floor(amount / 10);
  const ones = amount % 10;
  return ones === 0 ? TENS[tens] : `${TENS[tens]} ${BELOW_TWENTY[ones]}`;
}

function capitalize(phrase: string): string {
  return phrase.replace(/(^|\s)\w/g, letter => letter.toUpperCase());
}
