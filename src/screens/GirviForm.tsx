import { useRef, useState, type ReactNode } from 'react';
import { Image, PanResponder, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import scales from '../assets/girvi-scales.png';
import { useRevealField } from '../components/FormScroll';
import { imageSource } from '../components/imageSource';
import { InterestSwitch } from '../components/InterestSwitch';
import { dismissOverlays } from '../components/overlays';
import { UnitSelect } from '../components/UnitSelect';
import type { Metal, RateUnit, WeightUnit } from '../girvi/calculate';
import { loanAmountWords } from '../interest/words';
import { colors, fonts } from '../theme';

const WEIGHT_UNITS: { id: WeightUnit; label: string }[] = [
  { id: 'gram', label: 'Gram' },
  { id: 'kg', label: 'Kg' },
];

const RATE_UNITS: { id: RateUnit; label: string }[] = [
  { id: 'per10', label: 'Per 10 Gram' },
  { id: 'perGram', label: 'Per Gram' },
  { id: 'perKg', label: 'Per Kg' },
];

type GirviFormProps = {
  metal: Metal;
  weightText: string;
  weightUnit: WeightUnit;
  purityText: string;
  rateText: string;
  rateUnit: RateUnit;
  loanText: string;
  sliderValue: number;
  errorMessage: string | null;
  onMetal: (metal: Metal) => void;
  onWeight: (value: string) => void;
  onWeightUnit: (unit: WeightUnit) => void;
  onPurity: (value: string) => void;
  onRate: (value: string) => void;
  onRateUnit: (unit: RateUnit) => void;
  onLoan: (value: string) => void;
  onCalculate: () => void;
};

export function GirviForm(props: GirviFormProps) {
  return (
    <View>
      <View style={styles.titleRow}>
        <Image
          accessibilityLabel="Gold and silver scales"
          resizeMode="contain"
          source={imageSource(scales)}
          style={styles.scales}
        />
        <View style={styles.titleCopy}>
          <Text style={styles.title}>Girvi Loan Calculator</Text>
          <Text style={styles.subtitle}>Calculate loan amount against gold or silver jewellery.</Text>
        </View>
      </View>
      <InterestSwitch
        onSelect={id => props.onMetal(id as Metal)}
        options={[
          { id: 'gold', label: 'Gold' },
          { id: 'silver', label: 'Silver' },
        ]}
        selected={props.metal}
      />
      <Field
        error={aboveZeroError(props.weightText, 'Enter a jewellery weight above zero.')}
        label="Weight"
        onChangeText={text => props.onWeight(numericText(text))}
        value={props.weightText}>
        <UnitSelect
          label="Weight unit"
          onSelect={id => props.onWeightUnit(id as WeightUnit)}
          options={WEIGHT_UNITS}
          selected={props.weightUnit}
        />
      </Field>
      <Field
        error={purityError(props.purityText)}
        label="Purity"
        onChangeText={text => props.onPurity(numericText(text))}
        suffix="%"
        value={props.purityText}
      />
      <Field
        error={aboveZeroError(props.rateText, 'Enter a market rate above zero.')}
        label="Market Rate (Bhav)"
        note={loanAmountWords(props.rateText)}
        onChangeText={text => props.onRate(numericText(text))}
        prefix="₹"
        value={props.rateText}>
        <UnitSelect
          label="Rate unit"
          onSelect={id => props.onRateUnit(id as RateUnit)}
          options={RATE_UNITS}
          selected={props.rateUnit}
        />
      </Field>
      <Field
        error={percentError(props.loanText)}
        label="Loan Percentage"
        onChangeText={text => props.onLoan(numericText(text))}
        suffix="%"
        value={props.loanText}
      />
      <LoanSlider onChange={props.onLoan} value={props.sliderValue} />
      {props.errorMessage ? <Text style={styles.error}>{props.errorMessage}</Text> : null}
      <Pressable accessibilityRole="button" onPress={props.onCalculate} style={styles.button}>
        <Text style={styles.buttonText}>Calculate Loan Amount</Text>
      </Pressable>
    </View>
  );
}

function numericText(value: string): string {
  const cleaned = value.replace(/[^\d.]/g, '');
  const dot = cleaned.indexOf('.');
  if (dot === -1) {
    return cleaned;
  }
  return `${cleaned.slice(0, dot + 1)}${cleaned.slice(dot + 1).replace(/\./g, '')}`;
}

function aboveZeroError(value: string, message: string): string | null {
  if (!value || value === '.' || value.endsWith('.')) {
    return null;
  }
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount <= 0) {
    return message;
  }
  return null;
}

function rangeError(value: string, message: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }
  const amount = Number(trimmed);
  if (!Number.isFinite(amount) || amount < 0 || amount > 100) {
    return message;
  }
  return null;
}

