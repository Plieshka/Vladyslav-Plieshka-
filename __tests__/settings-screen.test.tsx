import { act, fireEvent, render, screen } from '@testing-library/react-native';

import SettingsScreen from '@/app/settings';
import i18n from '@/i18n';
import { useSettings } from '@/store/settings';

jest.mock('react-native-safe-area-context', () => {
  const { View } = require('react-native');
  return { SafeAreaView: View };
});

describe('Settings screen', () => {
  afterEach(async () => {
    await act(async () => useSettings.getState().setLanguage('uk'));
  });

  it('switches language and re-renders translated text', async () => {
    await render(<SettingsScreen />);
    expect(screen.getByText('Мова')).toBeTruthy();

    await fireEvent.press(screen.getByText('English'));

    expect(useSettings.getState().language).toBe('en');
    expect(i18n.language).toBe('en');
    expect(await screen.findByText('Language')).toBeTruthy();
    expect(screen.getByText(/Mitchell, Audatex, CCC ONE/)).toBeTruthy();
  });
});
