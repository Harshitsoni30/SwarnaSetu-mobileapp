import { useRef, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import emblem from '../assets/swarnasetu-emblem.png';
import { BackButton } from '../components/BackButton';
import { DateField } from '../components/DateField';
import { dateFieldError } from '../components/dateMask';
import { FormScroll, useRevealField } from '../components/FormScroll';
import { InterestSwitch } from '../components/InterestSwitch';
import { dismissOverlays } from '../components/overlays';
import { imageSource } from '../components/imageSource';
import { ValueTip } from '../components/ValueTip';
import {
  calculateInterest,
  formatTenure,
  type CompoundInterval,
  type InterestMode,
  type InterestResult,
} from '../interest/calculate';
import { loanAmountWords } from '../interest/words';
import { shareOnWhatsApp, type ShareCard } from '../share/whatsapp';
import { colors, fonts } from '../theme';
import { CalculateResultCard, rupees } from './CalculateResultCard';

const ERRORS = {
  invalid_amount: 'Enter a loan amount above zero.',
  invalid_rate: 'Enter an interest rate of zero or more.',
  invalid_date: 'Enter a valid date as DD/MM/YYYY.',
  reversed_date: 'Choose a to date on or after the from date.',
} as const;

function formatToday(): string {
  const now = new Date();
  const day = String(now.getDate()).padStart(2, '0');
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${day}/${month}/${now.getFullYear()}`;
}

type CalculateScreenProps = {
  topInset: number;
  onBack?: () => void;
};

export function CalculateScreen({ topInset, onBack }: CalculateScreenProps) {
  const [amountText, setAmountText] = useState('');
  const [rateText, setRateText] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [mode, setMode] = useState<InterestMode>('simple');
  const [interval, setInterval] = useState<CompoundInterval>('yearly');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [shareNote, setShareNote] = useState<string | null>(null);
  const [result, setResult] = useState<InterestResult | null>(null);

  function changeFromDate(value: string) {
    setFromDate(value);
    if (!/^\d{2}\/\d{2}\/\d{4}$/.test(value) || dateFieldError(value, { notAfterToday: true }) !== null) {
      return;
    }
    setToDate(formatToday());
  }

  function calculate() {
    if (!amountText.trim() || !rateText.trim() || !fromDate.trim() || !toDate.trim()) {
      setResult(null);
      setErrorMessage('Enter the loan amount, interest rate, and both dates.');
      return;
    }
    const dateError = dateFieldError(fromDate, { notAfterToday: true }) ?? dateFieldError(toDate);
    if (dateError) {
      setResult(null);
      setErrorMessage(dateError);
      return;
    }
    const outcome = calculateInterest({
      amount: Number(amountText),
      monthlyRate: Number(rateText),
      fromDate,
      toDate,
      mode,
      interval,
    });
    if (!outcome.ok) {
      setResult(null);
      setErrorMessage(ERRORS[outcome.error]);
      return;
    }
    setErrorMessage(null);
    setShareNote(null);
    setResult(outcome.result);
  }

  function shareResult() {
    if (result === null) {
      return;
    }
    const card = interestCard(Number(amountText), Number(rateText), result);
    const caption = [card.title, ...card.rows.map(row => `${row.label}: ${row.value}`), `${card.highlightLabel}: ${card.highlightValue}`].join('\n');
    shareOnWhatsApp(card, caption)
      .then(status => {
        setShareNote(status === 'attach' ? 'WhatsApp opened. Attach the saved result image in the chat.' : null);
      })
      .catch(() => setShareNote('Unable to open WhatsApp.'));
  }

  return (
    <View style={styles.screen}>
      <Header onBack={result !== null ? () => setResult(null) : onBack} topInset={topInset} />
      <FormScroll contentContainerStyle={styles.body}>
        {result === null ? (
          <Form
            amountText={amountText}
            errorMessage={errorMessage}
            fromDate={fromDate}
            interval={interval}
            mode={mode}
            onCalculate={calculate}
            rateText={rateText}
            setAmountText={setAmountText}
            setFromDate={changeFromDate}
            setInterval={setInterval}
            setMode={setMode}
            setRateText={setRateText}
            setToDate={setToDate}
            toDate={toDate}
          />
        ) : (
          <Result
            amount={Number(amountText)}
            onRecalculate={() => {
              setShareNote(null);
              setResult(null);
            }}
            onWhatsApp={shareResult}
            rate={Number(rateText)}
            result={result}
            shareNote={shareNote}
          />
        )}
      </FormScroll>
    </View>
  );
}

function Header({ topInset, onBack }: { topInset: number; onBack?: () => void }) {
  return (
    <View style={[styles.header, { paddingTop: topInset + 16 }]} testID="header">
      {onBack ? (
        <BackButton onPress={onBack} />
      ) : (
        <View style={styles.headerSpacer} />
      )}
      <Image accessibilityLabel="SwarnaSetu" resizeMode="contain" source={imageSource(emblem)} style={styles.logo} />
      <View style={styles.headerSpacer} />
    </View>
  );
}

type FormProps = {
  amountText: string;
  rateText: string;
  fromDate: string;
  toDate: string;
  mode: InterestMode;
  interval: CompoundInterval;
  errorMessage: string | null;
  setAmountText: (value: string) => void;
  setRateText: (value: string) => void;
  setFromDate: (value: string) => void;
  setToDate: (value: string) => void;
  setMode: (value: InterestMode) => void;
  setInterval: (value: CompoundInterval) => void;
  onCalculate: () => void;
};

function Form(props: FormProps) {
  return (
    <View>
      <Text style={styles.title}>Interest Calculator</Text>
      <Text style={styles.subtitle}>Calculate your gold loan interest and total repayment easily.</Text>
      <Field
        label="Loan Amount"
        note={loanAmountWords(props.amountText)}
        onChangeText={text => props.setAmountText(numericText(text))}
        suffix="₹"
        value={props.amountText}
      />
      <Field
        label="Interest Rate (per month)"
        onChangeText={text => props.setRateText(numericText(text))}
        suffix="%"
        value={props.rateText}
      />
      <View style={styles.field}>
        <Text style={styles.fieldLabel}>Interest type</Text>
        <InterestSwitch
          onSelect={id => props.setMode(id as InterestMode)}
          options={[
            { id: 'simple', label: 'Simple' },
            { id: 'compound', label: 'Compound' },
          ]}
          selected={props.mode}
        />
        {props.mode === 'compound' ? (
          <View style={styles.interval}>
            <InterestSwitch
              onSelect={id => props.setInterval(id as CompoundInterval)}
              options={[
                { id: 'yearly', label: 'Yearly' },
                { id: 'quarterly', label: 'Quarterly' },
                { id: 'half', label: '6 months' },
              ]}
              selected={props.interval}
            />
          </View>
        ) : null}
      </View>
      <DateField label="From date" notAfterToday onChange={props.setFromDate} value={props.fromDate} />
      <DateField label="To date" onChange={props.setToDate} value={props.toDate} />
      {props.errorMessage ? <Text style={styles.error}>{props.errorMessage}</Text> : null}
      <Pressable accessibilityRole="button" onPress={props.onCalculate} style={styles.button}>
        <Text style={styles.buttonText}>Calculate Interest →</Text>
      </Pressable>
    </View>
  );
}

function Field({
  label,
  value,
  onChangeText,
  suffix,
  note,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  suffix?: string;
  note?: string | null;
}) {
  const input = useRef<TextInput>(null);
  const reveal = useRevealField();

  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.inputRow}>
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
        {suffix ? <Text style={styles.suffix}>{suffix}</Text> : null}
      </View>
      {note ? <Text style={styles.words}>{note}</Text> : null}
    </View>
  );
}

function Result({
  amount,
  rate,
  result,
  onRecalculate,
  onWhatsApp,
  shareNote,
}: {
  amount: number;
  rate: number;
  result: InterestResult;
  onRecalculate: () => void;
  onWhatsApp: () => void;
  shareNote: string | null;
}) {
  return (
    <View>
      <Text style={styles.title}>Interest Calculation Result</Text>
      <Text style={styles.subtitle}>Here is the breakup of your gold loan.</Text>
      <CalculateResultCard amount={amount} rate={rate} tenure={result.tenure} />
      <View style={styles.summary}>
        <Text style={styles.summaryTitle}>Calculation Summary</Text>
        <Summary label="Interest Amount" value={rupees(result.interest)} />
        <Summary label="Total Payable Amount" value={rupees(result.total)} />
      </View>
      <View style={styles.actions}>
        <Pressable accessibilityRole="button" onPress={onRecalculate} style={[styles.button, styles.action]}>
          <Text style={styles.buttonText}>Recalculate</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={onWhatsApp} style={[styles.button, styles.action]}>
          <Text style={styles.buttonText}>Share</Text>
        </Pressable>
      </View>
      {shareNote ? <Text style={styles.shareNote}>{shareNote}</Text> : null}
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

function interestCard(amount: number, rate: number, result: InterestResult): ShareCard {
  return {
    title: 'Interest Calculation Result',
    rows: [
      { label: 'Loan Amount', value: rupees(amount) },
      { label: 'Interest Rate (per month)', value: `${rate.toFixed(2)}%` },
      { label: 'Loan Tenure', value: formatTenure(result.tenure) },
      { label: 'Interest Amount', value: rupees(result.interest) },
    ],
    highlightLabel: 'Total Payable Amount',
    highlightValue: rupees(result.total),
  };
}

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <ValueTip label={label} style={styles.summaryRow} value={value}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text numberOfLines={2} style={styles.summaryValue}>
        {value}
      </Text>
    </ValueTip>
  );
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
  title: { color: colors.text, fontFamily: 'Georgia', fontSize: 26, fontWeight: '700', textAlign: 'center' },
  subtitle: { color: '#5C675F', fontSize: 14, marginBottom: 18, marginTop: 8, textAlign: 'center' },
  field: { marginBottom: 14 },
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
  suffix: { color: '#5C675F', fontFamily: fonts.number },
  words: { color: '#5C675F', fontSize: 13, marginTop: 6 },
  shareNote: { color: '#5C675F', fontSize: 14, marginTop: 10, textAlign: 'center' },
  interval: { marginTop: 14 },
  error: { color: '#9B1C1C', fontSize: 14, marginTop: 12, textAlign: 'center' },
  actions: { flexDirection: 'row', gap: 8, marginTop: 18, zIndex: 1 },
  action: { flex: 1, marginTop: 0 },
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
  summary: {
    alignSelf: 'stretch',
    backgroundColor: colors.background,
    borderColor: colors.line,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 14,
    overflow: 'visible',
    zIndex: 3,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  summaryTitle: { color: colors.text, fontFamily: 'Georgia', fontSize: 16, fontWeight: '700', marginBottom: 4 },
  summaryRow: {
    alignItems: 'center',
    borderBottomColor: colors.line,
    borderBottomWidth: 1,
    flexDirection: 'row',
    minWidth: 0,
    paddingVertical: 10,
  },
  summaryLabel: { color: colors.text, flexShrink: 0, fontSize: 14, marginRight: 12, maxWidth: '46%' },
  summaryValue: {
    color: colors.text,
    flex: 1,
    flexShrink: 1,
    fontFamily: fonts.number,
    fontSize: 14,
    fontWeight: '700',
    minWidth: 0,
    textAlign: 'right',
  },
});
