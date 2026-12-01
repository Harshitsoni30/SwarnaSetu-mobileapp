import { Linking } from 'react-native';

export function openContact(url: string): void {
  Linking.canOpenURL(url)
    .then(supported => {
      if (!supported) {
        return undefined;
      }
      return Linking.openURL(url);
    })
    .catch((error: unknown) => {
      if (error instanceof Error) {
        return;
      }
      throw new Error('The link could not be opened.');
    });
}
