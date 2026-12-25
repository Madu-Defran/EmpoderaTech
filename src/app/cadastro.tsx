
import { useState } from 'react';

import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { supabase } from '../lib/supabase';

export default function CadastroScreen() {
  const router = useRouter();

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mostrarConfirmacao, setMostrarConfirmacao] = useState(false);
  const [carregando, setCarregando] = useState(false);

  function mostrarMensagem(
    titulo: string,
    mensagem: string,
    acao?: () => void
  ) {
    if (Platform.OS === 'web') {
      window.alert(`${titulo}\n\n${mensagem}`);
      if (acao) acao();
    } else {
      Alert.alert(
        titulo,
        mensagem,
        acao
          ? [
              {
                text: 'OK',
                onPress: acao,
              },
            ]
          : undefined
      );
    }
  }

  async function cadastrar() {
    if (!nome.trim() || !email.trim() || !senha || !confirmarSenha) {
      mostrarMensagem('Atenção', 'Preencha todos os campos.');
      return;
    }

    const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

    if (!emailValido) {
      mostrarMensagem('E-mail inválido', 'Digite um endereço de e-mail válido.');
      return;
    }

    if (senha.length < 6) {
      mostrarMensagem(
        'Senha inválida',
        'A senha precisa ter pelo menos 6 caracteres.'
      );
      return;
    }

    if (senha !== confirmarSenha) {
      mostrarMensagem(
        'Senhas diferentes',
        'A confirmação precisa ser igual à senha.'
      );
      return;
    }

    try {
      setCarregando(true);

      const { data, error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password: senha,
        options: {
          emailRedirectTo:
            'https://steep-band-3d59.mariaeduardasilva178.workers.dev/login',
          data: {
            nome: nome.trim(),
          },
        },
      });

      if (error) {
        mostrarMensagem('Não foi possível cadastrar', error.message);
        return;
      }

      if (data.session) {
        mostrarMensagem(
          'Conta criada!',
          'Seu cadastro foi realizado com sucesso. Você já pode acessar sua conta.',
          () => router.replace('/login')
        );
      } else {
        mostrarMensagem(
          'Cadastro realizado!',
          'Enviamos um e-mail de confirmação. Confira sua caixa de entrada e, se necessário, a pasta de spam.'
        );
      }
    } catch (erro) {
      mostrarMensagem(
        'Erro de conexão',
        'Não foi possível conectar ao servidor. Verifique sua internet e tente novamente.'
      );
    } finally {
      setCarregando(false);
    }
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <StatusBar barStyle="dark-content" />

      <Pressable onPress={() => router.back()}>
        <Text style={styles.back}>‹ Voltar</Text>
      </Pressable>

      <View style={styles.header}>
        <Text style={styles.logo}>
          Empodera<Text style={styles.highlight}>Tech</Text>
        </Text>

        <Text style={styles.title}>Crie sua conta!</Text>

        <Text style={styles.subtitle}>
          Comece sua jornada de aprendizado com a gente.
        </Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>Nome completo</Text>
        <TextInput
          style={styles.input}
          placeholder="Digite seu nome"
          placeholderTextColor="#AA9BB8"
          value={nome}
          onChangeText={setNome}
        />

        <Text style={styles.label}>E-mail</Text>
        <TextInput
          style={styles.input}
          placeholder="Digite seu e-mail"
          placeholderTextColor="#AA9BB8"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />

        <Text style={styles.label}>Senha</Text>

        <View style={styles.passwordContainer}>
          <TextInput
            style={styles.passwordInput}
            placeholder="Crie uma senha"
            placeholderTextColor="#AA9BB8"
            secureTextEntry={!mostrarSenha}
            value={senha}
            onChangeText={setSenha}
          />

          <Pressable
            style={styles.eyeButton}
            onPress={() => setMostrarSenha(!mostrarSenha)}
            hitSlop={8}
          >
            <Ionicons
              name={mostrarSenha ? 'eye-off-outline' : 'eye-outline'}
              size={22}
              color="#806D91"
            />
          </Pressable>
        </View>

        <Text style={styles.passwordHint}>
          A senha deve ter pelo menos 6 caracteres.
        </Text>

        <Text style={styles.label}>Confirmar senha</Text>

        <View style={styles.passwordContainer}>
          <TextInput
            style={styles.passwordInput}
            placeholder="Digite a senha novamente"
            placeholderTextColor="#AA9BB8"
            secureTextEntry={!mostrarConfirmacao}
            value={confirmarSenha}
            onChangeText={setConfirmarSenha}
          />

          <Pressable
            style={styles.eyeButton}
            onPress={() => setMostrarConfirmacao(!mostrarConfirmacao)}
            hitSlop={8}
          >
            <Ionicons
              name={mostrarConfirmacao ? 'eye-off-outline' : 'eye-outline'}
              size={22}
              color="#806D91"
            />
          </Pressable>
        </View>

        <Pressable
          style={[styles.button, carregando && { opacity: 0.7 }]}
          onPress={cadastrar}
          disabled={carregando}
        >
          {carregando ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>Criar minha conta</Text>
          )}
        </Pressable>

        <View style={styles.login}>
          <Text style={styles.loginText}>Já tem uma conta?</Text>

          <Pressable onPress={() => router.push('/login')}>
            <Text style={styles.loginLink}> Entrar</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F3FF',
  },
  content: {
    paddingHorizontal: 28,
    paddingTop: 55,
    paddingBottom: 40,
  },
  back: {
    color: '#8954C8',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    marginTop: 40,
    marginBottom: 25,
  },
  logo: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#57317D',
    marginBottom: 25,
  },
  highlight: {
    color: '#A477D5',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#57317D',
  },
  subtitle: {
    color: '#806D91',
    fontSize: 15,
    marginTop: 10,
  },
  form: {
    width: '100%',
  },
  label: {
    color: '#57317D',
    fontWeight: '600',
    marginBottom: 9,
    marginTop: 15,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5D6F5',
    borderRadius: 13,
    padding: 16,
    fontSize: 15,
    color: '#57317D',
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5D6F5',
    borderRadius: 13,
  },
  passwordInput: {
    flex: 1,
    padding: 16,
    fontSize: 15,
    color: '#57317D',
  },
  eyeButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  passwordHint: {
    color: '#806D91',
    fontSize: 12,
    marginTop: 7,
    marginLeft: 3,
  },
  button: {
    backgroundColor: '#8954C8',
    padding: 17,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 30,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  login: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 25,
    flexWrap: 'wrap',
  },
  loginText: {
    color: '#806D91',
  },
  loginLink: {
    color: '#8954C8',
    fontWeight: 'bold',
  },
});
