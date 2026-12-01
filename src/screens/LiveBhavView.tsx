import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import goldBar from '../assets/bhav-gold-bar.png';
import silverBar from '../assets/bhav-silver-bar.png';
import {
  changeLabel,
  missingLabels,
  money,
  ratesForTab,
  unitLabel,
  type BhavRate,
  type MarketTab,
} from '../bhav/rates';
import { imageSource } from '../components/imageSource';
import { InterestSwitch } from '../components/InterestSwitch';
import emblem from '../assets/swarnasetu-emblem.png';
import { colors, fonts } from '../theme';

type LiveBhavViewProps = {
  topInset: number;
  city: string;
  cities: string[];
  cityOpen: boolean;
  citiesUnavailable: boolean;
  onToggleCities: () => void;
  onCity: (city: string) => void;
  updatedLabel: string;
  live: boolean;
  stale: boolean;
  loading: boolean;
  error: string | null;
  rates: BhavRate[];
  tab: MarketTab;
  onTab: (tab: MarketTab) => void;
  canUse: boolean;
  onOpenGirvi: () => void;
  onRefresh: () => void;
};

export function LiveBhavView(props: LiveBhavViewProps) {
  const visible = ratesForTab(props.rates, props.tab);
  const missing = missingLabels(props.rates, props.tab);
  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: props.topInset + 12 }]}>
        <View style={styles.headerSpacer} />
        <Image accessibilityLabel="SwarnaSetu" resizeMode="contain" source={imageSource(emblem)} style={styles.logo} />
        <View style={styles.headerSpacer} />
      </View>
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={styles.title}>Live Bhav</Text>
        <Text style={styles.subtitle}>Gold & Silver market rates (Live)</Text>
        <CityCard
          cities={props.cities}
          city={props.city}
          open={props.cityOpen}
          unavailable={props.citiesUnavailable}
          onCity={props.onCity}
          onToggle={props.onToggleCities}
        />
        <View style={styles.statusRow}>
          <Text style={styles.muted}>{props.updatedLabel}</Text>
          {props.live ? <Text style={styles.live}>● Live</Text> : null}
          <Pressable accessibilityLabel="Refresh rates" accessibilityRole="button" onPress={props.onRefresh}>
            <Text style={styles.refresh}>Refresh</Text>
          </Pressable>
        </View>
        {props.stale ? <Text style={styles.warning}>These saved rates are not live.</Text> : null}
        {props.error ? <Text style={styles.error}>{props.error}</Text> : null}
        {props.loading ? <View style={styles.placeholder} /> : null}
        <View style={styles.cards}>
          <RateCard mark="gold" rate={hazir(props.rates, 'gold', '24K')} title="Gold (24K) Hazir" />
          <RateCard mark="silver" rate={hazir(props.rates, 'silver', '999')} title="Silver (999) Hazir" />
        </View>
        <InterestSwitch
          onSelect={id => props.onTab(id as MarketTab)}
          options={[
            { id: 'overview', label: 'Overview' },
            { id: 'mcx', label: 'MCX' },
            { id: 'international', label: 'International' },
            { id: 'hazir', label: 'Hazir' },
          ]}
          selected={props.tab}
        />
        {visible.map(rate => (
          <RateRow key={`${rate.marketType}-${rate.metal}-${rate.purity}-${rate.source}`} rate={rate} />
        ))}
        {props.loading || props.error
          ? null
          : missing.map(label => (
              <Text key={label} style={styles.muted}>
                {label}
              </Text>
            ))}
        <Pressable
          accessibilityRole="button"
          disabled={!props.canUse}
          onPress={props.onOpenGirvi}
          style={[styles.button, props.canUse ? null : styles.buttonOff]}>
          <Text style={styles.buttonText}>Use Rate in Girvi Calculator</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

function CityCard({
  city,
  cities,
  open,
  unavailable,
  onToggle,
  onCity,
}: {
  city: string;
  cities: string[];
  open: boolean;
  unavailable: boolean;
  onToggle: () => void;
  onCity: (city: string) => void;
}) {
  if (unavailable) {
    return <Text style={styles.warning}>Cities are unavailable.</Text>;
  }
  return (
    <View>
      <Pressable accessibilityLabel="City" accessibilityRole="button" onPress={onToggle} style={styles.city}>
        <Text style={styles.cityLabel}>City</Text>
        <Text style={styles.cityValue}>{city}</Text>
      </Pressable>
      {open
        ? cities.map(name => (
            <Pressable accessibilityRole="button" key={name} onPress={() => onCity(name)} style={styles.cityItem}>
              <Text style={styles.cityValue}>{name}</Text>
            </Pressable>
          ))
        : null}
    </View>
  );
}

