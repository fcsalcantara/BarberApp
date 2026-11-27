import React from 'react';
import { Alert } from 'react-native';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import TelaCadastro from '../screens/TelaCadastro';

jest.mock('firebase/auth', () => ({
  createUserWithEmailAndPassword: jest.fn(),
  updateProfile: jest.fn(),
}));
jest.mock('../firebase', () => ({ autenticacao: {} }));

describe('TelaCadastro', () => {
  const navigation = { navigate: jest.fn() };

  beforeEach(() => {
    jest.clearAllMocks();
    createUserWithEmailAndPassword.mockResolvedValue({ user: { uid: 'cliente-1' } });
    updateProfile.mockResolvedValue(undefined);
    jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  });

  afterEach(() => jest.restoreAllMocks());

  it('renderiza os campos de cadastro', () => {
    render(<TelaCadastro navigation={navigation} />);
    expect(screen.getByText('Criar conta')).toBeTruthy();
    expect(screen.getByPlaceholderText('Digite seu nome')).toBeTruthy();
    expect(screen.getByPlaceholderText('Digite seu e-mail')).toBeTruthy();
    expect(screen.getByText('CADASTRAR')).toBeTruthy();
  });

  it('valida campos obrigatórios antes de chamar o Firebase', () => {
    render(<TelaCadastro navigation={navigation} />);
    fireEvent.press(screen.getByText('CADASTRAR'));
    expect(Alert.alert).toHaveBeenCalledWith('Atenção', 'Preencha todos os campos.');
    expect(createUserWithEmailAndPassword).not.toHaveBeenCalled();
  });

  it('cria conta, salva o nome e abre a área do cliente', async () => {
    render(<TelaCadastro navigation={navigation} />);
    fireEvent.changeText(screen.getByPlaceholderText('Digite seu nome'), ' Ana Silva ');
    fireEvent.changeText(screen.getByPlaceholderText('Digite seu e-mail'), 'ana@example.com');
    fireEvent.changeText(screen.getByPlaceholderText('Crie uma senha (mínimo 6 caracteres)'), 'senha123');
    fireEvent.changeText(screen.getByPlaceholderText('Digite a senha novamente'), 'senha123');

    fireEvent.press(screen.getByText('CADASTRAR'));

    await waitFor(() => {
      expect(createUserWithEmailAndPassword).toHaveBeenCalledWith({}, 'ana@example.com', 'senha123');
      expect(updateProfile).toHaveBeenCalledWith({ uid: 'cliente-1' }, { displayName: 'Ana Silva' });
      expect(navigation.navigate).toHaveBeenCalledWith('ClientHome');
    });
  });
});
