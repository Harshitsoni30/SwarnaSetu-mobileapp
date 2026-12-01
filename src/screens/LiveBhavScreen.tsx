import { useEffect, useState } from 'react';

import { getJson, putJson } from '../api/client';
import {
  bothHazirLive,
  bothMcxLive,
  newestFreshLabel,
  parseCities,
  parseSnapshot,
  sameSnapshot,
  type BhavSnapshot,
  type MarketTab,
} from '../bhav/rates';
import { LiveBhavView } from './LiveBhavView';

type LiveBhavScreenProps = {
  topInset: number;
  accessToken: string;
  onOpenGirvi: () => void;
};

export function LiveBhavScreen({ topInset, accessToken, onOpenGirvi }: LiveBhavScreenProps) {
  const [city, setCity] = useState('');
  const [cities, setCities] = useState<string[]>([]);
  const [cityOpen, setCityOpen] = useState(false);
  const [citiesUnavailable, setCitiesUnavailable] = useState(false);
  const [snapshot, setSnapshot] = useState<BhavSnapshot | null>(null);
  const [failed, setFailed] = useState(false);
  const [cityError, setCityError] = useState<string | null>(null);
  const [tab, setTab] = useState<MarketTab>('overview');
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;
    getJson<unknown>('/market-rates/cities', accessToken)
      .then(payload => {
        if (!active) {
          return;
        }
        const parsed = parseCities(payload);
        if (parsed === null) {
          setCitiesUnavailable(true);
          return;
        }
        setCities(parsed.cities);
        setCity(parsed.selected);
      })
      .catch(() => {
        if (active) {
          setCitiesUnavailable(true);
        }
      });
    return () => {
      active = false;
    };
  }, [accessToken]);

  useEffect(() => {
    if (city === '') {
      return undefined;
    }
    let active = true;
    const load = () => {
      getJson<unknown>(`/market-rates?city=${encodeURIComponent(city)}`, accessToken)
        .then(payload => {
          if (!active) {
            return;
          }
          const next = parseSnapshot(payload);
          if (next === null) {
            setFailed(true);
            return;
          }
          setFailed(false);
          setSnapshot(current => (sameSnapshot(current, next) ? current : next));
        })
        .catch(() => {
          if (active) {
            setFailed(true);
          }
        });
    };
    load();
    const timer = setInterval(load, 1000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [accessToken, city, reload]);

  const rates = snapshot?.rates ?? [];
  const pricesLive = bothMcxLive(rates) || bothHazirLive(rates);
  const hasBoard = rates.some(rate => rate.marketType === 'MCX' || rate.marketType === 'LOCAL_HAZIR');

  function chooseCity(next: string) {
    setCity(next);
    setCityOpen(false);
    setCityError(null);
    putJson('/market-rates/city', accessToken, { city: next }).catch(() => {
      setCityError('The city could not be saved.');
    });
  }

  return (
    <LiveBhavView
      canUse={bothHazirLive(rates)}
      cities={cities}
      citiesUnavailable={citiesUnavailable}
      city={city}
      cityOpen={cityOpen}
      error={cityError ?? (failed && snapshot === null ? 'Live rates could not be loaded.' : null)}
      live={pricesLive}
      loading={snapshot === null && !failed && !citiesUnavailable}
      onCity={chooseCity}
      onOpenGirvi={onOpenGirvi}
      onRefresh={() => setReload(value => value + 1)}
      onTab={setTab}
      onToggleCities={() => setCityOpen(open => !open)}
      rates={rates}
      stale={snapshot !== null && hasBoard && !pricesLive}
      tab={tab}
      topInset={topInset}
      updatedLabel={newestFreshLabel(rates)}
    />
  );
}
