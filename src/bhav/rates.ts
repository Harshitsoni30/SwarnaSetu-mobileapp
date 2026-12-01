import { getJson } from '../api/client';

export type MarketTab = 'overview' | 'mcx' | 'international' | 'hazir';

export type BhavRate = {
  metal: 'gold' | 'silver';
  purity: string;
  marketType: string;
  city: string | null;
  price: string;
  currency: string;
  unit: string;
  source: string;
  sourceTimestamp: string;
  status: 'live' | 'stale';
  changePercent: number | null;
  contract: string | null;
  expiry: string | null;
};

export type BhavSnapshot = {
  city: string;
  rates: BhavRate[];
};

const TABS: Record<MarketTab, string[]> = {
  overview: ['LOCAL_HAZIR', 'IBJA', 'MCX', 'INTERNATIONAL_SPOT'],
  mcx: ['MCX'],
  international: ['INTERNATIONAL_SPOT'],
  hazir: ['LOCAL_HAZIR'],
};

const NAMES: Record<string, string> = {
  LOCAL_HAZIR: 'Hazir',
  IBJA: 'IBJA',
  MCX: 'MCX',
  INTERNATIONAL_SPOT: 'International',
};

export function parseSnapshot(payload: unknown): BhavSnapshot | null {
  if (!isRecord(payload) || typeof payload.city !== 'string' || !Array.isArray(payload.rates)) {
    return null;
  }
  const rates = payload.rates.map(parseRate).filter((rate): rate is BhavRate => rate !== null);
  return { city: payload.city, rates };
}

export function parseCities(payload: unknown): { cities: string[]; selected: string } | null {
  if (!isRecord(payload) || !Array.isArray(payload.cities) || typeof payload.selected !== 'string') {
    return null;
  }
  const cities = payload.cities.filter((city): city is string => typeof city === 'string');
  if (!cities.includes(payload.selected)) {
    return null;
  }
  return { cities, selected: payload.selected };
}

export function sameSnapshot(current: BhavSnapshot | null, next: BhavSnapshot): boolean {
  return JSON.stringify(current) === JSON.stringify(next);
}

export function ratesForTab(rates: BhavRate[], tab: MarketTab): BhavRate[] {
  const allowed = TABS[tab];
  return rates.filter(rate => allowed.includes(rate.marketType));
}

export function missingLabels(rates: BhavRate[], tab: MarketTab): string[] {
  return TABS[tab]
    .filter(type => !rates.some(rate => rate.marketType === type))
    .map(type => `${NAMES[type]} is not connected.`);
}

export function hazirInputs(snapshot: BhavSnapshot): { gold: string; silver: string } {
  return {
    gold: livePrice(snapshot, 'gold', '24K'),
    silver: livePrice(snapshot, 'silver', '999'),
  };
}

export function bothHazirLive(rates: BhavRate[]): boolean {
  return livePair(rates, 'LOCAL_HAZIR');
}

export function bothMcxLive(rates: BhavRate[]): boolean {
  return livePair(rates, 'MCX');
}

export function newestFreshLabel(rates: BhavRate[]): string {
  const fresh = rates.filter(rate => rate.status === 'live').map(rate => Date.parse(rate.sourceTimestamp));
  const stamp = fresh.filter(value => Number.isFinite(value)).sort((left, right) => right - left)[0];
  if (stamp === undefined) {
    return 'Last updated unavailable';
  }
  return `Last Updated: ${new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(stamp)}`;
}

export function money(rate: BhavRate): string {
  const value = Number(rate.price);
  if (!Number.isFinite(value)) {
    return rate.price;
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: rate.currency === 'USD' ? 'USD' : 'INR',
    maximumFractionDigits: rate.currency === 'USD' ? 2 : 0,
  }).format(value);
}

export function unitLabel(unit: string): string {
  if (unit === 'per_10_gram') {
    return 'per 10 Gram';
  }
  if (unit === 'per_kg') {
    return 'per Kg';
  }
  if (unit === 'per_oz') {
    return 'per oz';
  }
  return unit;
}

export function changeLabel(value: number | null): string | null {
  if (value === null) {
    return null;
  }
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
}

export async function loadGirviRates(token: string): Promise<{ gold: string; silver: string } | null> {
  try {
    const cities = parseCities(await getJson<unknown>('/market-rates/cities', token));
    const city = cities === null ? '' : `?city=${encodeURIComponent(cities.selected)}`;
    const snapshot = parseSnapshot(await getJson<unknown>(`/market-rates${city}`, token));
    if (snapshot === null) {
      return null;
    }
    return hazirInputs(snapshot);
  } catch {
    return null;
  }
}

function livePair(rates: BhavRate[], marketType: string): boolean {
  return (
    livePrice({ city: '', rates }, 'gold', '24K', marketType) !== '' &&
    livePrice({ city: '', rates }, 'silver', '999', marketType) !== ''
  );
}

function livePrice(
  snapshot: BhavSnapshot,
  metal: 'gold' | 'silver',
  purity: string,
  marketType = 'LOCAL_HAZIR',
): string {
  const rate = snapshot.rates.find(
    item =>
      item.metal === metal &&
      item.purity === purity &&
      item.marketType === marketType &&
      item.status === 'live',
  );
  if (rate === undefined) {
    return '';
  }
  const value = Number(rate.price);
  if (!Number.isFinite(value) || value <= 0) {
    return '';
  }
  return String(Math.round(value));
}

function parseRate(value: unknown): BhavRate | null {
  if (!isRecord(value) || (value.metal !== 'gold' && value.metal !== 'silver')) {
    return null;
  }
  if (typeof value.purity !== 'string' || typeof value.market_type !== 'string') {
    return null;
  }
  if (typeof value.price !== 'string' && typeof value.price !== 'number') {
    return null;
  }
  if (value.status !== 'live' && value.status !== 'stale') {
    return null;
  }
  return {
    metal: value.metal,
    purity: value.purity,
    marketType: value.market_type,
    city: typeof value.city === 'string' ? value.city : null,
    price: String(value.price),
    currency: typeof value.currency === 'string' ? value.currency : 'INR',
    unit: typeof value.unit === 'string' ? value.unit : '',
    source: typeof value.source === 'string' ? value.source : '',
    sourceTimestamp: typeof value.source_timestamp === 'string' ? value.source_timestamp : '',
    status: value.status,
    changePercent: readPercent(value.change_percent),
    contract: typeof value.contract === 'string' ? value.contract : null,
    expiry: typeof value.expiry === 'string' ? value.expiry : null,
  };
}

function readPercent(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === 'string' && value.trim() && Number.isFinite(Number(value))) {
    return Number(value);
  }
  return null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
