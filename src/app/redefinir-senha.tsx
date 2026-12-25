
import { useState } from 'react';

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
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { supabase } from '../lib/supabase';

export default function RedefinirSenhaScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mostrarConfirmacao, setMostrarConfirmacao] = useState(false);
  const [carregando, setCarregando] = useState(false);

  async function atualizarSenha() {
    if (!senha || !confirmarSenha) {
      Alert.alert('Atenção', 'Preencha os dois campos de senha.');
      return;
    }

    if (senha.length < 6) {
      Alert.alert(
        'Senha muito curta',
        'Sua nova senha deve ter pelo menos 6 caracteres.'
      );
      return;
    }

    if (senha !== confirmarSenha) {
      Alert.alert(
        'Senhas diferentes',
        'As senhas digitadas não coincidem.'
      );
      return;
    }

    try {
      setCarregando(true);

      const { error } = await supabase.auth.updateUser({
        password: senha,
      });

      if (error) {
        Alert.alert(
          'Não foi possível atualizar',
          error.message
        );
        return;
      }

      Alert.alert(
        'Senha alterada!',
        'Sua senha foi atualizada com sucesso. Você já pode entrar na sua conta.',
        [
          {
            text: 'Ir para o login',
            onPress: () => router.replace('/login'),
          },
        ]
      );
    } catch (erro) {
      console.error('Erro ao atualizar senha:', erro);

      Alert.alert(
        'Erro de conexão',
        'Não foi possível atualizar sua senha. Tente novamente.'
      );
    } finally {
      setCarregando(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="dark-content" />

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + 20,
            paddingBottom: Math.max(insets.bottom, 25),
          },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Pressable onPress={() => router.replace('/login')}>
          <Text style={styles.back}>
            ‹ Voltar para o login
          </Text>
        </Pressable>

        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <Ionicons
              name="lock-closed-outline"
              size={38}
              color="#8954C8"
            />
          </View>

          <Text style={styles.title}>
            Nova senha
          </Text>

          <Text style={styles.subtitle}>
            Crie uma nova senha para continuar sua jornada no EmpoderaTech.
          </Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>
            Nova senha
          </Text>

          <View style={styles.passwordContainer}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Digite sua nova senha"
              placeholderTextColor="#AA9BB8"
              secureTextEntry={!mostrarSenha}
              value={senha}
              onChangeText={setSenha}
              autoCapitalize="none"
              autoCorrect={false}
            />

            <Pressable
              style={styles.eyeButton}
              onPress={() => setMostrarSenha(!mostrarSenha)}
            >
              <Ionicons
                name={mostrarSenha ? 'eye-off-outline' : 'eye-outline'}
                size={22}
                color="#806D91"
              />
            </Pressable>
          </View>

          <Text style={styles.label}>
            Confirmar nova senha
          </Text>

          <View style={styles.passwordContainer}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Digite novamente sua senha"
              placeholderTextColor="#AA9BB8"
              secureTextEntry={!mostrarConfirmacao}
              value={confirmarSenha}
              onChangeText={setConfirmarSenha}
              autoCapitalize="none"
              autoCorrect={false}
            />

            <Pressable
              style={styles.eyeButton}
              onPress={() =>
                setMostrarConfirmacao(!mostrarConfirmacao)
              }
            >
              <Ionicons
                name={
                  mostrarConfirmacao
                    ? 'eye-off-outline'
                    : 'eye-outline'
                }
                size={22}
                color="#806D91"
              />
            </Pressable>
          </View>

          <Text style={styles.tip}>
            A senha deve ter pelo menos 6 caracteres.
          </Text>

          <Pressable
            style={[
              styles.button,
              carregando && styles.disabledButton,
            ]}
            onPress={atualizarSenha}
            disabled={carregando}
          >
            {carregando ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>
                Salvar nova senha
              </Text>
            )}
          </Pressable>
        </View>

        <View style={styles.bottomMessage}>
          <Text style={styles.bottomMessageText}>
            EmpoderaTech
          </Text>

          <Text style={styles.bottomSubtitle}>
            Tecnologia também é lugar de mulher. 💜
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F3FF',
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
    alignItems: 'center',
    marginTop: 55,
    marginBottom: 30,
  },

  iconContainer: {
    width: 75,
    height: 75,
    borderRadius: 38,
    backgroundColor: '#EDE1FA',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 22,
  },

  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#57317D',
  },

  subtitle: {
    color: '#806D91',
    fontSize: 15,
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 22,
  },

  form: {
    width: '100%',
  },

  label: {
    color: '#57317D',
    fontWeight: '600',
    marginBottom: 9,
    marginTop: 18,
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

  tip: {
    color: '#806D91',
    fontSize: 12,
    marginTop: 12,
  },

  button: {
    backgroundColor: '#8954C8',
    padding: 17,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 30,
  },

  disabledButton: {
    opacity: 0.7,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },

  bottomMessage: {
    alignItems: 'center',
    marginTop: 55,
    marginBottom: 20,
  },

  bottomMessageText: {
    color: '#7040A0',
    fontSize: 17,
    fontWeight: 'bold',
  },

  bottomSubtitle: {
    color: '#806D91',
    fontSize: 12,
    marginTop: 6,
  },
});
