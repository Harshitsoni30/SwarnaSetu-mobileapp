import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { openContact } from '../components/openContact';

import emblem from '../assets/swarnasetu-emblem.png';
import { BackButton } from '../components/BackButton';
import { imageSource } from '../components/imageSource';
import { colors, fonts } from '../theme';

const UPDATED = '30 November 2026';
const EMAIL = 'hsoni2841@gmail.com';

type Section = {
  title: string;
  paragraphs?: string[];
  bullets?: string[];
};

const SECTIONS: Section[] = [
  {
    title: '1. About SwarnaSetu',
    paragraphs: [
      'SwarnaSetu is a jewellery utility application designed to help users view gold and silver rates and use tools such as the Girvi Calculator and Interest Calculator.',
      'The app is intended for informational and calculation purposes only.',
    ],
  },
  {
    title: '2. Gold and Silver Rates',
    bullets: [
      'Gold and silver rates displayed in the app are obtained from third-party data providers.',
      'Rates may be delayed, change frequently, or differ from actual local market rates.',
      'We do not guarantee the accuracy, completeness or availability of market rates.',
      'Users should verify rates with their local jeweller or market before making any transaction.',
      'SwarnaSetu is not responsible for any financial loss arising from the use of displayed rates.',
    ],
  },
  {
    title: '3. Calculators',
    paragraphs: [
      'The Girvi Calculator and Interest Calculator provide estimated results based on the information entered by the user.',
      'Actual loan amounts, interest charges, valuation and repayment terms may differ depending on the lender, jeweller or applicable agreement.',
      'Users are responsible for verifying all calculations before relying on them.',
    ],
  },
  {
    title: '4. No Financial Advice',
    paragraphs: [
      'SwarnaSetu does not provide financial, investment, banking or lending advice.',
      'The app does not offer or approve loans and does not facilitate the purchase or sale of gold or silver.',
    ],
  },
  {
    title: '5. Third-Party Services and Advertisements',
    paragraphs: [
      'The app may use third-party services to provide market data, analytics or advertisements.',
      'We are not responsible for the content, availability or policies of third-party services.',
    ],
  },
  {
    title: '6. User Responsibilities',
    paragraphs: ['Users agree to:'],
    bullets: [
      'Use the app only for lawful purposes.',
      'Verify rates and calculations independently.',
      'Not misuse, copy, modify or attempt to disrupt the app or its services.',
    ],
  },
  {
    title: '7. Intellectual Property',
    paragraphs: [
      'The SwarnaSetu name, logo, app design and original content are owned by SwarnaSetu or its respective rights holders.',
      'Users may not reproduce or distribute app content without permission, except where permitted by law.',
    ],
  },
  {
    title: '8. App Availability and Updates',
    paragraphs: [
      'We may update, modify, suspend or discontinue any feature of the app at any time.',
      'We do not guarantee uninterrupted access or error-free operation.',
    ],
  },
  {
    title: '9. Limitation of Liability',
    paragraphs: [
      'To the extent permitted by applicable law, SwarnaSetu shall not be liable for losses, damages or decisions made based on market rates, calculator results, third-party data or temporary service interruptions.',
    ],
  },
  {
    title: '10. Changes to These Terms',
    paragraphs: [
      'We may update these Terms & Conditions from time to time. Updated terms will be published within the app.',
      'Continued use of the app after changes means you acknowledge the updated terms.',
    ],
  },
  {
    title: '11. Governing Law',
    paragraphs: [
      'These Terms & Conditions shall be governed by the laws of India. Any disputes shall be subject to the applicable courts in India.',
    ],
  },
  {
    title: '12. Contact Us',
    paragraphs: [
      'For questions or feedback regarding these Terms & Conditions, contact us:',
      `Email: ${EMAIL}`,
      'App Name: SwarnaSetu',
    ],
  },
];

export function TermsScreen({ topInset, onBack }: { topInset: number; onBack: () => void }) {
  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: topInset + 16 }]}>
        <BackButton onPress={onBack} />
        <Image accessibilityLabel="SwarnaSetu" resizeMode="contain" source={imageSource(emblem)} style={styles.logo} />
        <View style={styles.headerSpacer} />
      </View>
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={styles.title}>Terms & Conditions</Text>
        <Text style={styles.updated}>Last Updated: {UPDATED}</Text>
        <Text style={styles.paragraph}>
          Welcome to SwarnaSetu. By using this application, you agree to the following Terms & Conditions. Please read
          them carefully.
        </Text>
        {SECTIONS.map(section => (
          <View key={section.title}>
            <Text style={styles.section}>{section.title}</Text>
            {section.paragraphs?.map(paragraph =>
              paragraph.startsWith('Email: ') ? (
                <Pressable accessibilityRole="link" key={paragraph} onPress={() => openContact(`mailto:${EMAIL}`)}>
                  <Text style={[styles.paragraph, styles.link]}>{paragraph}</Text>
                </Pressable>
              ) : (
                <Text key={paragraph} style={styles.paragraph}>
                  {paragraph}
                </Text>
              ),
            )}
            {section.bullets?.map(bullet => (
              <Text key={bullet} style={styles.bullet}>
                {'•  '}
                {bullet}
              </Text>
            ))}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.background, flex: 1 },
  header: {
    alignItems: 'center',
    backgroundColor: colors.background,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 8,
    paddingHorizontal: 14,
  },
  headerSpacer: { width: 102 },
  logo: { flexShrink: 1, height: 64, maxWidth: 180, width: 180 },
  body: { paddingBottom: 32, paddingHorizontal: 18, paddingTop: 18 },
  title: { color: colors.primary, fontFamily: 'Georgia', fontSize: 22, fontWeight: '700', textAlign: 'center' },
  updated: {
    color: '#5C675F',
    fontFamily: fonts.number,
    fontSize: 13,
    marginTop: 8,
    textAlign: 'center',
  },
  section: { color: colors.primary, fontFamily: 'Georgia', fontSize: 16, fontWeight: '700', marginTop: 18 },
  paragraph: { color: colors.text, fontSize: 14, lineHeight: 22, marginTop: 8 },
  link: { color: colors.primary, textDecorationLine: 'underline' },
  bullet: { color: colors.text, fontSize: 14, lineHeight: 22, marginTop: 6, paddingLeft: 8 },
});
