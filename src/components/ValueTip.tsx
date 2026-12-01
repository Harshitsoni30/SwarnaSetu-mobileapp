import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Dimensions, Platform, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, fonts } from '../theme';
import { closeTip, nextTipId, openTip, subscribeTip } from './overlays';

type ValueTipProps = {
  label: string;
  value: string;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

const TIP_ROOM = 160;

export function ValueTip({ label, value, children, style }: ValueTipProps) {
  const id = useRef(nextTipId()).current;
  const hovering = useRef(false);
  const anchor = useRef<View>(null);
  const [open, setOpen] = useState(false);
  const [above, setAbove] = useState(false);

  useEffect(() => subscribeTip(active => setOpen(active === id)), [id]);

  function show() {
    openTip(id);
    anchor.current?.measureInWindow((_x, y, _width, height) => {
      const spaceBelow = Dimensions.get('window').height - y - height;
      setAbove(spaceBelow < TIP_ROOM);
    });
  }

  return (
    <View ref={anchor} style={[styles.anchor, open && styles.open]}>
      <Pressable
        accessibilityHint="Shows the full value"
        accessibilityLabel={label}
        onHoverIn={
          Platform.OS === 'web'
            ? () => {
                hovering.current = true;
                show();
              }
            : undefined
        }
        onHoverOut={
          Platform.OS === 'web'
            ? () => {
                hovering.current = false;
                closeTip(id);
              }
            : undefined
        }
        onPress={() => {
          if (hovering.current) {
            return;
          }
          if (open) {
            closeTip(id);
            return;
          }
          show();
        }}
        style={style}>
        {children}
      </Pressable>
      {open ? (
        <View pointerEvents="none" style={[styles.tooltip, above ? styles.above : styles.below]}>
          <View style={[styles.caret, above ? styles.caretAbove : styles.caretBelow]} />
          <Text style={styles.tooltipText}>{value}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  anchor: { alignSelf: 'stretch', position: 'relative', width: '100%', zIndex: 0 },
  open: { zIndex: 4 },
  tooltip: {
    alignItems: 'flex-end',
    alignSelf: 'flex-end',
    backgroundColor: '#FFFCF8',
    borderColor: colors.gold,
    borderRadius: 14,
    borderWidth: 1,
    elevation: 4,
    paddingHorizontal: 14,
    paddingVertical: 12,
    position: 'absolute',
    right: 0,
    shadowColor: '#16362C',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    zIndex: 4,
  },
  below: { marginTop: 10, top: '100%' },
  above: { bottom: '100%', marginBottom: 10 },
  caret: {
    backgroundColor: '#FFFCF8',
    borderColor: colors.gold,
    height: 12,
    position: 'absolute',
    width: 12,
  },
  caretBelow: {
    borderLeftWidth: 1,
    borderTopWidth: 1,
    right: 16,
    top: -7,
    transform: [{ rotate: '45deg' }],
  },
  caretAbove: {
    borderBottomWidth: 1,
    borderRightWidth: 1,
    bottom: -7,
    right: 16,
    transform: [{ rotate: '45deg' }],
  },
  tooltipText: {
    color: colors.text,
    fontFamily: fonts.number,
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 20,
    textAlign: 'right',
  },
});
