import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { BottomTabs, type HomeTab } from '../components/BottomTabs';
import { colors } from '../theme';
import { AboutScreen } from './AboutScreen';
import { CalculateScreen } from './CalculateScreen';
import { GirviLoanScreen } from './GirviLoanScreen';

type HomeScreenProps = {
  topInset: number;
  onSignOut?: () => void;
  accessToken?: string;
};

export function HomeScreen({ topInset, accessToken }: HomeScreenProps) {
  const [tab, setTab] = useState<HomeTab>('home');

  return (
    <View style={styles.screen} testID="screen">
      <View style={styles.content}>
        <View style={[styles.fill, tab === 'home' ? null : styles.hidden]}>
          <CalculateScreen topInset={topInset} />
        </View>
        {tab === 'girvi' ? (
          <GirviLoanScreen accessToken={accessToken} topInset={topInset} />
        ) : null}
        {/* Bhav tab commented out for now.
        {tab === 'bhav' ? (
          <BlankTab title="Bhav" topInset={topInset}>
            <Text style={styles.comingSoon}>Coming soon</Text>
          </BlankTab>
        ) : null} */}
        {tab === 'about' ? <AboutScreen topInset={topInset} /> : null}
      </View>
      <BottomTabs onSelect={setTab} selected={tab} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.background,
    flex: 1,
  },
  content: {
    flex: 1,
  },
  fill: {
    flex: 1,
  },
  hidden: {
    display: 'none',
  },
});
