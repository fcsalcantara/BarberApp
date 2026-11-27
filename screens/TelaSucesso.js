import React, { useEffect } from 'react';

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';

import * as Haptics from 'expo-haptics';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { converterDataHoraAgendamento } from '../utils/agendamentos';

// Configuração das notificações
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function TelaSucesso({ navigation, route }) {
  const agendamento = route?.params?.agendamento;

  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    enviarNotificacoes();
  }, []);

  async function enviarNotificacoes() {
    try {
      const permissao = await Notifications.requestPermissionsAsync();
      if (permissao.status !== 'granted') return;

      await Notifications.setNotificationChannelAsync('agendamentos', {
        name: 'Agendamentos',
        importance: Notifications.AndroidImportance.HIGH,
      });

      const resumo = agendamento
        ? ` Serviço: ${agendamento.servico}. Data: ${agendamento.data}, às ${agendamento.hora}.`
        : '';
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Agendamento confirmado',
          body: `Seu horário foi reservado com sucesso.${resumo}`,
          data: { agendamentoId: agendamento?.id || null },
        },
        trigger: null,
      });

      if (!agendamento?.id) return;
      const dataHora = converterDataHoraAgendamento(agendamento.data, agendamento.hora);
      if (!dataHora) return;
      const agora = Date.now();
      const umaHoraAntes = dataHora.getTime() - 60 * 60 * 1000;
      const dezMinutosAntes = dataHora.getTime() - 10 * 60 * 1000;
      const horarioLembrete = umaHoraAntes > agora ? umaHoraAntes : dezMinutosAntes;
      if (horarioLembrete <= agora) return;

      const identificador = await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Lembrete de agendamento',
          body: `Seu atendimento de ${agendamento.servico} está marcado para ${agendamento.data} às ${agendamento.hora}.`,
          data: { agendamentoId: agendamento.id },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: Math.ceil((horarioLembrete - Date.now()) / 1000),
        },
      });
      await AsyncStorage.setItem(`lembreteAgendamento:${agendamento.id}`, identificador);
    } catch (erro) {
      console.log('Erro ao programar notificações:', erro);
    }
  }

  // Volta diretamente para a Área do Cliente
  function voltarParaTelaInicial() {
    navigation.reset({
      index: 0,
      routes: [
        {
          name: 'ClientHome',
        },
      ],
    });
  }

  return (
    <View style={estilos.container}>

      {/* Ícone de sucesso */}
      <Text style={estilos.icone}>
        ✓
      </Text>

      {/* Mensagem principal */}
      <Text style={estilos.titulo}>
        Agendamento realizado!
      </Text>

      <Text style={estilos.subtitulo}>
        Seu horário foi reservado com sucesso.
      </Text>

      {/* Botão para voltar à tela inicial */}
      <TouchableOpacity
        style={estilos.botao}
        onPress={voltarParaTelaInicial}
      >
        <Text style={estilos.textoBotao}>
          🏠 Voltar para tela inicial
        </Text>
      </TouchableOpacity>

    </View>
  );
}

// Estilos da tela
const estilos = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111111',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },

  icone: {
    color: '#D4AF37',
    fontSize: 60,
    fontWeight: 'bold',
  },

  titulo: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 20,
  },

  subtitulo: {
    color: '#999999',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 30,
  },

  botao: {
    backgroundColor: '#D4AF37',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 30,
    marginTop: 10,
  },

  textoBotao: {
    color: '#111111',
    fontSize: 16,
    fontWeight: 'bold',
  },
});