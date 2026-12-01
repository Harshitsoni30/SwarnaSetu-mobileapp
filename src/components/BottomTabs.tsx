import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme';

export type HomeTab = 'home' | 'bhav' | 'girvi' | 'about';

type BottomTabsProps = {
  selected: HomeTab;
  onSelect: (tab: HomeTab) => void;
};

const TABS: { id: HomeTab; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'girvi', label: 'Girvi' },
  // { id: 'bhav', label: 'Bhav' },
  { id: 'about', label: 'About' },
];

export function BottomTabs({ selected, onSelect }: BottomTabsProps) {
  return (
    <View style={styles.bar}>
      {TABS.map(tab => {
        const active = tab.id === selected;
        const color = active ? colors.primary : '#8A8478';
        return (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            key={tab.id}
            onPress={() => onSelect(tab.id)}
            style={styles.item}>
            <TabIcon color={color} name={tab.id} />
            <Text style={[styles.label, { color }]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function TabIcon({ name, color }: { name: HomeTab; color: string }) {
  if (name === 'home') {
    return <HomeIcon color={color} />;
  }
  if (name === 'bhav') {
    return <BhavIcon color={color} />;
  }
  if (name === 'girvi') {
    return <GirviIcon color={color} />;
  }
  return <AboutIcon color={color} />;
}

function BhavIcon({ color }: { color: string }) {
  return (
    <View style={styles.icon}>
      <View style={[styles.bhavBar, { borderColor: color }]} />
      <View style={[styles.bhavBar, styles.bhavBarShort, { borderColor: color }]} />
    </View>
  );
}

function HomeIcon({ color }: { color: string }) {
  return (
    <View style={styles.icon}>
      <View style={[styles.roof, { borderColor: color }]} />
      <View style={[styles.house, { borderColor: color }]} />
    </View>
  );
}

function GirviIcon({ color }: { color: string }) {
  return (
    <View style={[styles.calc, { borderColor: color }]}>
      <View style={[styles.calcBar, { backgroundColor: color }]} />
    </View>
  );
}

function AboutIcon({ color }: { color: string }) {
  return (
    <View style={[styles.aboutMark, { borderColor: color }]}>
      <View style={[styles.aboutDot, { backgroundColor: color }]} />
      <View style={[styles.aboutStem, { backgroundColor: color }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: '#FFFFFF',
    borderTopColor: '#E4E0D8',
    borderTopWidth: 1,
    flexDirection: 'row',
    paddingBottom: 10,
    paddingTop: 8,
  },
  item: {
    alignItems: 'center',
    flex: 1,
    gap: 4,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
  },
  icon: {
    alignItems: 'center',
    height: 24,
    justifyContent: 'center',
    width: 24,
  },
  roof: {
    borderLeftWidth: 2,
    borderTopWidth: 2,
    height: 12,
    marginTop: 8,
    transform: [{ rotate: '45deg' }],
    width: 12,
  },
  house: {
    borderWidth: 2,
    height: 9,
    marginTop: -5,
    width: 14,
  },
  calc: {
    borderRadius: 4,
    borderWidth: 2,
    height: 20,
    justifyContent: 'flex-end',
    padding: 3,
    width: 18,
  },
  calcBar: {
    height: 2,
    marginBottom: 2,
  },
  bhavBar: {
    borderBottomWidth: 2,
    height: 8,
    width: 16,
  },
  bhavBarShort: {
    marginTop: 3,
    width: 12,
  },
  aboutMark: {
    alignItems: 'center',
    borderRadius: 10,
    borderWidth: 2,
    height: 20,
    justifyContent: 'center',
    width: 20,
  },
  aboutDot: {
    borderRadius: 1,
    height: 2,
    marginBottom: 2,
    width: 2,
  },
  aboutStem: {
    borderRadius: 1,
    height: 7,
    width: 2,
  },
});
