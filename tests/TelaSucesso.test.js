import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import TelaSucesso from '../screens/TelaSucesso';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

jest.mock('expo-haptics', () => ({
  notificationAsync: jest.fn().mockResolvedValue(undefined),
  NotificationFeedbackType: { Success: 'success' },
}));

jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
  requestPermissionsAsync: jest.fn().mockResolvedValue({ status: 'denied' }),
  setNotificationChannelAsync: jest.fn().mockResolvedValue(undefined),
  scheduleNotificationAsync: jest.fn().mockResolvedValue(undefined),
  AndroidImportance: { HIGH: 4 },
}));

describe('TelaSucesso', () => {
  it('mostra a confirmação e volta para a tela inicial ao tocar no botão', () => {
    const navigation = { reset: jest.fn() };

    render(<TelaSucesso navigation={navigation} />);

    expect(screen.getByText('Agendamento realizado!')).toBeTruthy();
    expect(screen.getByText('Seu horário foi reservado com sucesso.')).toBeTruthy();

    fireEvent.press(screen.getByText('🏠 Voltar para tela inicial'));

    expect(navigation.reset).toHaveBeenCalledWith({
      index: 0,
      routes: [{ name: 'ClientHome' }],
    });
  });
});
