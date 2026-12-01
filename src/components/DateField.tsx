import { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { parseDate } from '../interest/calculate';
import { colors, fonts } from '../theme';
import { dateFieldError, maskDate } from './dateMask';
import { useRevealField } from './FormScroll';
import { dismissOverlays, subscribeDismiss } from './overlays';

const ROW = 28;
const YEAR_START = 1970;
const YEAR_END = 2100;

type DateFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  notAfterToday?: boolean;
};

type DateParts = {
  day: number;
  month: number;
  year: number;
};

export function DateField({ label, value, onChange, notAfterToday = false }: DateFieldProps) {
  const input = useRef<TextInput>(null);
  const reveal = useRevealField();
  const [open, setOpen] = useState(false);
  const error = dateFieldError(value, { notAfterToday });
  const maximum = notAfterToday ? liveDate() : undefined;

  useEffect(() => subscribeDismiss(() => setOpen(false)), []);

  function openPicker() {
    dismissOverlays();
    setOpen(true);
  }

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.row}>
        <TextInput
          accessibilityLabel={label}
          keyboardType="number-pad"
          onChangeText={text => onChange(maskDate(text, value))}
          onFocus={() => {
            dismissOverlays();
            reveal(input.current);
          }}
          placeholder="DD/MM/YYYY"
          placeholderTextColor="#9A8B74"
          ref={input}
          style={styles.input}
          value={value}
        />
        <Pressable accessibilityLabel={`Open ${label} picker`} accessibilityRole="button" onPress={openPicker}>
          <CalendarIcon />
        </Pressable>
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Modal animationType="fade" onRequestClose={() => setOpen(false)} transparent visible={open}>
        <View style={styles.backdrop}>
          <Pressable
            accessibilityLabel="Close date picker"
            accessibilityRole="button"
            onPress={() => setOpen(false)}
            onPressIn={() => setOpen(false)}
            style={styles.dismiss}
          />
          <View style={styles.sheet}>
            <DateWheels
              maximum={maximum}
              onClose={() => setOpen(false)}
              onConfirm={next => {
                onChange(next);
                setOpen(false);
              }}
              value={value}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

