
import React from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

export default function TelaGestaoBarbeiro({ navigation }) {

  return (
    <View style={estilos.container}>

      <Text style={estilos.titulo}>
        Área da Barbearia
      </Text>

      <Text style={estilos.subtitulo}>
        Gestão dos barbeiros
      </Text>

      <TouchableOpacity
        style={estilos.botao}
        onPress={() => navigation.navigate('CadastroBarbeiro')}
      >
        <Text style={estilos.icone}>➕</Text>
        <View>
          <Text style={estilos.tituloBotao}>
            Cadastrar Novo Barbeiro
          </Text>
          <Text style={estilos.textoBotao}>
            Adicione profissionais à equipe
          </Text>
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        style={estilos.botao}
        onPress={() => navigation.navigate('HorariosBarbeiro')}
      >
        <Text style={estilos.icone}>🕐</Text>
        <View>
          <Text style={estilos.tituloBotao}>
            Horários Disponíveis
          </Text>
          <Text style={estilos.textoBotao}>
            Cadastre os horários de atendimento
          </Text>
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        style={estilos.botao}
        onPress={() => navigation.navigate('AgendaBarbeiro')}
      >
        <Text style={estilos.icone}>📅</Text>
        <View>
          <Text style={estilos.tituloBotao}>
            Minha Agenda
          </Text>
          <Text style={estilos.textoBotao}>
            Veja os agendamentos dos clientes
          </Text>
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        style={estilos.botao}
        onPress={() => navigation.navigate('Perfil')}
      >
        <Text style={estilos.icone}>👤</Text>
        <View>
          <Text style={estilos.tituloBotao}>
            Meu Perfil
          </Text>
          <Text style={estilos.textoBotao}>
            Consulte seus dados
          </Text>
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        style={estilos.botaoSair}
        onPress={() =>
          navigation.reset({
            index: 0,
            routes: [{ name: 'Login' }],
          })
        }
      >
        <Text style={estilos.textoSair}>
          🚪 Encerrar sessão
        </Text>
      </TouchableOpacity>

    </View>
  );
}

const estilos = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#111111',
    padding: 24,
    justifyContent: 'center',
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
    marginBottom: 20,
  },

  botao: {
    backgroundColor: '#1C1C1C',
    borderRadius: 12,
    padding: 16,
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#333333',
  },

  icone: {
    fontSize: 28,
    marginRight: 15,
  },

  tituloBotao: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
  },

  textoBotao: {
    color: '#777777',
    fontSize: 12,
    marginTop: 5,
  },

  botaoSair: {
    marginTop: 20,
    padding: 15,
    alignItems: 'center',
  },

  textoSair: {
    color: '#D4AF37',
    fontSize: 16,
    fontWeight: 'bold',
  },

});