function RateCard({ title, rate, mark }: { title: string; rate: BhavRate | undefined; mark: 'gold' | 'silver' }) {
  const change = rate === undefined ? null : changeLabel(rate.changePercent);
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{title}</Text>
      <Image
        accessibilityLabel={mark === 'gold' ? 'Gold bar' : 'Silver bar'}
        resizeMode="contain"
        source={imageSource(mark === 'gold' ? goldBar : silverBar)}
        style={styles.bar}
      />
      <Text style={styles.price}>{rate === undefined ? '—' : money(rate)}</Text>
      <Text style={styles.muted}>{rate === undefined ? '' : unitLabel(rate.unit)}</Text>
      {change ? <Text style={styles.live}>{change}</Text> : null}
    </View>
  );
}

function RateRow({ rate }: { rate: BhavRate }) {
  const change = changeLabel(rate.changePercent);
  const extra = [rate.contract, rate.expiry].filter(Boolean).join(' · ');
  return (
    <View style={styles.row}>
      <Text style={styles.cardTitle}>
        {rate.metal === 'gold' ? 'Gold' : 'Silver'} {rate.purity}
        {rate.city ? ` · ${rate.city}` : ''}
      </Text>
      <Text style={styles.price}>
        {money(rate)} {unitLabel(rate.unit)}
      </Text>
      {extra ? <Text style={styles.muted}>{extra}</Text> : null}
      {change ? <Text style={styles.live}>{change}</Text> : null}
    </View>
  );
}

function hazir(rates: BhavRate[], metal: 'gold' | 'silver', purity: string): BhavRate | undefined {
  return rates.find(rate => rate.metal === metal && rate.purity === purity && rate.marketType === 'LOCAL_HAZIR');
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.background, flex: 1 },
  header: {
    alignItems: 'center',
    backgroundColor: colors.background,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 8,
    paddingHorizontal: 14,
  },
  headerSpacer: { width: 48 },
  logo: { height: 72, width: 210 },
  body: { paddingBottom: 32, paddingHorizontal: 18, paddingTop: 22 },
  title: { color: colors.text, fontFamily: 'Georgia', fontSize: 28, fontWeight: '700' },
  subtitle: { color: '#5C675F', fontSize: 14, marginTop: 6 },
  city: {
    backgroundColor: '#FFFFFF',
    borderColor: colors.gold,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  cityLabel: { color: '#5C675F', fontSize: 12 },
  cityValue: { color: colors.text, fontFamily: 'Georgia', fontSize: 16, fontWeight: '700' },
  cityItem: { paddingHorizontal: 12, paddingVertical: 8 },
  statusRow: { alignItems: 'center', flexDirection: 'row', gap: 8, justifyContent: 'space-between', marginTop: 12 },
  muted: { color: '#5C675F', flex: 1, fontSize: 12 },
  live: { color: '#1B7A45', fontSize: 12, fontWeight: '700' },
  refresh: { color: colors.primary, fontSize: 12, fontWeight: '700' },
  warning: { color: '#9B1C1C', fontSize: 13, marginTop: 8 },
  error: { color: '#9B1C1C', fontSize: 14, marginTop: 12 },
  placeholder: { backgroundColor: colors.line, borderRadius: 12, height: 72, marginTop: 12 },
  cards: { flexDirection: 'row', gap: 10, marginVertical: 12 },
  card: {
    backgroundColor: '#FFFFFF',
    borderColor: colors.line,
    borderRadius: 16,
    borderWidth: 1,
    flex: 1,
    padding: 12,
  },
  cardTitle: { color: colors.text, fontSize: 13, fontWeight: '700' },
  bar: { height: 64, marginTop: 8, width: '100%' },
  price: { color: colors.text, fontFamily: fonts.number, fontSize: 18, fontWeight: '700', marginTop: 8 },
  row: { borderTopColor: colors.line, borderTopWidth: 1, marginTop: 8, paddingTop: 8 },
  button: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderColor: colors.gold,
    borderRadius: 30,
    borderWidth: 1,
    marginTop: 18,
    paddingVertical: 14,
  },
  buttonOff: { opacity: 0.45 },
  buttonText: { color: colors.onPrimary, fontFamily: 'Georgia', fontSize: 16, fontWeight: '700' },
});