function DateWheels({
  value,
  maximum,
  onConfirm,
  onClose,
}: {
  value: string;
  maximum?: DateParts;
  onConfirm: (next: string) => void;
  onClose: () => void;
}) {
  const initial = clampDate(dateParts(value), maximum);
  const [day, setDay] = useState(initial.day);
  const [month, setMonth] = useState(initial.month);
  const [year, setYear] = useState(initial.year);
  const maxYear = maximum?.year ?? YEAR_END;
  const maxMonth = maximum && year === maximum.year ? maximum.month : 12;
  const monthLength = daysInMonth(Math.min(month, maxMonth), year);
  const maxDay = maximum && year === maximum.year && month === maximum.month ? maximum.day : monthLength;
  const dayCount = Math.min(monthLength, maxDay);
  const days = Array.from({ length: dayCount }, (_, index) => index + 1);
  const months = Array.from({ length: maxMonth }, (_, index) => index + 1);
  const years = Array.from({ length: maxYear - YEAR_START + 1 }, (_, index) => YEAR_START + index);
  const chosenMonth = Math.min(month, maxMonth);
  const chosenDay = Math.min(day, dayCount);

  useEffect(() => {
    if (month !== chosenMonth) {
      setMonth(chosenMonth);
    }
    if (day !== chosenDay) {
      setDay(chosenDay);
    }
  }, [chosenDay, chosenMonth, day, month]);

  return (
    <View>
      <View style={styles.sheetHeader}>
        <Pressable accessibilityLabel="Close" accessibilityRole="button" onPress={onClose} style={styles.close}>
          <Text style={styles.closeText}>×</Text>
        </Pressable>
      </View>
      <View style={styles.wheels}>
        <View pointerEvents="none" style={styles.band} />
        <Wheel items={days} label="Day" onIndex={index => setDay(index + 1)} selected={chosenDay - 1} />
        <Wheel format={monthLabel} items={months} label="Month" onIndex={index => setMonth(index + 1)} selected={chosenMonth - 1} wide />
        <Wheel items={years} label="Year" onIndex={index => setYear(years[index] ?? YEAR_START)} selected={year - YEAR_START} />
      </View>
      <View style={styles.actions}>
        <Pressable
          accessibilityLabel="Now"
          accessibilityRole="button"
          onPress={() => {
            const now = new Date();
            onConfirm(formatParts(now.getDate(), now.getMonth() + 1, now.getFullYear()));
          }}
          style={styles.today}>
          <Text style={styles.todayText}>Now</Text>
        </Pressable>
        <Pressable
          accessibilityLabel="Done"
          accessibilityRole="button"
          onPress={() => onConfirm(formatParts(chosenDay, chosenMonth, year))}
          style={styles.done}>
          <Text style={styles.doneText}>Done</Text>
        </Pressable>
      </View>
    </View>
  );
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function monthLabel(month: number): string {
  return `${MONTHS[month - 1]} (${String(month).padStart(2, '0')})`;
}

function Wheel({
  items,
  label,
  selected,
  onIndex,
  format,
  wide = false,
}: {
  items: number[];
  label: string;
  selected: number;
  onIndex: (index: number) => void;
  format?: (item: number) => string;
  wide?: boolean;
}) {
  const list = useRef<ScrollView>(null);
  const skipAlign = useRef(false);
  const aligned = useRef(false);
  const offsetY = useRef(selected * ROW);
  const current = useRef(selected);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    current.current = selected;
  }, [selected]);

  useEffect(() => {
    if (skipAlign.current) {
      skipAlign.current = false;
      return;
    }
    list.current?.scrollTo({ y: current.current * ROW, animated: false });
  }, [selected, items.length]);

  useEffect(() => {
    const id = setTimeout(() => {
      aligned.current = true;
    }, 60);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    return () => {
      if (timer.current) {
        clearTimeout(timer.current);
      }
    };
  }, []);

  function selectAt(offset: number) {
    const next = Math.min(items.length - 1, Math.max(0, Math.round(offset / ROW)));
    if (next === current.current) {
      return;
    }
    skipAlign.current = true;
    current.current = next;
    onIndex(next);
  }

  function follow(offset: number) {
    if (!aligned.current) {
      return;
    }
    offsetY.current = offset;
    selectAt(offset);
    if (timer.current) {
      clearTimeout(timer.current);
    }
    timer.current = setTimeout(() => {
      const snapped = Math.min(items.length - 1, Math.max(0, Math.round(offsetY.current / ROW)));
      const target = snapped * ROW;
      if (Math.abs(offsetY.current - target) > 1) {
        offsetY.current = target;
        list.current?.scrollTo({ y: target, animated: false });
      }
      selectAt(target);
    }, 80);
  }

  return (
    <View style={[styles.column, wide && styles.wideColumn]}>
      <Text style={styles.columnLabel}>{label}</Text>
      <ScrollView
        contentContainerStyle={styles.wheelPad}
        onScroll={event => follow(event.nativeEvent.contentOffset.y)}
        ref={list}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        snapToInterval={ROW}
        style={styles.wheel}>
        {items.map((item, index) => (
          <Pressable
            accessibilityLabel={`${label} ${format ? format(item) : item}`}
            key={item}
            onPress={() => {
              aligned.current = true;
              offsetY.current = index * ROW;
              selectAt(index * ROW);
              list.current?.scrollTo({ y: index * ROW, animated: true });
            }}
            style={styles.cell}>
            <Text numberOfLines={1} style={index === selected ? styles.selected : styles.idle}>
              {format ? format(item) : item}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

function CalendarIcon() {
  return (
    <View style={styles.icon}>
      <View style={styles.iconHeader} />
      <View style={styles.iconGrid}>
        <View style={styles.iconDot} />
        <View style={styles.iconDot} />
        <View style={styles.iconDot} />
        <View style={styles.iconDot} />
      </View>
    </View>
  );
}

function liveDate(): DateParts {
  const now = new Date();
  return { day: now.getDate(), month: now.getMonth() + 1, year: now.getFullYear() };
}

function clampDate(parts: DateParts, maximum?: DateParts): DateParts {
  if (!maximum || parts.year < maximum.year) {
    return parts;
  }
  if (parts.year > maximum.year) {
    return maximum;
  }
  if (parts.month > maximum.month) {
    return maximum;
  }
  if (parts.month === maximum.month && parts.day > maximum.day) {
    return { day: maximum.day, month: parts.month, year: parts.year };
  }
  return parts;
}

function dateParts(value: string): DateParts {
  const parsed = parseDate(value);
  const date = parsed === null ? new Date() : new Date(parsed);
  if (parsed === null) {
    return { day: date.getDate(), month: date.getMonth() + 1, year: date.getFullYear() };
  }
  return { day: date.getUTCDate(), month: date.getUTCMonth() + 1, year: date.getUTCFullYear() };
}

function daysInMonth(month: number, year: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function formatParts(day: number, month: number, year: number): string {
  return `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`;
}

const styles = StyleSheet.create({
  field: { marginBottom: 14 },
  label: { color: colors.text, fontFamily: 'Georgia', fontSize: 14, fontWeight: '700', marginBottom: 6 },
  row: {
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
  error: { color: '#9B1C1C', fontSize: 13, marginTop: 6 },
  icon: { borderColor: colors.primary, borderRadius: 3, borderWidth: 1.5, height: 18, width: 18 },
  iconHeader: { backgroundColor: colors.primary, height: 4 },
  iconGrid: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-evenly', paddingTop: 2 },
  iconDot: { backgroundColor: colors.primary, borderRadius: 1, height: 3, marginTop: 2, width: 3 },
  backdrop: { alignItems: 'center', backgroundColor: 'rgba(22,54,44,0.45)', flex: 1, justifyContent: 'center' },
  dismiss: { bottom: 0, left: 0, position: 'absolute', right: 0, top: 0 },
  sheet: { backgroundColor: '#FFFFFF', borderRadius: 16, maxWidth: 300, paddingBottom: 10, paddingTop: 4, width: '78%', zIndex: 1 },
  wheels: { flexDirection: 'row', height: ROW * 5 + 28, justifyContent: 'space-evenly' },
  band: {
    borderBottomColor: '#E6E6E6',
    borderBottomWidth: 1,
    borderTopColor: '#E6E6E6',
    borderTopWidth: 1,
    height: ROW,
    left: 16,
    position: 'absolute',
    right: 16,
    top: 28 + ROW * 2,
  },
  column: { flex: 0.7 },
  wideColumn: { flex: 1.8 },
  columnLabel: { color: '#8A8478', fontSize: 12, height: 28, textAlign: 'center' },
  wheel: { height: ROW * 5 },
  wheelPad: { paddingVertical: ROW * 2 },
  cell: { alignItems: 'center', height: ROW, justifyContent: 'center' },
  selected: { color: '#1A1A1A', fontFamily: fonts.number, fontSize: 14, fontWeight: '700' },
  idle: { color: '#C8C8C8', fontFamily: fonts.number, fontSize: 14 },
  sheetHeader: { alignItems: 'flex-end', paddingRight: 10 },
  close: { alignItems: 'center', height: 28, justifyContent: 'center', width: 28 },
  closeText: { color: colors.primary, fontSize: 22, lineHeight: 24 },
  actions: { flexDirection: 'row', gap: 8, marginHorizontal: 12, marginTop: 6 },
  today: {
    alignItems: 'center',
    borderColor: colors.primary,
    borderRadius: 24,
    borderWidth: 1,
    flex: 1,
    paddingVertical: 8,
  },
  todayText: { color: colors.primary, fontFamily: 'Georgia', fontSize: 14, fontWeight: '700' },
  done: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 24,
    flex: 1,
    paddingVertical: 8,
  },
  doneText: { color: colors.onPrimary, fontFamily: 'Georgia', fontSize: 14, fontWeight: '700' },
});
