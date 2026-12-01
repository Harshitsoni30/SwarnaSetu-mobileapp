import { useEffect, useRef } from 'react';
import { Animated, Image, StyleSheet, Text, View } from 'react-native';

import emblem from '../assets/swarnasetu-emblem.png';
import { imageSource } from '../components/imageSource';
import { colors } from '../theme';

type WelcomeIntroProps = {
  topInset: number;
  onDone: () => void;
};

export function WelcomeIntro({ topInset, onDone }: WelcomeIntroProps) {
  const logo = useRef(new Animated.Value(0)).current;
  const title = useRef(new Animated.Value(0)).current;
  const made = useRef(new Animated.Value(0)).current;
  const screen = useRef(new Animated.Value(1)).current;
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    const animation = Animated.sequence([
      Animated.timing(logo, { duration: 700, toValue: 1, useNativeDriver: true }),
      Animated.timing(title, { duration: 500, toValue: 1, useNativeDriver: true }),
      Animated.timing(made, { duration: 800, toValue: 1, useNativeDriver: true }),
      Animated.delay(900),
      Animated.timing(screen, { duration: 400, toValue: 0, useNativeDriver: true }),
    ]);
    animation.start(({ finished }) => {
      if (finished) {
        done.current();
      }
    });
    return () => animation.stop();
  }, [logo, made, screen, title]);

  return (
    <Animated.View accessibilityLabel="Welcome to SwarnaSetu. Made in India." style={[styles.screen, { opacity: screen, paddingTop: topInset }]}>
      <Animated.View style={{ opacity: logo, transform: [{ scale: logo.interpolate({ inputRange: [0, 1], outputRange: [0.86, 1] }) }] }}>
        <Image accessibilityLabel="SwarnaSetu" resizeMode="contain" source={imageSource(emblem)} style={styles.logo} />
      </Animated.View>
      <Animated.View style={[styles.copy, rise(title)]}>
        <Text style={styles.welcome}>Welcome to</Text>
        <Text style={styles.name}>SwarnaSetu</Text>
      </Animated.View>
      <Animated.View style={[styles.madeWrap, drop(made)]}>
        <View style={styles.ribbon}>
          <View style={styles.saffron} />
          <View style={styles.white} />
          <View style={styles.green} />
        </View>
        <Text style={styles.made}>Made in India</Text>
      </Animated.View>
    </Animated.View>
  );
}

function rise(value: Animated.Value) {
  return {
    opacity: value,
    transform: [{ translateY: value.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }],
  };
}

function drop(value: Animated.Value) {
  return {
    opacity: value,
    transform: [
      { translateY: value.interpolate({ inputRange: [0, 1], outputRange: [0, 42] }) },
      { scale: value.interpolate({ inputRange: [0, 1], outputRange: [1, 0.82] }) },
    ],
  };
}

const styles = StyleSheet.create({
  screen: {
    alignItems: 'center',
    backgroundColor: colors.background,
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  logo: { height: 110, width: 260 },
  copy: { alignItems: 'center', marginTop: 28 },
  welcome: { color: '#5C675F', fontFamily: 'Georgia', fontSize: 20 },
  name: { color: colors.primary, fontFamily: 'Georgia', fontSize: 36, fontWeight: '700', marginTop: 4 },
  madeWrap: { alignItems: 'center', marginTop: 18 },
  ribbon: { flexDirection: 'row', height: 4, marginBottom: 6, width: 48 },
  saffron: { backgroundColor: '#FF9933', flex: 1 },
  white: { backgroundColor: '#FFFFFF', borderColor: colors.line, borderWidth: 0.5, flex: 1 },
  green: { backgroundColor: '#138808', flex: 1 },
  made: { color: colors.text, fontFamily: 'Georgia', fontSize: 13 },
});
