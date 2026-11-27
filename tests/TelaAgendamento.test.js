import React from 'react';
import { Alert } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { onSnapshot, writeBatch } from 'firebase/firestore';
import TelaAgendamento from '../screens/TelaAgendamento';

jest.mock('firebase/firestore', () => ({
  collection: jest.fn(() => ({})),
  doc: jest.fn(() => ({})),
  getDoc: jest.fn().mockResolvedValue({ exists: () => false }),
  onSnapshot: jest.fn(() => jest.fn()),
  query: jest.fn(() => ({})),
  where: jest.fn(() => ({})),
  writeBatch: jest.fn(() => ({ set: jest.fn(), update: jest.fn(), commit: jest.fn() })),
}));
jest.mock('../firebase', () => ({
  bancoDeDados: {},
  autenticacao: { currentUser: { uid: 'cliente-1', email: 'ana@example.com' } },
}));

describe('TelaAgendamento', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  });
  afterEach(() => jest.restoreAllMocks());

  it('renderiza a ação para confirmar o agendamento', () => {
    render(<TelaAgendamento navigation={{ navigate: jest.fn() }} />);
    expect(screen.getByText('CONFIRMAR AGENDAMENTO')).toBeTruthy();
  });

  it('exige serviço, barbeiro, data e horário antes de gravar', () => {
    render(<TelaAgendamento navigation={{ navigate: jest.fn() }} />);
    fireEvent.press(screen.getByText('CONFIRMAR AGENDAMENTO'));

    expect(Alert.alert).toHaveBeenCalledWith(
      'Atenção',
      'Selecione o serviço, barbeiro, data e horário.'
    );
    expect(writeBatch).not.toHaveBeenCalled();
    expect(onSnapshot).toHaveBeenCalled();
  });
});
