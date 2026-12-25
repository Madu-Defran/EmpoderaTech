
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
  concluida: boolean;
};

type Modulo = {
  id: string;
  titulo: string;
  descricao: string | null;
};

export default function ModuloScreen() {
  const router = useRouter();

  const { id } = useLocalSearchParams<{ id: string }>();

  const [modulo, setModulo] = useState<Modulo | null>(null);
  const [aulas, setAulas] = useState<Aula[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [notificacoes, setNotificacoes] = useState(0);

  useEffect(() => {
    carregarModulo();
    carregarNotificacoes();
  }, [id]);

  async function carregarModulo() {
    if (!id) {
      setCarregando(false);
      Alert.alert('Atenção', 'Módulo não identificado.');
      router.back();
      return;
    }

    setCarregando(true);

    try {
      const { data: dadosModulo, error: erroModulo } =
        await supabase
          .from('modulos')
          .select('id, titulo, descricao')
          .eq('id', id)
          .single();

      if (erroModulo) {
        throw erroModulo;
      }

      setModulo(dadosModulo);

      const { data: dadosAulas, error: erroAulas } =
        await supabase
          .from('aulas')
          .select('id, titulo, conteudo, ordem, tipo, duracao_minutos')
          .eq('modulo_id', id)
          .order('ordem', { ascending: true });

      if (erroAulas) {
        throw erroAulas;
      }

      const { data: dadosUsuario, error: erroUsuario } =
        await supabase.auth.getUser();

      if (erroUsuario) {
        throw erroUsuario;
      }

      const listaAulas = dadosAulas ?? [];

      let aulasConcluidas: string[] = [];

      if (dadosUsuario.user && listaAulas.length > 0) {
        const idsAulas = listaAulas.map((aula) => aula.id);

        const { data: dadosProgresso, error: erroProgresso } =
          await supabase
            .from('progresso_aulas')
            .select('aula_id, concluida')
            .eq('usuario_id', dadosUsuario.user.id)
            .eq('concluida', true)
            .in('aula_id', idsAulas);

        if (erroProgresso) {
          throw erroProgresso;
        }

        aulasConcluidas = (dadosProgresso ?? []).map(
          (progresso) => progresso.aula_id
        );
      }

      const aulasAtualizadas: Aula[] = listaAulas.map((aula) => ({
        ...aula,
        concluida: aulasConcluidas.includes(aula.id),
      }));

      setAulas(aulasAtualizadas);

      console.log('MÓDULO CARREGADO:', dadosModulo.titulo);
      console.log('TOTAL DE AULAS:', aulasAtualizadas.length);
      console.log('AULAS CONCLUÍDAS:', aulasConcluidas.length);

    } catch (erro) {
      console.error('Erro ao carregar módulo:', erro);

      Alert.alert(
        'Erro',
        'Não foi possível carregar o módulo e seu progresso.'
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

  const totalConcluidas = aulas.filter(
    (aula) => aula.concluida
  ).length;

  const progresso =
    aulas.length > 0
      ? (totalConcluidas / aulas.length) * 100
      : 0;

  return (
    <NavegacaoApp notificacoesNaoLidas={notificacoes}>
      <View style={styles.container}>
        <StatusBar barStyle="light-content" />

        {/* CONTEÚDO */}
        {carregando ? (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color="#8954C8" />

            <Text style={styles.loadingText}>
              Carregando módulo...
            </Text>
          </View>
        ) : !modulo ? (
          <View style={styles.loading}>
            <Text style={styles.loadingText}>
              Módulo não encontrado.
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

            <View style={styles.moduloHeader}>
              <Text style={styles.subtitle}>
                MÓDULO DE APRENDIZAGEM
              </Text>

              <Text style={styles.title}>
                {modulo.titulo}
              </Text>

              {modulo.descricao && (
                <Text style={styles.description}>
                  {modulo.descricao}
                </Text>
              )}
            </View>

            <Text style={styles.sectionTitle}>
              Aulas deste módulo
            </Text>

            <Text style={styles.count}>
              {totalConcluidas} de {aulas.length} aulas concluídas
            </Text>

            {aulas.length > 0 && (
              <>
                <View style={styles.progressBarBackground}>
                  <View
                    style={[
                      styles.progressBarFill,
                      { width: `${progresso}%` },
                    ]}
                  />
                </View>

                <Text style={styles.progressText}>
                  {Math.round(progresso)}% concluído
                </Text>
              </>
            )}

            {aulas.length === 0 ? (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyText}>
                  As aulas deste módulo serão disponibilizadas em breve.
                </Text>
              </View>
            ) : (
              aulas.map((aula) => (
                <Pressable
                  key={aula.id}
                  style={[
                    styles.lessonCard,
                    aula.concluida && styles.completedCard,
                  ]}
                  onPress={() =>
                    router.push({
                      pathname: '/aula',
                      params: { id: aula.id },
                    })
                  }
                >
                  <View
                    style={[
                      styles.lessonNumber,
                      aula.concluida && styles.completedNumber,
                    ]}
                  >
                    <Text
                      style={[
                        styles.numberText,
                        aula.concluida && styles.completedNumberText,
                      ]}
                    >
                      {aula.concluida ? '✓' : aula.ordem}
                    </Text>
                  </View>

                  <View style={styles.lessonContent}>
                    <Text style={styles.lessonTitle}>
                      {aula.titulo}
                    </Text>

                    {aula.concluida ? (
                      <Text style={styles.completedText}>
                        Concluída
                      </Text>
                    ) : (
                      aula.duracao_minutos !== null && (
                        <Text style={styles.duration}>
                          {aula.duracao_minutos} minutos
                        </Text>
                      )
                    )}
                  </View>

                  <Text style={styles.arrow}>›</Text>
                </Pressable>
              ))
            )}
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

  moduloHeader: {
    backgroundColor: '#EBDDFA',
    borderRadius: 20,
    padding: 22,
    marginTop: 28,
    marginBottom: 30,
  },

  subtitle: {
    color: '#8954C8',
    fontWeight: 'bold',
    fontSize: 11,
    marginBottom: 12,
  },

  title: {
    color: '#57317D',
    fontSize: 24,
    fontWeight: 'bold',
  },

  description: {
    color: '#705486',
    fontSize: 14,
    lineHeight: 22,
    marginTop: 12,
  },

  sectionTitle: {
    color: '#57317D',
    fontSize: 21,
    fontWeight: 'bold',
  },

  count: {
    color: '#806D91',
    fontSize: 13,
    marginTop: 6,
    marginBottom: 12,
  },

  progressBarBackground: {
    height: 9,
    backgroundColor: '#E5D6F5',
    borderRadius: 10,
    marginBottom: 8,
    overflow: 'hidden',
  },

  progressBarFill: {
    height: '100%',
    backgroundColor: '#8954C8',
    borderRadius: 10,
  },

  progressText: {
    color: '#8954C8',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'right',
    marginBottom: 18,
  },

  lessonCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5D6F5',
    borderRadius: 15,
    padding: 16,
    marginBottom: 13,
    flexDirection: 'row',
    alignItems: 'center',
  },

  completedCard: {
    borderColor: '#B99BD9',
    backgroundColor: '#FCFAFF',
  },

  lessonNumber: {
    width: 42,
    height: 42,
    backgroundColor: '#F0E5FC',
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },

  completedNumber: {
    backgroundColor: '#8954C8',
  },

  numberText: {
    color: '#8954C8',
    fontSize: 17,
    fontWeight: 'bold',
  },

  completedNumberText: {
    color: '#FFFFFF',
  },

  lessonContent: {
    flex: 1,
  },

  lessonTitle: {
    color: '#57317D',
    fontWeight: 'bold',
    fontSize: 15,
  },

  duration: {
    color: '#806D91',
    fontSize: 12,
    marginTop: 6,
  },

  completedText: {
    color: '#8954C8',
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 6,
  },

  arrow: {
    color: '#8954C8',
    fontSize: 24,
    marginLeft: 8,
  },

  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 20,
  },

  emptyText: {
    color: '#806D91',
    textAlign: 'center',
    lineHeight: 21,
  },
});
