
import { useCallback, useState } from 'react';

import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useFocusEffect, useRouter } from 'expo-router';
import NavegacaoApp from '../components/NavegacaoApp';
import { supabase } from '../lib/supabase';

type Curso = {
  id: string;
  titulo: string;
  descricao: string;
  categoria: string;
  nivel: string;
  carga_horaria: number | null;
  totalAulas: number;
  aulasConcluidas: number;
  percentual: number;
};

type CursoBanco = {
  id: string;
  titulo: string;
  descricao: string;
  categoria: string;
  nivel: string;
  carga_horaria: number | null;
};

type ModuloBanco = {
  id: string;
  curso_id: string;
};

type AulaBanco = {
  id: string;
  modulo_id: string;
};

type ProgressoBanco = {
  aula_id: string;
};

export default function TrilhasScreen() {
  const router = useRouter();

  const [cursos, setCursos] = useState<Curso[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [busca, setBusca] = useState('');
  const [notificacoesNaoLidas, setNotificacoesNaoLidas] = useState(0);

  useFocusEffect(
    useCallback(() => {
      carregarDados();
    }, [])
  );

  async function carregarDados() {
    setCarregando(true);

    try {
      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user) {
        router.replace('/login');
        return;
      }

      const usuarioId = data.user.id;

      // NOTIFICAÇÕES NÃO LIDAS
      const { count, error: erroNotificacoes } = await supabase
        .from('notificacoes')
        .select('id', { count: 'exact', head: true })
        .eq('usuario_id', usuarioId)
        .eq('lida', false);

      if (erroNotificacoes) {
        console.log('Erro nas notificações:', erroNotificacoes.message);
      } else {
        setNotificacoesNaoLidas(count ?? 0);
      }

      // CURSOS PUBLICADOS
      const { data: dadosCursos, error: erroCursos } = await supabase
        .from('cursos')
        .select('id, titulo, descricao, categoria, nivel, carga_horaria')
        .eq('publicado', true)
        .order('titulo', { ascending: true });

      if (erroCursos) throw erroCursos;

      const listaCursos = (dadosCursos ?? []) as CursoBanco[];

      // MÓDULOS
      const { data: dadosModulos, error: erroModulos } = await supabase
        .from('modulos')
        .select('id, curso_id');

      if (erroModulos) throw erroModulos;

      const listaModulos = (dadosModulos ?? []) as ModuloBanco[];

      // AULAS
      let listaAulas: AulaBanco[] = [];

      if (listaModulos.length > 0) {
        const idsModulos = listaModulos.map((modulo) => modulo.id);

        const { data: dadosAulas, error: erroAulas } = await supabase
          .from('aulas')
          .select('id, modulo_id')
          .in('modulo_id', idsModulos);

        if (erroAulas) throw erroAulas;

        listaAulas = (dadosAulas ?? []) as AulaBanco[];
      }

      // PROGRESSO DO USUÁRIO
      let idsAulasConcluidas: string[] = [];

      if (listaAulas.length > 0) {
        const idsAulas = listaAulas.map((aula) => aula.id);

        const { data: dadosProgresso, error: erroProgresso } =
          await supabase
            .from('progresso_aulas')
            .select('aula_id')
            .eq('usuario_id', usuarioId)
            .eq('concluida', true)
            .in('aula_id', idsAulas);

        if (erroProgresso) throw erroProgresso;

        const listaProgresso = (dadosProgresso ?? []) as ProgressoBanco[];

        idsAulasConcluidas = listaProgresso.map(
          (progresso) => progresso.aula_id
        );
      }

      // PROGRESSO DE CADA TRILHA
      const cursosComProgresso: Curso[] = listaCursos.map((curso) => {
        const idsModulosCurso = listaModulos
          .filter((modulo) => modulo.curso_id === curso.id)
          .map((modulo) => modulo.id);

        const aulasCurso = listaAulas.filter((aula) =>
          idsModulosCurso.includes(aula.modulo_id)
        );

        const aulasConcluidas = aulasCurso.filter((aula) =>
          idsAulasConcluidas.includes(aula.id)
        ).length;

        const totalAulas = aulasCurso.length;

        const percentual =
          totalAulas > 0
            ? Math.round((aulasConcluidas / totalAulas) * 100)
            : 0;

        return {
          ...curso,
          totalAulas,
          aulasConcluidas,
          percentual,
        };
      });

      setCursos(cursosComProgresso);
    } catch (erro) {
      console.error('Erro ao carregar trilhas:', erro);

      Alert.alert(
        'Atenção',
        'Não foi possível carregar as trilhas. Verifique sua conexão e tente novamente.'
      );
    } finally {
      setCarregando(false);
    }
  }

  function abrirCurso(id: string) {
    router.push({
      pathname: '/curso',
      params: { id },
    });
  }

  const cursosFiltrados = cursos.filter((curso) => {
    const termo = busca.trim().toLowerCase();

    if (!termo) return true;

    return (
      curso.titulo.toLowerCase().includes(termo) ||
      curso.categoria.toLowerCase().includes(termo) ||
      curso.descricao.toLowerCase().includes(termo) ||
      curso.nivel.toLowerCase().includes(termo)
    );
  });

  function iconeCurso(index: number) {
    const icones = ['⌘', '</>', 'Py'];
    return icones[index % icones.length];
  }

  return (
    <NavegacaoApp notificacoesNaoLidas={notificacoesNaoLidas}>
      <View style={styles.container}>
        <StatusBar barStyle="light-content" />

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.welcome}>
            <Text style={styles.greeting}>
              Trilhas de aprendizagem 💜
            </Text>

            <Text style={styles.welcomeText}>
              Seu próximo conhecimento começa aqui!
            </Text>

            <Text style={styles.description}>
              Explore nossos cursos, desenvolva novas habilidades e
              avance no seu próprio ritmo pelo universo da tecnologia.
            </Text>
          </View>

          {/* RESUMO */}
          <View style={styles.summaryCard}>
            <View style={styles.summaryIcon}>
              <Text style={styles.summaryIconText}>✦</Text>
            </View>

            <View style={styles.summaryInfo}>
              <Text style={styles.summaryNumber}>
                {cursos.length}
              </Text>

              <Text style={styles.summaryLabel}>
                {cursos.length === 1
                  ? 'trilha disponível'
                  : 'trilhas disponíveis'}
              </Text>
            </View>
          </View>

          {/* PESQUISA */}
          <View style={styles.searchContainer}>
            <Text style={styles.searchIcon}>⌕</Text>

            <TextInput
              style={styles.searchInput}
              placeholder="Buscar trilha, categoria ou nível..."
              placeholderTextColor="#A391B3"
              value={busca}
              onChangeText={setBusca}
              returnKeyType="search"
            />

            {busca.length > 0 && (
              <Pressable onPress={() => setBusca('')}>
                <Text style={styles.clearSearch}>✕</Text>
              </Pressable>
            )}
          </View>

          {/* CABEÇALHO DOS CURSOS */}
          <View style={styles.sectionHeader}>
            <View style={styles.sectionHeading}>
              <Text style={styles.sectionTitle}>
                Todas as trilhas
              </Text>

              <Text style={styles.sectionSubtitle}>
                Escolha uma trilha para começar ou continuar.
              </Text>
            </View>

            <Text style={styles.courseCount}>
              {cursosFiltrados.length} cursos
            </Text>
          </View>

          {/* CARREGAMENTO E LISTA */}
          {carregando ? (
            <View style={styles.loading}>
              <ActivityIndicator size="large" color="#8954C8" />

              <Text style={styles.loadingText}>
                Carregando suas trilhas...
              </Text>
            </View>
          ) : cursosFiltrados.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyIcon}>♡</Text>

              <Text style={styles.emptyTitle}>
                {busca.trim()
                  ? 'Nenhuma trilha encontrada'
                  : 'Novidades em breve!'}
              </Text>

              <Text style={styles.emptyText}>
                {busca.trim()
                  ? 'Tente pesquisar usando outro termo.'
                  : 'Ainda não temos trilhas publicadas. Volte em breve!'}
              </Text>

              {busca.trim().length > 0 && (
                <Pressable
                  style={styles.clearButton}
                  onPress={() => setBusca('')}
                >
                  <Text style={styles.clearButtonText}>
                    Limpar pesquisa
                  </Text>
                </Pressable>
              )}
            </View>
          ) : (
            cursosFiltrados.map((curso, index) => (
              <Pressable
                key={curso.id}
                style={styles.courseCard}
                onPress={() => abrirCurso(curso.id)}
              >
                <View style={styles.courseTop}>
                  <View style={styles.courseIcon}>
                    <Text style={styles.iconText}>
                      {iconeCurso(index)}
                    </Text>
                  </View>

                  <View style={styles.courseTopInfo}>
                    <Text style={styles.courseCategory}>
                      {curso.categoria}
                    </Text>

                    <Text style={styles.courseLevel}>
                      Nível: {curso.nivel}
                    </Text>
                  </View>

                  <View style={styles.courseArrow}>
                    <Text style={styles.courseArrowText}>→</Text>
                  </View>
                </View>

                <Text style={styles.courseTitle}>
                  {curso.titulo}
                </Text>

                <Text style={styles.courseDescription}>
                  {curso.descricao}
                </Text>

                <View style={styles.courseDetails}>
                  <Text style={styles.detailText}>
                    ▤ {curso.totalAulas} aulas
                  </Text>

                  {curso.carga_horaria !== null && (
                    <Text style={styles.detailText}>
                      ◷ {curso.carga_horaria} horas
                    </Text>
                  )}
                </View>

                <View style={styles.courseProgressHeader}>
                  <Text style={styles.progressLabel}>
                    Seu progresso
                  </Text>

                  <Text style={styles.progressPercentage}>
                    {curso.percentual}%
                  </Text>
                </View>

                <View style={styles.progressBackground}>
                  <View
                    style={[
                      styles.progressFill,
                      { width: `${curso.percentual}%` },
                    ]}
                  />
                </View>

                <View style={styles.courseBottom}>
                  <Text style={styles.progressDescription}>
                    {curso.aulasConcluidas}/{curso.totalAulas} aulas concluídas
                  </Text>

                  <Text style={styles.accessText}>
                    {curso.percentual === 100
                      ? 'Concluído ✓'
                      : curso.percentual > 0
                      ? 'Continuar →'
                      : 'Começar →'}
                  </Text>
                </View>
              </Pressable>
            ))
          )}

          {/* MENSAGEM FINAL */}
          <View style={styles.footerMessage}>
            <Text style={styles.footerMessageTitle}>
              Aprenda, evolua e conquiste! 💜
            </Text>

            <Text style={styles.footerMessageText}>
              Não existe limite para o que você pode alcançar.
              Cada nova habilidade é uma conquista.
            </Text>
          </View>
        </ScrollView>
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
    paddingHorizontal: 22,
    paddingTop: 27,
    paddingBottom: 35,
  },

  welcome: {
    marginBottom: 20,
  },

  greeting: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#57317D',
  },

  welcomeText: {
    color: '#8954C8',
    fontSize: 16,
    fontWeight: '600',
    marginTop: 7,
  },

  description: {
    color: '#806D91',
    fontSize: 13,
    lineHeight: 21,
    marginTop: 10,
  },

  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 17,
    borderWidth: 1,
    borderColor: '#EBDDFA',
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },

  summaryIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#F0E5FC',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },

  summaryIconText: {
    color: '#8954C8',
    fontSize: 28,
  },

  summaryInfo: {
    flex: 1,
  },

  summaryNumber: {
    color: '#57317D',
    fontSize: 22,
    fontWeight: 'bold',
  },

  summaryLabel: {
    color: '#806D91',
    fontSize: 12,
    marginTop: 2,
  },

  searchContainer: {
    height: 51,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5D6F5',
    borderRadius: 13,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 25,
  },

  searchIcon: {
    color: '#8954C8',
    fontSize: 27,
    marginRight: 9,
  },

  searchInput: {
    flex: 1,
    color: '#57317D',
    fontSize: 13,
    paddingVertical: 0,
  },

  clearSearch: {
    color: '#8954C8',
    fontSize: 18,
    padding: 5,
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 17,
  },

  sectionHeading: {
    flex: 1,
  },

  sectionTitle: {
    color: '#57317D',
    fontSize: 21,
    fontWeight: 'bold',
  },

  sectionSubtitle: {
    color: '#806D91',
    fontSize: 12,
    marginTop: 5,
  },

  courseCount: {
    color: '#8954C8',
    fontSize: 11,
    fontWeight: 'bold',
    marginTop: 5,
  },

  courseCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5D6F5',
    borderRadius: 17,
    padding: 17,
    marginBottom: 15,
  },

  courseTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 13,
  },

  courseIcon: {
    width: 45,
    height: 45,
    borderRadius: 13,
    backgroundColor: '#F0E5FC',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },

  iconText: {
    color: '#8954C8',
    fontSize: 19,
    fontWeight: 'bold',
  },

  courseTopInfo: {
    flex: 1,
    gap: 5,
  },

  courseCategory: {
    color: '#8954C8',
    fontSize: 11,
    fontWeight: 'bold',
  },

  courseLevel: {
    color: '#806D91',
    fontSize: 11,
  },

  courseArrow: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#F0E5FC',
    justifyContent: 'center',
    alignItems: 'center',
  },

  courseArrowText: {
    color: '#8954C8',
    fontSize: 18,
    fontWeight: 'bold',
  },

  courseTitle: {
    color: '#57317D',
    fontSize: 18,
    fontWeight: 'bold',
  },

  courseDescription: {
    color: '#806D91',
    fontSize: 12,
    lineHeight: 19,
    marginTop: 7,
  },

  courseDetails: {
    flexDirection: 'row',
    gap: 18,
    marginTop: 13,
  },

  detailText: {
    color: '#806D91',
    fontSize: 11,
  },

  courseProgressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 18,
    marginBottom: 8,
  },

  progressLabel: {
    color: '#705486',
    fontSize: 12,
    fontWeight: '600',
  },

  progressPercentage: {
    color: '#8954C8',
    fontSize: 12,
    fontWeight: 'bold',
  },

  progressBackground: {
    height: 8,
    backgroundColor: '#EBDDFA',
    borderRadius: 10,
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
    backgroundColor: '#8954C8',
    borderRadius: 10,
  },

  courseBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 11,
  },

  progressDescription: {
    color: '#806D91',
    fontSize: 11,
  },

  accessText: {
    color: '#8954C8',
    fontSize: 12,
    fontWeight: 'bold',
  },

  loading: {
    minHeight: 220,
    justifyContent: 'center',
    alignItems: 'center',
  },

  loadingText: {
    color: '#806D91',
    marginTop: 15,
  },

  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 17,
    padding: 25,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5D6F5',
  },

  emptyIcon: {
    color: '#8954C8',
    fontSize: 35,
    marginBottom: 10,
  },

  emptyTitle: {
    color: '#57317D',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  emptyText: {
    color: '#806D91',
    textAlign: 'center',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 8,
  },

  clearButton: {
    backgroundColor: '#8954C8',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginTop: 16,
  },

  clearButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },

  footerMessage: {
    alignItems: 'center',
    paddingVertical: 30,
    paddingHorizontal: 10,
  },

  footerMessageTitle: {
    color: '#7040A0',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  footerMessageText: {
    color: '#806D91',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 19,
  },
});
