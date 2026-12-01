import { Image, StyleSheet, Text, View } from 'react-native';

import bangles from '../assets/floral-bangles.webp';
import { imageSource } from '../components/imageSource';
import { formatTenure, type Tenure } from '../interest/calculate';
import { fonts } from '../theme';

const money = new Intl.NumberFormat('en-IN', {
  currency: 'INR',
  maximumFractionDigits: 0,
  style: 'currency',
});

type CalculateResultProps = {
  amount: number;
  rate: number;
  tenure: Tenure;
};

export function CalculateResultCard({ amount, rate, tenure }: CalculateResultProps) {
  const amountLabel = money.format(amount);
  const rateLabel = `${rate.toFixed(2)}%`;
  const tenureLabel = formatTenure(tenure);

  return (
    <View style={styles.card}>
      <View style={styles.copy}>
        <Text style={styles.label}>Loan Amount</Text>
        <Text numberOfLines={3} style={styles.value}>
          {amountLabel}
        </Text>
        <View style={styles.line} />
        <Text style={styles.label}>Interest Rate (per month)</Text>
        <Text numberOfLines={2} style={styles.value}>
          {rateLabel}
        </Text>
        <View style={styles.line} />
        <Text style={styles.label}>Loan Tenure</Text>
        <Text numberOfLines={2} style={styles.tenure}>
          {tenureLabel}
        </Text>
      </View>
      <Image accessibilityLabel="Gold bangles" resizeMode="contain" source={imageSource(bangles)} style={styles.bangles} />
    </View>
  );
}

export function rupees(amount: number): string {
  return money.format(amount);
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#033726',
    borderRadius: 18,
    overflow: 'visible',
    paddingBottom: 18,
    paddingLeft: 18,
    paddingRight: 16,
    paddingTop: 18,
    zIndex: 4,
  },
  copy: {
    minWidth: 0,
    zIndex: 2,
  },
  label: {
    color: '#FFFFFF',
    fontFamily: 'Georgia',
    fontSize: 15,
  },
  value: {
    color: '#FFFFFF',
    fontFamily: fonts.number,
    fontSize: 26,
    fontWeight: '700',
    marginTop: 4,
    maxWidth: 190,
    minWidth: 0,
  },
  tenure: {
    color: '#FFFFFF',
    fontFamily: fonts.number,
    fontSize: 18,
    fontWeight: '700',
    marginTop: 4,
    maxWidth: 190,
  },
  line: {
    backgroundColor: 'rgba(255,255,255,0.45)',
    height: 1,
    marginBottom: 12,
    marginRight: 8,
    marginTop: 12,
  },
  bangles: {
    backgroundColor: 'transparent',
    height: 148,
    position: 'absolute',
    right: 8,
    top: 28,
    width: 132,
    zIndex: 1,
  },
});
