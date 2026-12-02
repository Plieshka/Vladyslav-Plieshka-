import { useTranslation } from 'react-i18next';

import { SUPPORTED_LANGUAGES } from '@/i18n';
import { useSettings } from '@/store/settings';
import { AppText, Button, Screen } from '@/ui';

export default function SettingsScreen() {
  const { t } = useTranslation();
  const language = useSettings((s) => s.language);
  const setLanguage = useSettings((s) => s.setLanguage);

  return (
    <Screen>
      <AppText variant="title">{t('settings.language')}</AppText>
      {SUPPORTED_LANGUAGES.map((lng) => (
        <Button
          key={lng}
          label={t(`languages.${lng}`)}
          variant={lng === language ? 'primary' : 'secondary'}
          accessibilityState={{ selected: lng === language }}
          onPress={() => setLanguage(lng)}
        />
      ))}
      <AppText variant="title">{t('settings.about')}</AppText>
      <AppText muted>{t('disclaimer.text')}</AppText>
    </Screen>
  );
}
