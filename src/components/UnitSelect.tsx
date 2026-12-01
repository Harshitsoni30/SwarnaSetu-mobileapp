import { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme';
import { dismissOverlays, subscribeDismiss } from './overlays';

type UnitOption = { id: string; label: string };

type Anchor = { x: number; y: number; width: number };

export function UnitSelect({
  label,
  selected,
  options,
  onSelect,
}: {
  label: string;
  selected: string;
  options: UnitOption[];
  onSelect: (id: string) => void;
}) {
  const anchor = useRef<View>(null);
  const [open, setOpen] = useState(false);
  const [place, setPlace] = useState<Anchor>({ x: 0, y: 0, width: 0 });
  const current = options.find(option => option.id === selected);

  useEffect(() => subscribeDismiss(() => setOpen(false)), []);

  if (current === undefined) {
    return null;
  }

  function toggle() {
    if (open) {
      setOpen(false);
      return;
    }
    dismissOverlays();
    anchor.current?.measureInWindow((x, y, width, height) => {
      setPlace({ x, y: y + height + 4, width });
      setOpen(true);
    });
  }

  return (
    <View ref={anchor}>
      <Pressable accessibilityLabel={label} accessibilityRole="button" onPress={toggle} style={styles.unit}>
        <Text style={styles.unitText}>{current.label}</Text>
      </Pressable>
      <Modal animationType="fade" onRequestClose={() => setOpen(false)} transparent visible={open}>
        <View style={styles.backdrop}>
          <Pressable
            accessibilityLabel="Close menu"
            accessibilityRole="button"
            onPress={() => setOpen(false)}
            onPressIn={() => setOpen(false)}
            style={styles.dismiss}
          />
          <View style={[styles.menu, { left: place.x, minWidth: Math.max(place.width, 120), top: place.y }]}>
            {options.map(option => (
              <Pressable
                accessibilityRole="button"
                key={option.id}
                onPress={() => {
                  onSelect(option.id);
                  setOpen(false);
                }}
                style={styles.menuItem}>
                <Text style={styles.unitText}>{option.label}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  unit: { borderColor: colors.line, borderRadius: 8, borderWidth: 1, paddingHorizontal: 8, paddingVertical: 6 },
  unitText: { color: colors.text, fontSize: 12 },
  backdrop: { flex: 1 },
  dismiss: { bottom: 0, left: 0, position: 'absolute', right: 0, top: 0 },
  menu: {
    backgroundColor: '#FFFFFF',
    borderColor: colors.gold,
    borderRadius: 8,
    borderWidth: 1,
    position: 'absolute',
    zIndex: 1,
  },
  menuItem: { paddingHorizontal: 10, paddingVertical: 8 },
});
