import { useState } from 'react';
import { Image, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';

import goldBar from '../assets/bhav-gold-bar.png';
import bangles from '../assets/floral-bangles.webp';
import scales from '../assets/girvi-scales.png';
import emblem from '../assets/swarnasetu-emblem.png';
import { imageSource } from '../components/imageSource';
import { openContact } from '../components/openContact';
import { whatsappLink } from '../share/whatsapp';
import { colors, fonts } from '../theme';
import { PrivacyScreen } from './PrivacyScreen';
import { TermsScreen } from './TermsScreen';

const PHONE = '7415525564';
const EMAIL = 'hsoni2841@gmail.com';

const FEATURES = [
  { label: 'Live Gold & Silver Rates', image: goldBar },
  { label: 'Girvi Calculator', image: scales },
  { label: 'Interest Calculator', image: bangles },
] as const;

type AboutLink = { label: string; url: string };

type AboutRow = {
  title: string;
  detail?: string;
  links?: AboutLink[];
  onPress?: () => void;
};

export function AboutScreen({ topInset }: { topInset: number }) {
  const [page, setPage] = useState<'about' | 'privacy' | 'terms'>('about');
  const rows: AboutRow[] = [
    { title: 'Rate Source', detail: 'Live rates from trusted market sources' },
    { title: 'Privacy Policy', onPress: () => setPage('privacy') },
    { title: 'Terms & Conditions', onPress: () => setPage('terms') },
    {
      title: 'Contact Us / Feedback',
      links: [
        { label: PHONE, url: `tel:${PHONE}` },
        { label: EMAIL, url: `mailto:${EMAIL}` },
      ],
    },
    { title: 'Share App', onPress: shareApp },
    { title: 'Rate Us on Play Store' },
  ];

  if (page === 'privacy') {
    return <PrivacyScreen onBack={() => setPage('about')} topInset={topInset} />;
  }

  if (page === 'terms') {
    return <TermsScreen onBack={() => setPage('about')} topInset={topInset} />;
  }

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: topInset + 12 }]}>
        <Image accessibilityLabel="SwarnaSetu" resizeMode="contain" source={imageSource(emblem)} style={styles.logo} />
      </View>
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={styles.tagline}>Gold • Silver • Calculators</Text>
        <View style={styles.intro}>
          <Text style={styles.introText}>
            SwarnaSetu is a simple and reliable app for jewellers and traders to check live Gold & Silver rates and
            use essential calculators.
          </Text>
        </View>
        <Text style={styles.section}>Key Features</Text>
        <View style={styles.features}>
          {FEATURES.map(feature => (
            <View key={feature.label} style={styles.feature}>
              <Image accessibilityLabel={feature.label} resizeMode="contain" source={imageSource(feature.image)} style={styles.featureImage} />
              <Text style={styles.featureLabel}>{feature.label}</Text>
            </View>
          ))}
        </View>
        {rows.map(row => (
          <Pressable
            accessibilityRole={row.onPress ? 'button' : undefined}
            key={row.title}
            onPress={row.onPress}
            style={styles.row}>
            <View style={styles.rowCopy}>
              <Text style={styles.rowTitle}>{row.title}</Text>
              {row.links ? (
                <View style={styles.links}>
                  {row.links.map(link => (
                    <Pressable accessibilityRole="link" key={link.url} onPress={() => openContact(link.url)}>
                      <Text style={styles.link}>{link.label}</Text>
                    </Pressable>
                  ))}
                </View>
              ) : null}
              {row.detail ? (
                <Text selectable style={styles.rowDetail}>
                  {row.detail}
                </Text>
              ) : null}
            </View>
            {row.onPress ? <Text style={styles.chevron}>›</Text> : null}
          </Pressable>
        ))}
        <Text style={styles.version}>App Version v1.0.0</Text>
      </ScrollView>
    </View>
  );
}

function shareApp() {
  const message = 'SwarnaSetu — Gold • Silver • Calculators';
  Share.share({ message }).catch(() => {
    if (typeof window !== 'undefined') {
      window.open(whatsappLink(message), '_blank', 'noopener,noreferrer');
    }
  });
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.background, flex: 1 },
  header: {
    alignItems: 'center',
    backgroundColor: colors.background,
    paddingBottom: 8,
  },
  logo: { height: 72, width: 210 },
  body: { paddingBottom: 28, paddingHorizontal: 18, paddingTop: 18 },
  tagline: { color: colors.text, fontFamily: 'Georgia', fontSize: 14, textAlign: 'center' },
  intro: {
    backgroundColor: '#FFFCF8',
    borderColor: colors.gold,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  introText: { color: colors.text, fontSize: 14, lineHeight: 22, textAlign: 'center' },
  section: { color: colors.primary, fontFamily: 'Georgia', fontSize: 18, fontWeight: '700', marginTop: 18 },
  features: { flexDirection: 'row', gap: 8, marginTop: 10 },
  feature: {
    alignItems: 'center',
    backgroundColor: '#FFFCF8',
    borderColor: colors.line,
    borderRadius: 14,
    borderWidth: 1,
    flex: 1,
    paddingHorizontal: 6,
    paddingVertical: 12,
  },
  featureImage: { height: 48, width: 56 },
  featureLabel: { color: colors.text, fontSize: 12, marginTop: 8, textAlign: 'center' },
  row: {
    alignItems: 'center',
    backgroundColor: '#FFFCF8',
    borderColor: colors.line,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    marginTop: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  rowCopy: { flex: 1, paddingRight: 8 },
  rowTitle: { color: colors.text, fontFamily: 'Georgia', fontSize: 15, fontWeight: '700' },
  rowDetail: { color: '#5C675F', fontFamily: fonts.number, fontSize: 12, lineHeight: 18, marginTop: 2 },
  links: { marginTop: 4 },
  link: { color: colors.primary, fontFamily: fonts.number, fontSize: 14, marginTop: 4, textDecorationLine: 'underline' },
  chevron: { color: colors.gold, fontSize: 22 },
  version: {
    color: '#5C675F',
    fontFamily: fonts.number,
    fontSize: 13,
    marginTop: 18,
    textAlign: 'center',
  },
});
