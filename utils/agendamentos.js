export function converterDataHoraAgendamento(data, hora) {
  const partesData = (data || '').split('/').map(Number);
  const partesHora = (hora || '').split(':').map(Number);
  if (partesData.length !== 3 || partesHora.length < 2 || [...partesData, ...partesHora].some(Number.isNaN)) return null;
  const [dia, mes, ano] = partesData;
  const [horas, minutos] = partesHora;
  const resultado = new Date(ano, mes - 1, dia, horas, minutos);
  if (resultado.getFullYear() !== ano || resultado.getMonth() !== mes - 1 || resultado.getDate() !== dia || horas > 23 || minutos > 59) return null;
  return resultado;
}
export function agendamentoAindaVaiAcontecer(agendamento) {
  const dataHora = converterDataHoraAgendamento(agendamento.data, agendamento.hora);
  return Boolean(dataHora && dataHora.getTime() > Date.now());
}
