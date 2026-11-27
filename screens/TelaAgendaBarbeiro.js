import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
} from 'react-native';

import {
  collection,
  query,
  where,
  onSnapshot,
  doc,
  getDocs,
  writeBatch,
} from 'firebase/firestore';

import {
  bancoDeDados,
  autenticacao,
} from '../firebase';
import { agendamentoAindaVaiAcontecer, converterDataHoraAgendamento } from '../utils/agendamentos';

export default function TelaAgendaBarbeiro() {
  const [agendamentos, setAgendamentos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [mostrarHistorico, setMostrarHistorico] = useState(false);

  useEffect(() => {
    const barbeiroLogado = autenticacao.currentUser;

    if (!barbeiroLogado || !barbeiroLogado.email) {
      setCarregando(false);
      return;
    }

    const consulta = query(
      collection(bancoDeDados, 'agendamentos'),
      where('barbeiroEmail', '==', barbeiroLogado.email)
    );

    const cancelar = onSnapshot(
      consulta,
      (snapshot) => {
        const lista = snapshot.docs.map((documento) => ({
          id: documento.id,
          ...documento.data(),
        }));

        lista.sort((a, b) => {
          const dataA = converterDataHoraAgendamento(a.data, a.hora)?.getTime() || 0;
          const dataB = converterDataHoraAgendamento(b.data, b.hora)?.getTime() || 0;
          return dataA - dataB;
        });

        setAgendamentos(lista);
        setCarregando(false);
      },
      (erro) => {
        console.log('Erro ao buscar agenda:', erro);
        setCarregando(false);
      }
    );

    return cancelar;
  }, []);

  function cancelarMarcacao(item) {
    if (item.status !== 'confirmado' || !agendamentoAindaVaiAcontecer(item)) {
      Alert.alert('Cancelamento indisponível', 'Só é possível cancelar agendamentos futuros.');
      return;
    }

    Alert.alert(
      'Cancelar marcação',
      `Deseja cancelar o horário de ${item.data} às ${item.hora} para ${item.clienteEmail}?`,
      [
        {
          text: 'Não',
          style: 'cancel',
        },
        {
          text: 'Sim, cancelar',
          style: 'destructive',
          onPress: () => realizarCancelamento(item),
        },
      ]
    );
  }

  async function realizarCancelamento(item) {
    try {
      if (item.status !== 'confirmado' || !agendamentoAindaVaiAcontecer(item)) {
        Alert.alert('Cancelamento indisponível', 'Só é possível cancelar agendamentos futuros.');
        return;
      }

      const consultaHorarios = query(
        collection(bancoDeDados, 'horarios'),
        where('barbeiroId', '==', item.barbeiroId),
        where('data', '==', item.data),
        where('hora', '==', item.hora)
      );
      const resultadoHorarios = await getDocs(consultaHorarios);

      if (resultadoHorarios.empty) {
        Alert.alert('Erro', 'O horário original não foi encontrado.');
        return;
      }

      const lote = writeBatch(bancoDeDados);
      lote.update(doc(bancoDeDados, 'agendamentos', item.id), {
        status: 'cancelado',
      });
      lote.update(doc(bancoDeDados, 'horarios', resultadoHorarios.docs[0].id), {
        status: 'disponivel',
      });
      await lote.commit();

      Alert.alert(
        'Marcação cancelada',
        'O agendamento foi cancelado e o horário voltou a ficar disponível.'
      );
    } catch (erro) {
      console.log('Erro ao cancelar marcação:', erro);
      Alert.alert('Erro', 'Não foi possível cancelar a marcação.');
    }
  }

  function renderizarAgendamento({ item }) {
    const cancelado = item.status === 'cancelado';
    const encerrado = item.status === 'confirmado' && !agendamentoAindaVaiAcontecer(item);

    return (
      <View style={styles.card}>

        <Text style={styles.data}>
          📅 {item.data}
        </Text>

        <Text style={styles.hora}>
          🕐 {item.hora}
        </Text>

        <Text style={styles.texto}>
          👤 Cliente: {item.clienteEmail}
        </Text>

        <Text style={styles.texto}>
          ✂️ Serviço: {item.servico}
        </Text>

        <Text style={styles.texto}>
          💰 Valor: {item.preco}
        </Text>

        <Text
          style={[
            styles.status,
            cancelado && styles.statusCancelado,
          ]}
        >
          {cancelado
            ? '❌ Cancelado'
            : encerrado
              ? '⏱ Encerrado'
              : '✅ Confirmado'}
        </Text>

        {encerrado && (
          <Text style={styles.textoExpirado}>
            O horário já passou; o cancelamento não está disponível.
          </Text>
        )}

        {!cancelado && !encerrado && (
          <TouchableOpacity
            style={styles.botaoCancelar}
            onPress={() => cancelarMarcacao(item)}
          >
            <Text style={styles.textoBotaoCancelar}>
              ❌ Cancelar marcação
            </Text>
          </TouchableOpacity>
        )}

      </View>
    );
  }

  if (carregando) {
    return (
      <View style={styles.carregando}>
        <ActivityIndicator
          size="large"
          color="#D4AF37"
        />

        <Text style={styles.carregandoTexto}>
          Carregando agenda...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>

      <Text style={styles.titulo}>
        Minha Agenda
      </Text>

      <Text style={styles.subtitulo}>
        Próximos atendimentos e histórico da barbearia
      </Text>

      <View style={styles.abas}>
        <TouchableOpacity style={[styles.aba, !mostrarHistorico && styles.abaSelecionada]} onPress={() => setMostrarHistorico(false)}>
          <Text style={styles.textoAba}>Próximos</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.aba, mostrarHistorico && styles.abaSelecionada]} onPress={() => setMostrarHistorico(true)}>
          <Text style={styles.textoAba}>Histórico</Text>
        </TouchableOpacity>
      </View>

      {agendamentos.length === 0 ? (
        <View style={styles.vazio}>
          <Text style={styles.vazioTexto}>
            {mostrarHistorico ? 'Nenhum atendimento no histórico.' : 'Nenhum próximo agendamento.'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={agendamentos.filter((item) => {
            const futuro = item.status === 'confirmado' && agendamentoAindaVaiAcontecer(item);
            return mostrarHistorico ? !futuro : futuro;
          })}
          keyExtractor={(item) => item.id}
          renderItem={renderizarAgendamento}
          ListEmptyComponent={(
            <View style={styles.vazio}>
              <Text style={styles.vazioTexto}>
                {mostrarHistorico ? 'Nenhum atendimento no histórico.' : 'Nenhum próximo agendamento.'}
              </Text>
            </View>
          )}
          contentContainerStyle={styles.lista}
        />
      )}

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111111',
    padding: 20,
    paddingTop: 60,
  },

  titulo: {
    color: '#D4AF37',
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  subtitulo: {
    color: '#FFFFFF',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 25,
  },

  abas: { flexDirection: 'row', marginBottom: 16, backgroundColor: '#1C1C1C', borderRadius: 10, padding: 4 },
  aba: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 8 },
  abaSelecionada: { backgroundColor: '#D4AF37' },
  textoAba: { color: '#FFFFFF', fontWeight: 'bold' },

  lista: {
    paddingBottom: 30,
  },

  card: {
    backgroundColor: '#1E1E1E',
    borderRadius: 12,
    padding: 18,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#D4AF37',
  },

  data: {
    color: '#D4AF37',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },

  hora: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },

  texto: {
    color: '#FFFFFF',
    fontSize: 15,
    marginBottom: 7,
  },

  status: {
    color: '#D4AF37',
    fontSize: 15,
    fontWeight: 'bold',
    marginTop: 5,
  },

  textoExpirado: {
    color: '#999999',
    fontSize: 13,
    marginTop: 12,
    fontStyle: 'italic',
  },

  statusCancelado: {
    color: '#FF5555',
  },

  botaoCancelar: {
    backgroundColor: '#8B0000',
    paddingVertical: 13,
    borderRadius: 8,
    marginTop: 15,
    alignItems: 'center',
  },

  textoBotaoCancelar: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },

  carregando: {
    flex: 1,
    backgroundColor: '#111111',
    justifyContent: 'center',
    alignItems: 'center',
  },

  carregandoTexto: {
    color: '#FFFFFF',
    marginTop: 12,
    fontSize: 16,
  },

  vazio: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  vazioTexto: {
    color: '#FFFFFF',
    fontSize: 17,
  },
});