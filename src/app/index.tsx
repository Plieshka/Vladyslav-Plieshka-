import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { AppText, Button, Screen } from '@/ui';

export default function HomeScreen() {
  const { t } = useTranslation();
  return (
    <Screen
      footer={
        <>
          <Button label={t('home.newEstimate')} onPress={() => {}} disabled />
          <Button
            label={t('home.settings')}
            variant="secondary"
            onPress={() => router.push('/settings')}
          />
        </>
      }
    >
      <AppText muted>{t('home.empty')}</AppText>
    </Screen>
  );
}