function purityError(value: string): string | null {
  return rangeError(value, 'Enter purity from 0 to 100.');
}

function percentError(value: string): string | null {
  return rangeError(value, 'Enter loan percentage from 0 to 100.');
}

function Field({
  label,
  value,
  onChangeText,
  prefix,
  suffix,
  note,
  error,
  children,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  prefix?: string;
  suffix?: string;
  note?: string | null;
  error?: string | null;
  children?: ReactNode;
}) {
  const input = useRef<TextInput>(null);
  const reveal = useRevealField();

  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.inputRow}>
        {prefix ? <Text style={styles.affix}>{prefix}</Text> : null}
        <TextInput
          accessibilityLabel={label}
          keyboardType="decimal-pad"
          onChangeText={onChangeText}
          onFocus={() => {
            dismissOverlays();
            reveal(input.current);
          }}
          placeholder={label}
          placeholderTextColor="#9A8B74"
          ref={input}
          style={styles.input}
          value={value}
        />
        {suffix ? <Text style={styles.affix}>{suffix}</Text> : null}
        {children}
      </View>
      {note ? <Text style={styles.words}>{note}</Text> : null}
      {error ? <Text style={styles.fieldError}>{error}</Text> : null}
    </View>
  );
}

const THUMB = 28;

function LoanSlider({ value, onChange }: { value: number; onChange: (next: string) => void }) {
  const track = useRef<View>(null);
  const width = useRef(1);
  const origin = useRef(0);
  const change = useRef(onChange);
  const [trackWidth, setTrackWidth] = useState(1);
  change.current = onChange;

  function moveTo(pageX: number) {
    const next = Math.round(((pageX - origin.current) / width.current) * 100);
    change.current(String(Math.min(100, Math.max(0, next))));
  }

  function measure() {
    track.current?.measureInWindow((x, _y, measured) => {
      origin.current = x;
      width.current = Math.max(1, measured);
      setTrackWidth(width.current);
    });
  }

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: event => moveTo(event.nativeEvent.pageX),
      onPanResponderMove: event => moveTo(event.nativeEvent.pageX),
    }),
  ).current;
  const thumbLeft = ((trackWidth - THUMB) * value) / 100;

  return (
    <View
      accessibilityLabel="Loan percentage slider"
      accessibilityRole="adjustable"
      onLayout={measure}
      ref={track}
      style={styles.sliderHit}
      {...pan.panHandlers}>
      <View style={styles.slider}>
        <View style={[styles.sliderFill, { width: thumbLeft + THUMB / 2 }]} />
        <View style={[styles.thumb, { left: thumbLeft }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  titleRow: { alignItems: 'center', flexDirection: 'row', gap: 10, marginBottom: 16 },
  scales: { height: 72, width: 108 },
  titleCopy: { flex: 1 },
  title: { color: colors.text, fontFamily: 'Georgia', fontSize: 24, fontWeight: '700' },
  subtitle: { color: '#5C675F', fontSize: 14, marginTop: 6 },
  field: { marginTop: 14 },
  fieldLabel: { color: colors.text, fontFamily: 'Georgia', fontSize: 14, fontWeight: '700', marginBottom: 6 },
  inputRow: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderColor: colors.gold,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    minHeight: 46,
    paddingHorizontal: 12,
  },
  input: { color: colors.text, flex: 1, fontFamily: fonts.number, fontSize: 16, paddingVertical: 12 },
  affix: { color: '#5C675F', fontFamily: fonts.number, marginRight: 6 },
  words: { color: '#5C675F', fontSize: 13, marginTop: 6 },
  sliderHit: { justifyContent: 'center', marginTop: 18, minHeight: 48, paddingVertical: 10 },
  slider: { backgroundColor: colors.line, borderRadius: 999, height: 10, justifyContent: 'center' },
  sliderFill: { backgroundColor: colors.primary, borderRadius: 999, height: 10 },
  thumb: {
    backgroundColor: colors.onPrimary,
    borderColor: colors.primary,
    borderRadius: THUMB / 2,
    borderWidth: 3,
    height: THUMB,
    marginTop: -9,
    position: 'absolute',
    top: 0,
    width: THUMB,
  },
  fieldError: { color: '#9B1C1C', fontSize: 14, marginTop: 6 },
  error: { color: '#9B1C1C', fontSize: 14, marginTop: 12, textAlign: 'center' },
  button: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderColor: colors.gold,
    borderRadius: 30,
    borderWidth: 1,
    marginTop: 18,
    paddingVertical: 14,
  },
  buttonText: { color: colors.onPrimary, fontFamily: 'Georgia', fontSize: 16, fontWeight: '700' },
});
