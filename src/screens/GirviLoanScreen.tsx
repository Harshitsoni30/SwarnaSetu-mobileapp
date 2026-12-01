import { useEffect, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import emblem from '../assets/swarnasetu-emblem.png';
import { BackButton } from '../components/BackButton';
import { loadGirviRates } from '../bhav/rates';
import { FormScroll } from '../components/FormScroll';
import { imageSource } from '../components/imageSource';
import {
  calculateGirvi,
  formatRupees,
  type GirviError,
  type GirviResult,
  type Metal,
  type RateUnit,
  type WeightUnit,
} from '../girvi/calculate';
import { shareOnWhatsApp, type ShareCard } from '../share/whatsapp';
import { colors } from '../theme';
import { GirviForm } from './GirviForm';
import { GirviResultView } from './GirviResultView';

const ERRORS: Record<GirviError, string> = {
  invalid_weight: 'Enter a jewellery weight above zero.',
  invalid_rate: 'Enter a market rate above zero.',
  invalid_purity: 'Enter purity from 0 to 100.',
  invalid_loan: 'Enter a loan percentage from 0 to 100.',
};

type GirviLoanScreenProps = {
  topInset: number;
  accessToken?: string;
};

export function GirviLoanScreen({ topInset, accessToken }: GirviLoanScreenProps) {
  const [metal, setMetal] = useState<Metal>('gold');
  const [weightText, setWeightText] = useState('');
  const [weightUnit, setWeightUnit] = useState<WeightUnit>('gram');
  const [purityText, setPurityText] = useState('');
  const [rateText, setRateText] = useState('');
  const [goldRate, setGoldRate] = useState('');
  const [silverRate, setSilverRate] = useState('');
  const [rateUnit, setRateUnit] = useState<RateUnit>('per10');
  const [loanText, setLoanText] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [shareMessage, setShareMessage] = useState<string | null>(null);
  const [result, setResult] = useState<GirviResult | null>(null);

  useEffect(() => {
    if (!accessToken) {
      return undefined;
    }
    let active = true;
    loadGirviRates(accessToken).then(rates => {
      if (!active || rates === null) {
        return;
      }
      setGoldRate(rates.gold);
      setSilverRate(rates.silver);
      setMetal('gold');
      setWeightUnit('gram');
      setRateUnit('per10');
      setRateText(rates.gold);
      setResult(null);
    });
    return () => {
      active = false;
    };
  }, [accessToken]);

  function selectMetal(next: Metal) {
    setMetal(next);
    setWeightUnit('gram');
    setRateUnit(next === 'silver' ? 'perKg' : 'per10');
    setRateText(next === 'silver' ? silverRate : goldRate);
  }

  function changeRate(value: string) {
    setRateText(value);
    if (metal === 'silver') {
      setSilverRate(value);
      return;
    }
    setGoldRate(value);
  }

  function calculate() {
    const outcome = calculateGirvi({
      metal,
      weight: Number(weightText),
      weightUnit,
      purity: Number(purityText),
      rate: Number(rateText),
      rateUnit,
      loanPercent: Number(loanText),
    });
    if (!outcome.ok) {
      setResult(null);
      setErrorMessage(ERRORS[outcome.error]);
      return;
    }
    setErrorMessage(null);
    setShareMessage(null);
    setResult(outcome.result);
  }

  function share() {
    if (result === null) {
      return;
    }
    shareOnWhatsApp(girviCard(result), result.shareText)
      .then(status => {
        setShareMessage(status === 'attach' ? 'WhatsApp opened. Attach the saved result image in the chat.' : null);
      })
      .catch(() => setShareMessage('Unable to open WhatsApp.'));
  }

  const loanNumber = Number(loanText);
  const sliderValue = Number.isFinite(loanNumber) ? Math.min(100, Math.max(0, loanNumber)) : 0;

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: topInset + 16 }]} testID="girvi-header">
        {result !== null ? (
          <BackButton onPress={() => setResult(null)} />
        ) : (
          <View style={styles.headerSpacer} />
        )}
        <Image accessibilityLabel="SwarnaSetu" resizeMode="contain" source={imageSource(emblem)} style={styles.logo} />
        <View style={styles.headerSpacer} />
      </View>
      <FormScroll contentContainerStyle={styles.body}>
        {result === null ? (
          <GirviForm
            errorMessage={errorMessage}
            loanText={loanText}
            metal={metal}
            onCalculate={calculate}
            onLoan={setLoanText}
            onMetal={selectMetal}
            onPurity={setPurityText}
            onRate={changeRate}
            onRateUnit={setRateUnit}
            onWeight={setWeightText}
            onWeightUnit={setWeightUnit}
            purityText={purityText}
            rateText={rateText}
            rateUnit={rateUnit}
            sliderValue={sliderValue}
            weightText={weightText}
            weightUnit={weightUnit}
          />
        ) : (
          <GirviResultView
            onRecalculate={() => setResult(null)}
            onShare={share}
            result={result}
            shareMessage={shareMessage}
          />
        )}
      </FormScroll>
    </View>
  );
}

function girviCard(result: GirviResult): ShareCard {
  return {
    title: 'Calculation Details',
    rows: [
      { label: 'Jewellery Type', value: result.metalLabel },
      { label: 'Weight', value: result.weightLabel },
      { label: 'Purity', value: result.purityLabel },
      { label: 'Market Rate', value: result.rateLabel },
      { label: 'Actual Jewellery Value', value: formatRupees(result.actualValue) },
      { label: 'Loan Percentage', value: result.loanPercentLabel },
    ],
    highlightLabel: 'Final Loan Amount',
    highlightValue: formatRupees(result.loanAmount),
  };
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.background, flex: 1 },
  header: {
    alignItems: 'center',
    backgroundColor: colors.background,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 10,
    paddingHorizontal: 14,
  },
  headerSpacer: { width: 102 },
  logo: { flexShrink: 1, height: 64, maxWidth: 180, width: 180 },
  body: { paddingBottom: 32, paddingHorizontal: 18, paddingTop: 22 },
});
