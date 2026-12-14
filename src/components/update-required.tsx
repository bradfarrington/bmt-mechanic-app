import * as Linking from 'expo-linking';
import { Download } from 'lucide-react-native';
import { Platform, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, IconTile, Text } from '@/components/ui';
import { Palette, Spacing } from '@/constants/theme';

/**
 * Shown in place of the whole app when the CRM says this build is too old
 * (`lib/app-version.ts`). Nothing behind it is reachable until the update.
 */
export function UpdateRequiredScreen({ storeUrl }: { storeUrl: string | null }) {
  const store = Platform.OS === 'ios' ? 'the App Store' : 'Google Play';

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.body}>
        <IconTile icon={Download} size="xl" />
        <Text variant="h2" style={styles.centre}>
          Time to update
        </Text>
        <Text variant="body" color="textSecondary" style={styles.centre}>
          This version of Book My Tech is no longer supported. Update to the
          latest version to keep receiving and working jobs.
        </Text>
        {storeUrl ? (
          <Button size="lg" fullWidth onPress={() => Linking.openURL(storeUrl)}>
            Update now
          </Button>
        ) : (
          <Text variant="bodySm" color="textMuted" style={styles.centre}>
            Open {store} and update Book My Tech.
          </Text>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Palette.surface },
  body: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing[4],
    paddingHorizontal: Spacing[5],
  },
  centre: { textAlign: 'center' },
});
