import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme';

export function BackButton({ onPress }: { onPress: () => void }) {
  return (
    <Pressable accessibilityLabel="Back" accessibilityRole="button" hitSlop={6} onPress={onPress} style={styles.button}>
      <View style={styles.badge}>
        <View style={styles.chevron} />
      </View>
      <Text style={styles.label}>Back</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    backgroundColor: '#FFFCF8',
    borderColor: colors.gold,
    borderRadius: 22,
    borderWidth: 1,
    elevation: 2,
    flexDirection: 'row',
    flexShrink: 0,
    gap: 8,
    height: 40,
    paddingLeft: 5,
    paddingRight: 14,
    shadowColor: '#12382C',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
  },
  badge: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 15,
    height: 30,
    justifyContent: 'center',
    width: 30,
  },
  chevron: {
    borderColor: colors.onPrimary,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
    height: 8,
    marginLeft: 3,
    transform: [{ rotate: '45deg' }],
    width: 8,
  },
  label: { color: colors.primary, fontFamily: 'Georgia', fontSize: 15, fontWeight: '700' },
});
