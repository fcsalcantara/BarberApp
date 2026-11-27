import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// TELAS DO APLICATIVO
import TelaAgendaBarbeiro from './screens/TelaAgendaBarbeiro';
import TelaAgendamento from './screens/TelaAgendamento';
import TelaCliente from './screens/TelaCliente';
import TelaCadastro from './screens/TelaCadastro';
import TelaCadastroBarbeiro from './screens/TelaCadastroBarbeiro';
import TelaGestaoBarbeiro from './screens/TelaGestaoBarbeiro';
import TelaHorariosBarbeiro from './screens/TelaHorariosBarbeiro';
import TelaLogin from './screens/TelaLogin';
import TelaLoginBarbeiro from './screens/TelaLoginBarbeiro';
import TelaMarcacoes from './screens/TelaMarcacoes';
import TelaPerfil from './screens/TelaPerfil';
import TelaSucesso from './screens/TelaSucesso';

// NAVEGADOR DE TELAS
const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      {/* CONFIGURAÇÃO DA NAVEGAÇÃO */}

      <Stack.Navigator initialRouteName="Login"
        // Remove o cabeçalho padrão
        screenOptions={{ headerShown: false }}
      >

        {/* LOGIN DO CLIENTE */}
        <Stack.Screen name="Login" component={TelaLogin} />
        <Stack.Screen name="Cadastro" component={TelaCadastro} />

        {/* ÁREA DO CLIENTE */}
        <Stack.Screen name="ClientHome" component={TelaCliente} />

        {/* LOGIN DO BARBEIRO */}
        <Stack.Screen name="BarberLogin" component={TelaLoginBarbeiro} />

        {/* AGENDAMENTO */}
        <Stack.Screen name="Agendamento" component={TelaAgendamento} />

        {/* SUCESSO DO AGENDAMENTO */}
        <Stack.Screen name="Sucesso" component={TelaSucesso} />

        {/* MINHAS MARCAÇÕES */}
        <Stack.Screen name="Marcacoes" component={TelaMarcacoes} />

        {/* PERFIL DO CLIENTE */}
        <Stack.Screen name="Perfil" component={TelaPerfil} />

        {/* GESTÃO DA BARBEARIA */}
        <Stack.Screen name="GestaoBarbeiro" component={TelaGestaoBarbeiro} />
        <Stack.Screen name="CadastroBarbeiro" component={TelaCadastroBarbeiro} />

        {/* HORÁRIOS DO BARBEIRO */}
        <Stack.Screen name="HorariosBarbeiro" component={TelaHorariosBarbeiro} />

        {/* AGENDA DO BARBEIRO */}
        <Stack.Screen name="AgendaBarbeiro" component={TelaAgendaBarbeiro} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
