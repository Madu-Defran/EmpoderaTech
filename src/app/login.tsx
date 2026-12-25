
import * as Linking from 'expo-linking';
import { useEffect, useState } from 'react';

import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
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
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { supabase } from '../lib/supabase';

const CHAVE_EMAIL = '@empoderatech_email';

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [enviandoRecuperacao, setEnviandoRecuperacao] = useState(false);

  function mostrarMensagem(titulo: string, mensagem: string) {
    if (Platform.OS === 'web') {
      window.alert(`${titulo}\n\n${mensagem}`);
    } else {
      Alert.alert(titulo, mensagem);
    }
  }

  useEffect(() => {
    async function carregarEmail() {
      try {
        const emailSalvo = await AsyncStorage.getItem(CHAVE_EMAIL);

        if (emailSalvo) {
          setEmail(emailSalvo);
        }
      } catch (erro) {
        console.log('Erro ao recuperar e-mail:', erro);
      }
    }

    carregarEmail();
  }, []);

  async function salvarEmail(valor: string) {
    setEmail(valor);

    try {
      await AsyncStorage.setItem(CHAVE_EMAIL, valor);
    } catch (erro) {
      console.log('Erro ao salvar e-mail:', erro);
    }
  }

  async function entrar() {
    if (!email.trim() || !senha) {
      mostrarMensagem(
        'Atenção',
        'Preencha seu e-mail e sua senha.'
      );
      return;
    }

    try {
      setCarregando(true);

      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password: senha,
      });

      if (error) {
        mostrarMensagem(
          'Não foi possível entrar',
          error.message
        );
        return;
      }

      if (data.user) {
        if (Platform.OS === 'web') {
          router.replace('/home');
        } else {
          Alert.alert(
            'Bem-vinda ao EmpoderaTech!',
            'Login realizado com sucesso!',
            [
              {
                text: 'Continuar',
                onPress: () => router.replace('/home'),
              },
            ]
          );
        }
      }
    } catch (erro) {
      console.error('Erro no login:', erro);

      mostrarMensagem(
        'Erro de conexão',
        'Não foi possível conectar ao servidor. Verifique sua internet e tente novamente.'
      );
    } finally {
      setCarregando(false);
    }
  }

  async function recuperarSenha() {
    const emailDigitado = email.trim().toLowerCase();

    if (!emailDigitado) {
      mostrarMensagem(
        'Recuperar senha',
        'Digite seu e-mail no campo acima para receber o link de recuperação.'
      );
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailDigitado)) {
      mostrarMensagem(
        'E-mail inválido',
        'Digite um endereço de e-mail válido.'
      );
      return;
    }

    try {
      setEnviandoRecuperacao(true);

      const enderecoRecuperacao =
  Platform.OS === 'web'
    ? `${window.location.origin}/redefinir-senha`
    : Linking.createURL('redefinir-senha');

const { error } = await supabase.auth.resetPasswordForEmail(
  emailDigitado,
  {
    redirectTo: enderecoRecuperacao,
  }
);

      if (error) {
        mostrarMensagem(
          'Não foi possível enviar',
          error.message
        );
        return;
      }

      mostrarMensagem(
        'E-mail enviado!',
        'Se o endereço estiver cadastrado, você receberá um e-mail com as instruções para redefinir sua senha. Verifique também a caixa de spam.'
      );
    } catch (erro) {
      console.error('Erro ao recuperar senha:', erro);

      mostrarMensagem(
        'Erro de conexão',
        'Não foi possível enviar o e-mail. Verifique sua internet e tente novamente.'
      );
    } finally {
      setEnviandoRecuperacao(false);
    }
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingTop: Math.max(insets.top, 20) + 15,
              paddingBottom: Math.max(insets.bottom, 20) + 25,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        >
          <Pressable onPress={() => router.back()}>
            <Text style={styles.back}>‹ Voltar</Text>
          </Pressable>

          <View style={styles.header}>
            <Text style={styles.logo}>
              Empodera<Text style={styles.highlight}>Tech</Text>
            </Text>

            <Text style={styles.title}>Bem-vinda de volta!</Text>

            <Text style={styles.subtitle}>
              Entre na sua conta e continue sua jornada.
            </Text>
          </View>

          <View style={styles.form}>
            <Text style={styles.label}>E-mail</Text>

            <TextInput
              style={styles.input}
              placeholder="Digite seu e-mail"
              placeholderTextColor="#AA9BB8"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              value={email}
              onChangeText={salvarEmail}
              returnKeyType="next"
            />

            <Text style={styles.label}>Senha</Text>

            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Digite sua senha"
                placeholderTextColor="#AA9BB8"
                secureTextEntry={!mostrarSenha}
                value={senha}
                onChangeText={setSenha}
                autoCapitalize="none"
                returnKeyType="done"
                onSubmitEditing={entrar}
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

            <Pressable
              style={styles.forgot}
              onPress={recuperarSenha}
              disabled={enviandoRecuperacao}
            >
              {enviandoRecuperacao ? (
                <ActivityIndicator size="small" color="#8954C8" />
              ) : (
                <Text style={styles.forgotText}>
                  Esqueceu sua senha?
                </Text>
              )}
            </Pressable>

            <Pressable
              style={[styles.button, carregando && { opacity: 0.7 }]}
              onPress={entrar}
              disabled={carregando}
            >
              {carregando ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.buttonText}>Entrar</Text>
              )}
            </Pressable>

            <View style={styles.register}>
              <Text style={styles.registerText}>
                Ainda não tem uma conta?
              </Text>

              <Pressable onPress={() => router.push('/cadastro')}>
                <Text style={styles.registerLink}> Cadastre-se</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F3FF',
  },
  keyboardContainer: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 28,
  },
  back: {
    color: '#8954C8',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    marginTop: 55,
    marginBottom: 35,
  },
  logo: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#57317D',
    marginBottom: 35,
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
    justifyContent: 'center',
    alignItems: 'center',
  },
  forgot: {
    alignItems: 'flex-end',
    marginTop: 15,
    minHeight: 20,
  },
  forgotText: {
    color: '#8954C8',
    fontSize: 13,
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
  register: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 30,
    flexWrap: 'wrap',
  },
  registerText: {
    color: '#806D91',
  },
  registerLink: {
    color: '#8954C8',
    fontWeight: 'bold',
  },
});
