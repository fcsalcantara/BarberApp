import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { autenticacao } from '../firebase';

export default function TelaCadastro({ navigation }) {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmacaoSenha, setConfirmacaoSenha] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function cadastrar() {
    const nomeInformado = nome.trim();
    const emailInformado = email.trim();

    if (!nomeInformado || !emailInformado || !senha || !confirmacaoSenha) {
      Alert.alert('Atenção', 'Preencha todos os campos.');
      return;
    }
    if (senha.length < 6) {
      Alert.alert('Atenção', 'A senha deve ter pelo menos 6 caracteres.');
      return;
    }
    if (senha !== confirmacaoSenha) {
      Alert.alert('Atenção', 'As senhas não são iguais.');
      return;
    }

    try {
      setCarregando(true);
      const credencial = await createUserWithEmailAndPassword(
        autenticacao,
        emailInformado,
        senha
      );
      await updateProfile(credencial.user, { displayName: nomeInformado });
      navigation.navigate('ClientHome');
    } catch (erro) {
      let mensagem = 'Não foi possível criar a conta. Tente novamente.';
      if (erro.code === 'auth/email-already-in-use') {
        mensagem = 'Este e-mail já está cadastrado.';
      } else if (erro.code === 'auth/invalid-email') {
        mensagem = 'Digite um e-mail válido.';
      } else if (erro.code === 'auth/weak-password') {
        mensagem = 'Escolha uma senha mais segura.';
      } else if (erro.code === 'auth/network-request-failed') {
        mensagem = 'Verifique sua conexão com a internet.';
      }
      Alert.alert('Erro no cadastro', mensagem);
    } finally {
      setCarregando(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={estilos.container} keyboardShouldPersistTaps="handled">
      <Text style={estilos.logo}>BARBERAPP</Text>
      <Text style={estilos.titulo}>Criar conta</Text>
      <Text style={estilos.subtitulo}>Cadastre-se para agendar seu corte</Text>
      <View style={estilos.card}>
        <Text style={estilos.label}>Nome</Text>
        <TextInput
          style={estilos.input}
          placeholder="Digite seu nome"
          placeholderTextColor="#888"
          value={nome}
          onChangeText={setNome}
          autoCapitalize="words"
          autoCorrect={false}
        />
        <Text style={estilos.label}>E-mail</Text>
        <TextInput
          style={estilos.input}
          placeholder="Digite seu e-mail"
          placeholderTextColor="#888"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />
        <Text style={estilos.label}>Senha</Text>
        <TextInput
          style={estilos.input}
          placeholder="Crie uma senha (mínimo 6 caracteres)"
          placeholderTextColor="#888"
          value={senha}
          onChangeText={setSenha}
          secureTextEntry
        />
        <Text style={estilos.label}>Confirmar senha</Text>
        <TextInput
          style={estilos.input}
          placeholder="Digite a senha novamente"
          placeholderTextColor="#888"
          value={confirmacaoSenha}
          onChangeText={setConfirmacaoSenha}
          secureTextEntry
        />
        <TouchableOpacity
          style={[estilos.botao, carregando && estilos.botaoDesabilitado]}
          onPress={cadastrar}
          disabled={carregando}
        >
          <Text style={estilos.textoBotao}>
            {carregando ? 'CRIANDO CONTA...' : 'CADASTRAR'}
          </Text>
        </TouchableOpacity>
      </View>
      <TouchableOpacity
        style={estilos.voltar}
        onPress={() => navigation.navigate('Login')}
      >
        <Text style={estilos.textoVoltar}>Já tem uma conta? Entrar</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    backgroundColor: '#111111',
    padding: 24,
  },
  logo: {
    color: '#D4AF37',
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
  },
  titulo: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  subtitulo: {
    color: '#999999',
    fontSize: 15,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 24,
  },
  card: {
    backgroundColor: '#1C1C1C',
    borderRadius: 16,
    padding: 20,
  },
  label: {
    color: '#FFFFFF',
    fontSize: 14,
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#292929',
    color: '#FFFFFF',
    borderRadius: 10,
    padding: 14,
    marginBottom: 16,
  },
  botao: {
    backgroundColor: '#D4AF37',
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
    marginTop: 4,
  },
  botaoDesabilitado: { opacity: 0.6 },
  textoBotao: {
    color: '#111111',
    fontWeight: 'bold',
  },
  voltar: {
    alignItems: 'center',
    paddingVertical: 18,
  },
  textoVoltar: {
    color: '#D4AF37',
    fontWeight: 'bold',
  },
});
