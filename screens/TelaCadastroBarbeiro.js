
import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  initializeApp,
  getApps,
} from 'firebase/app';

import {
  initializeAuth,
  getAuth,
  getReactNativePersistence,
  createUserWithEmailAndPassword,
  deleteUser,
  signOut,
} from 'firebase/auth';

import {
  collection,
  query,
  where,
  getDocs,
  doc,
  writeBatch,
  serverTimestamp,
} from 'firebase/firestore';

import {
  aplicativoFirebase,
  autenticacao,
  bancoDeDados,
} from '../firebase';

// AUTENTICAÇÃO SECUNDÁRIA PARA NÃO DESCONECTAR O BARBEIRO ATUAL

const appSecundario =
  getApps().find(app => app.name === 'cadastroBarbeiro') ||
  initializeApp(aplicativoFirebase.options, 'cadastroBarbeiro');

let autenticacaoCadastro;

try {
  autenticacaoCadastro = initializeAuth(appSecundario, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
} catch (erro) {
  autenticacaoCadastro = getAuth(appSecundario);
}

// TELA DE CADASTRO

export default function TelaCadastroBarbeiro({ navigation }) {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [celular, setCelular] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function cadastrarBarbeiro() {
    const nomeLimpo = nome.trim();
    const emailLimpo = email.trim().toLowerCase();
    const celularLimpo = celular.trim();

    if (!nomeLimpo || !emailLimpo || !celularLimpo || !senha || !confirmarSenha) {
      Alert.alert('Atenção', 'Preencha todos os campos.');
      return;
    }

    const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formatoEmail.test(emailLimpo)) {
      Alert.alert('Atenção', 'Informe um e-mail válido.');
      return;
    }

    if (senha.length < 6) {
      Alert.alert('Atenção', 'A senha deve ter pelo menos 6 caracteres.');
      return;
    }

    if (senha !== confirmarSenha) {
      Alert.alert('Atenção', 'As senhas não são iguais.');
      return;
    }

    const usuarioAtual = autenticacao.currentUser;

    if (!usuarioAtual || !usuarioAtual.email) {
      Alert.alert('Acesso negado', 'Faça login como barbeiro.');
      return;
    }

    setCarregando(true);

    let novoUsuario = null;

    try {
      // VERIFICA SE O BARBEIRO ATUAL ESTÁ ATIVO

      const consultaBarbeiro = query(
        collection(bancoDeDados, 'barbeiros'),
        where('email', '==', usuarioAtual.email.toLowerCase())
      );

      const resultadoBarbeiro = await getDocs(consultaBarbeiro);

      const barbeiroAtivo = resultadoBarbeiro.docs.some(
        item => item.data().ativo === true
      );

      if (!barbeiroAtivo) {
        Alert.alert('Acesso negado', 'Somente barbeiros ativos podem cadastrar outros profissionais.');
        return;
      }

      // VERIFICA SE O E-MAIL JÁ ESTÁ CADASTRADO

      const consultaEmail = query(
        collection(bancoDeDados, 'barbeiros'),
        where('email', '==', emailLimpo)
      );

      const resultadoEmail = await getDocs(consultaEmail);

      if (!resultadoEmail.empty) {
        Alert.alert('Atenção', 'Já existe um barbeiro cadastrado com esse e-mail.');
        return;
      }

      // CRIA A CONTA SEM DESCONECTAR O BARBEIRO ATUAL

      const resultadoCadastro = await createUserWithEmailAndPassword(
        autenticacaoCadastro,
        emailLimpo,
        senha
      );

      novoUsuario = resultadoCadastro.user;

      // SALVA OS DADOS NO FIRESTORE

      const lote = writeBatch(bancoDeDados);

      const barbeiroRef = doc(
        bancoDeDados,
        'barbeiros',
        novoUsuario.uid
      );

      const usuarioRef = doc(
        bancoDeDados,
        'usuarios',
        novoUsuario.uid
      );

      lote.set(barbeiroRef, {
        nome: nomeLimpo,
        email: emailLimpo,
        celular: celularLimpo,
        ativo: true,
        dataCadastro: serverTimestamp(),
      });

      lote.set(usuarioRef, {
        nome: nomeLimpo,
        email: emailLimpo,
        celular: celularLimpo,
        tipo: 'barbeiro',
        dataNascimento: null,
        foto: null,
      });

      await lote.commit();

      await signOut(autenticacaoCadastro);

      Alert.alert(
        'Cadastro realizado!',
        'O novo barbeiro foi cadastrado com sucesso.',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );

      setNome('');
      setEmail('');
      setCelular('');
      setSenha('');
      setConfirmarSenha('');

    } catch (erro) {
      console.log('Erro ao cadastrar barbeiro:', erro);

      // REMOVE A CONTA SE HOUVER FALHA AO SALVAR OS DADOS

      if (novoUsuario) {
        try {
          await deleteUser(novoUsuario);
        } catch (erroExclusao) {
          console.log('Erro ao remover conta:', erroExclusao);
        }
      }

      let mensagem = 'Não foi possível cadastrar o barbeiro.';

      if (erro.code === 'auth/email-already-in-use') {
        mensagem = 'Esse e-mail já possui uma conta cadastrada.';
      } else if (erro.code === 'auth/invalid-email') {
        mensagem = 'O e-mail informado é inválido.';
      } else if (erro.code === 'auth/weak-password') {
        mensagem = 'A senha é muito fraca.';
      }

      Alert.alert('Erro', mensagem);

    } finally {
      setCarregando(false);
    }
  }

  return (
    <ScrollView
      style={estilos.container}
      contentContainerStyle={estilos.conteudo}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={estilos.titulo}>Novo Barbeiro</Text>

      <Text style={estilos.subtitulo}>
        Cadastro de profissional
      </Text>

      <Text style={estilos.label}>Nome completo</Text>

      <TextInput
        style={estilos.input}
        placeholder="Nome do profissional"
        placeholderTextColor="#777777"
        value={nome}
        onChangeText={setNome}
      />

      <Text style={estilos.label}>E-mail</Text>

      <TextInput
        style={estilos.input}
        placeholder="E-mail do profissional"
        placeholderTextColor="#777777"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />

      <Text style={estilos.label}>Celular</Text>

      <TextInput
        style={estilos.input}
        placeholder="(21) 99999-9999"
        placeholderTextColor="#777777"
        keyboardType="phone-pad"
        value={celular}
        onChangeText={setCelular}
      />

      <Text style={estilos.label}>Senha</Text>

      <TextInput
        style={estilos.input}
        placeholder="Mínimo de 6 caracteres"
        placeholderTextColor="#777777"
        secureTextEntry
        value={senha}
        onChangeText={setSenha}
      />

      <Text style={estilos.label}>Confirmar senha</Text>

      <TextInput
        style={estilos.input}
        placeholder="Digite a senha novamente"
        placeholderTextColor="#777777"
        secureTextEntry
        value={confirmarSenha}
        onChangeText={setConfirmarSenha}
      />

      <TouchableOpacity
        style={estilos.botao}
        onPress={cadastrarBarbeiro}
        disabled={carregando}
      >
        {carregando ? (
          <ActivityIndicator color="#111111" />
        ) : (
          <Text style={estilos.textoBotao}>
            Cadastrar barbeiro
          </Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={estilos.botaoVoltar}
        onPress={() => navigation.goBack()}
        disabled={carregando}
      >
        <Text style={estilos.textoVoltar}>
          ← Voltar
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

// ESTILOS

const estilos = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111111',
  },

  conteudo: {
    padding: 24,
    paddingTop: 45,
    paddingBottom: 40,
  },

  titulo: {
    color: '#D4AF37',
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  subtitulo: {
    color: '#999999',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 25,
  },

  label: {
    color: '#FFFFFF',
    fontSize: 14,
    marginBottom: 8,
  },

  input: {
    backgroundColor: '#1C1C1C',
    color: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#333333',
    borderRadius: 10,
    padding: 14,
    marginBottom: 18,
    fontSize: 15,
  },

  botao: {
    backgroundColor: '#D4AF37',
    padding: 17,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 12,
  },

  textoBotao: {
    color: '#111111',
    fontSize: 16,
    fontWeight: 'bold',
  },

  botaoVoltar: {
    padding: 18,
    alignItems: 'center',
    marginTop: 10,
  },

  textoVoltar: {
    color: '#D4AF37',
    fontSize: 16,
  },
});
