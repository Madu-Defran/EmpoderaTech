
import { useEffect, useState } from 'react';

import {
    ActivityIndicator,
    Alert,
    Pressable,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { useLocalSearchParams, useRouter } from 'expo-router';
import NavegacaoApp from '../components/NavegacaoApp';
import { supabase } from '../lib/supabase';

type Aula = {
  id: string;
  titulo: string;
  conteudo: string;
  ordem: number;
  tipo: string;
  duracao_minutos: number | null;
};

export default function AulaScreen() {
  const router = useRouter();

  const { id } = useLocalSearchParams<{ id: string }>();

  const [aula, setAula] = useState<Aula | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [concluida, setConcluida] = useState(false);
  const [notificacoes, setNotificacoes] = useState(0);

  useEffect(() => {
    carregarAula();
    carregarNotificacoes();
  }, [id]);

  async function carregarAula() {
    if (!id) {
      setCarregando(false);
      Alert.alert('Atenção', 'Aula não identificada.');
      router.back();
      return;
    }

    setCarregando(true);

    try {
      const { data: dadosAula, error: erroAula } =
        await supabase
          .from('aulas')
          .select('id, titulo, conteudo, ordem, tipo, duracao_minutos')
          .eq('id', id)
          .single();

      if (erroAula) {
        throw erroAula;
      }

      setAula(dadosAula);

      const { data: dadosUsuario, error: erroUsuario } =
        await supabase.auth.getUser();

      if (erroUsuario) {
        throw erroUsuario;
      }

      if (dadosUsuario.user) {
        const { data: progresso, error: erroProgresso } =
          await supabase
            .from('progresso_aulas')
            .select('concluida')
            .eq('usuario_id', dadosUsuario.user.id)
            .eq('aula_id', id)
            .maybeSingle();

        if (erroProgresso) {
          throw erroProgresso;
        }

        setConcluida(progresso?.concluida === true);
      }

    } catch (erro) {
      console.error('Erro ao carregar aula:', erro);

      Alert.alert(
        'Erro',
        'Não foi possível carregar o conteúdo desta aula.'
      );
    } finally {
      setCarregando(false);
    }
  }

  async function carregarNotificacoes() {
    try {
      const { data: usuario } = await supabase.auth.getUser();

      if (!usuario.user) {
        return;
      }

      const { data, error } = await supabase
        .from('notificacoes')
        .select('id')
        .eq('usuario_id', usuario.user.id)
        .eq('lida', false);

      if (!error) {
        setNotificacoes(data?.length ?? 0);
      }
    } catch (erro) {
      console.log('Erro ao carregar notificações:', erro);
    }
  }

  async function concluirAula() {
    if (!aula || salvando || concluida) {
      return;
    }

    setSalvando(true);

    try {
      const { data: dadosUsuario, error: erroUsuario } =
        await supabase.auth.getUser();

      if (erroUsuario) {
        throw erroUsuario;
      }

      if (!dadosUsuario.user) {
        Alert.alert(
          'Sessão encerrada',
          'Entre novamente na sua conta para registrar seu progresso.'
        );
        return;
      }

      const { error } = await supabase
        .from('progresso_aulas')
        .upsert(
          {
            usuario_id: dadosUsuario.user.id,
            aula_id: aula.id,
            concluida: true,
            concluida_em: new Date().toISOString(),
          },
          {
            onConflict: 'usuario_id,aula_id',
          }
        );

      if (error) {
        throw error;
      }

      setConcluida(true);

      Alert.alert(
        'Parabéns! 💜',
        'Aula concluída! Seu progresso foi salvo com sucesso.',
        [
          {
            text: 'Continuar',
            onPress: () => router.back(),
          },
        ]
      );

    } catch (erro) {
      console.error('Erro ao salvar progresso:', erro);

      Alert.alert(
        'Erro',
        'Não foi possível registrar a conclusão da aula. Tente novamente.'
      );
    } finally {
      setSalvando(false);
    }
  }

  return (
    <NavegacaoApp notificacoesNaoLidas={notificacoes}>
      <View style={styles.container}>
        <StatusBar barStyle="light-content" />

        {carregando ? (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color="#8954C8" />

            <Text style={styles.loadingText}>
              Preparando sua aula...
            </Text>
          </View>
        ) : !aula ? (
          <View style={styles.loading}>
            <Text style={styles.loadingText}>
              Aula não encontrada.
            </Text>

            <Pressable onPress={() => router.back()}>
              <Text style={styles.backText}>Voltar</Text>
            </Pressable>
          </View>
        ) : (
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
          >
            <Pressable onPress={() => router.back()}>
              <Text style={styles.backText}>‹ Voltar</Text>
            </Pressable>

            <View style={styles.aulaHeader}>
              <Text style={styles.subtitle}>
                AULA {aula.ordem}
              </Text>

              <Text style={styles.title}>
                {aula.titulo}
              </Text>

              {aula.duracao_minutos !== null && (
                <Text style={styles.duration}>
                  ◷ {aula.duracao_minutos} minutos de leitura
                </Text>
              )}

              {concluida && (
                <Text style={styles.completedText}>
                  ✓ Aula já concluída
                </Text>
              )}
            </View>

            <View style={styles.contentCard}>
              <Text style={styles.lessonContent}>
                {aula.conteudo}
              </Text>
            </View>

            <View style={styles.encouragementCard}>
              <Text style={styles.footerTitle}>
                Continue aprendendo! 💜
              </Text>

              <Text style={styles.footerText}>
                Cada novo conhecimento é um passo na sua jornada.
              </Text>

              <Pressable
                style={[
                  styles.finishButton,
                  (salvando || concluida) && styles.disabledButton,
                ]}
                onPress={concluirAula}
                disabled={salvando || concluida}
              >
                {salvando ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.finishButtonText}>
                    {concluida ? 'Aula concluída ✓' : 'Concluir leitura'}
                  </Text>
                )}
              </Pressable>

              {concluida && (
                <Pressable
                  style={styles.backButton}
                  onPress={() => router.back()}
                >
                  <Text style={styles.backButtonText}>
                    Voltar ao módulo
                  </Text>
                </Pressable>
              )}
            </View>
          </ScrollView>
        )}
      </View>
    </NavegacaoApp>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F3FF',
  },

  scroll: {
    flex: 1,
  },

  content: {
    padding: 24,
    paddingTop: 25,
    paddingBottom: 40,
  },

  loading: {
    flex: 1,
    backgroundColor: '#F8F3FF',
    justifyContent: 'center',
    alignItems: 'center',
  },

  loadingText: {
    color: '#806D91',
    marginTop: 15,
  },

  backText: {
    color: '#8954C8',
    fontSize: 16,
    fontWeight: '600',
  },

  aulaHeader: {
    backgroundColor: '#EBDDFA',
    borderRadius: 20,
    padding: 22,
    marginTop: 28,
    marginBottom: 22,
  },

  subtitle: {
    color: '#8954C8',
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 12,
  },

  title: {
    color: '#57317D',
    fontSize: 25,
    fontWeight: 'bold',
    lineHeight: 33,
  },

  duration: {
    color: '#806D91',
    fontSize: 13,
    marginTop: 16,
  },

  completedText: {
    color: '#57317D',
    fontSize: 13,
    fontWeight: 'bold',
    marginTop: 15,
  },

  contentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 22,
    borderWidth: 1,
    borderColor: '#E5D6F5',
  },

  lessonContent: {
    color: '#574B63',
    fontSize: 15,
    lineHeight: 27,
  },

  encouragementCard: {
    backgroundColor: '#EBDDFA',
    borderRadius: 18,
    padding: 22,
    marginTop: 22,
    alignItems: 'center',
  },

  footerTitle: {
    color: '#57317D',
    fontSize: 17,
    fontWeight: 'bold',
  },

  footerText: {
    color: '#705486',
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 8,
  },

  finishButton: {
    backgroundColor: '#8954C8',
    borderRadius: 12,
    paddingVertical: 13,
    paddingHorizontal: 25,
    marginTop: 18,
    minWidth: 180,
    alignItems: 'center',
  },

  disabledButton: {
    backgroundColor: '#A98BC8',
  },

  finishButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },

  backButton: {
    marginTop: 15,
    padding: 10,
  },

  backButtonText: {
    color: '#8954C8',
    fontSize: 14,
    fontWeight: '600',
  },
});
