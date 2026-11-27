import React from 'react';
import { Alert } from 'react-native';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { sendPasswordResetEmail, signInWithEmailAndPassword } from 'firebase/auth';
import TelaLogin from '../screens/TelaLogin';

jest.mock('firebase/auth', () => ({
  signInWithEmailAndPassword: jest.fn(),
  sendPasswordResetEmail: jest.fn(),
}));
jest.mock('../firebase', () => ({ autenticacao: {} }));

describe('TelaLogin', () => {
  const navigation = { navigate: jest.fn() };

  beforeEach(() => {
    jest.clearAllMocks();
    signInWithEmailAndPassword.mockResolvedValue({});
    sendPasswordResetEmail.mockResolvedValue(undefined);
    jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  });
  afterEach(() => jest.restoreAllMocks());

  it('renderiza os campos e as opções de acesso', () => {
    render(<TelaLogin navigation={navigation} />);
    expect(screen.getByText('BARBERAPP')).toBeTruthy();
    expect(screen.getByPlaceholderText('Digite seu e-mail')).toBeTruthy();
    expect(screen.getByPlaceholderText('Digite sua senha')).toBeTruthy();
    expect(screen.getByText('ENTRAR COM SEGURANÇA')).toBeTruthy();
    expect(screen.getByText('Acesso da barbearia')).toBeTruthy();
  });

  it('avisa quando tenta entrar sem preencher os campos', () => {
    render(<TelaLogin navigation={navigation} />);
    fireEvent.press(screen.getByText('ENTRAR COM SEGURANÇA'));
    expect(Alert.alert).toHaveBeenCalledWith('Atenção', 'Digite seu e-mail e sua senha.');
    expect(signInWithEmailAndPassword).not.toHaveBeenCalled();
    expect(navigation.navigate).not.toHaveBeenCalled();
  });

  it('autentica com e-mail e senha e abre a área do cliente', async () => {
    render(<TelaLogin navigation={navigation} />);
    fireEvent.changeText(screen.getByPlaceholderText('Digite seu e-mail'), ' ana@example.com ');
    fireEvent.changeText(screen.getByPlaceholderText('Digite sua senha'), 'senha123');
    fireEvent.press(screen.getByText('ENTRAR COM SEGURANÇA'));

    await waitFor(() => {
      expect(signInWithEmailAndPassword).toHaveBeenCalledWith({}, 'ana@example.com', 'senha123');
      expect(navigation.navigate).toHaveBeenCalledWith('ClientHome');
    });
  });

  it('envia o link de recuperação para o e-mail informado', async () => {
    render(<TelaLogin navigation={navigation} />);
    fireEvent.changeText(screen.getByPlaceholderText('Digite seu e-mail'), 'ana@example.com');
    fireEvent.press(screen.getByText('Esqueceu sua senha?'));

    await waitFor(() => {
      expect(sendPasswordResetEmail).toHaveBeenCalledWith({}, 'ana@example.com');
      expect(Alert.alert).toHaveBeenCalledWith('E-mail enviado', expect.any(String));
    });
  });
});
