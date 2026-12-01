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
    title: '1. Information We Collect',
    paragraphs: [
      'SwarnaSetu does not require users to create an account or provide personal information to use its main features.',
      'Depending on your use of the app, we or our service providers may collect:',
    ],
    bullets: [
      'Device information and app usage data',
      'Advertising identifiers',
      'Basic diagnostic and crash information',
      'Information required to display market rates',
    ],
  },
  {
    title: '2. How We Use Information',
    paragraphs: ['Information may be used to:'],
    bullets: [
      'Provide gold and silver rate updates',
      'Operate the Girvi and Interest calculators',
      'Improve app performance and user experience',
      'Identify errors and technical issues',
      'Display and measure advertisements',
    ],
  },
  {
    title: '3. Third-Party Services',
    paragraphs: [
      'SwarnaSetu may use third-party services, such as market rate providers and advertising services including Google AdMob.',
      'These services may collect certain information according to their own privacy policies.',
      'We do not control how third-party services collect or process information.',
    ],
  },
  {
    title: '4. Advertisements',
    paragraphs: [
      'The app may display advertisements to support its operation.',
      'Advertising providers may use device identifiers or similar technologies to deliver, measure or personalize advertisements, subject to applicable consent requirements and their privacy policies.',
    ],
  },
  {
    title: '5. Data Sharing',
    paragraphs: [
      "We do not sell users' personal information.",
      'Information may be shared with service providers when necessary to operate the app, provide market data, display advertisements or comply with applicable laws.',
    ],
  },
  {
    title: '6. Data Security and Retention',
    paragraphs: [
      'We take reasonable measures to protect information.',
      'Data is retained only for as long as necessary for the purposes described in this policy or as required by law.',
    ],
  },
  {
    title: '7. Children\'s Privacy',
    paragraphs: [
      'SwarnaSetu is not specifically designed for children under the age of 13.',
      'We do not knowingly collect personal information from children.',
    ],
  },
  {
    title: '8. Your Privacy Choices',
    paragraphs: [
      'You may manage advertising preferences through your device or available consent settings.',
      'You may stop using the app at any time. You can also contact us regarding privacy-related questions or requests.',
    ],
  },
  {
    title: '9. Changes to This Policy',
    paragraphs: [
      'We may update this Privacy Policy from time to time. Any changes will be published on this page or within the app.',
    ],
  },
  {
    title: '10. Contact Us',
    paragraphs: [
      'If you have questions about this Privacy Policy, please contact:',
      'App Name: SwarnaSetu',
      `Email: ${EMAIL}`,
    ],
  },
];

const AFTER_BULLETS: Record<string, string> = {
  '1. Information We Collect':
    'Calculator values entered by users may be processed within the app to provide calculation results.',
};

export function PrivacyScreen({ topInset, onBack }: { topInset: number; onBack: () => void }) {
  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: topInset + 16 }]}>
        <BackButton onPress={onBack} />
        <Image accessibilityLabel="SwarnaSetu" resizeMode="contain" source={imageSource(emblem)} style={styles.logo} />
        <View style={styles.headerSpacer} />
      </View>
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={styles.title}>Privacy Policy</Text>
        <Text style={styles.updated}>Last Updated: {UPDATED}</Text>
        <Text style={styles.paragraph}>
          SwarnaSetu respects your privacy. This Privacy Policy explains how we collect, use and protect information
          when you use our application.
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
            {AFTER_BULLETS[section.title] ? (
              <Text style={styles.paragraph}>{AFTER_BULLETS[section.title]}</Text>
            ) : null}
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
