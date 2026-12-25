
import { useCallback, useRef, useState } from 'react';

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

export default function HomeScreen() {
  const router = useRouter();

  // Evita registrar vários acessos ao voltar para a Home na mesma sessão.
  const acessoRegistrado = useRef(false);

  const [nome, setNome] = useState('');
  const [cursos, setCursos] = useState<Curso[]>([]);
  const [carregando, setCarregando] = useState(true);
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

      const nomeUsuario = data.user.user_metadata?.nome;

      const nomeCompleto =
        typeof nomeUsuario === 'string' && nomeUsuario.trim().length > 0
          ? nomeUsuario.trim()
          : typeof data.user.user_metadata?.full_name === 'string'
            ? data.user.user_metadata.full_name
            : 'Estudante';

      setNome(nomeCompleto.split(' ')[0]);

      // REGISTRO AUTOMÁTICO DE ACESSO
      if (!acessoRegistrado.current) {
        acessoRegistrado.current = true;

        const { error: erroRegistro } = await supabase
          .from('registros_acesso')
          .insert({
            usuario_id: usuarioId,
            nome: nomeCompleto,
          });

        if (erroRegistro) {
          console.error(
            'Erro ao registrar acesso:',
            erroRegistro.message
          );
        } else {
          console.log('Acesso registrado com sucesso!');
        }
      }

      // NOTIFICAÇÕES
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

      // CURSOS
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

      // PROGRESSO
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

      // PROGRESSO DE CADA CURSO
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
      console.error('Erro ao carregar dados:', erro);

      Alert.alert(
        'Atenção',
        'Não foi possível carregar os cursos e seu progresso. Verifique sua conexão e tente novamente.'
      );
    } finally {
      setCarregando(false);
    }
  }

  // ABRIR A PÁGINA DE TRILHAS
  function abrirTrilhas() {
    router.push('/trilhas');
  }

  // ABRIR A PÁGINA SOBRE
  function abrirSobre() {
    router.push('/sobre');
  }

  const totalCursos = cursos.length;

  const totalAulas = cursos.reduce(
    (total, curso) => total + curso.totalAulas,
    0
  );

  const aulasConcluidas = cursos.reduce(
    (total, curso) => total + curso.aulasConcluidas,
    0
  );

  const progressoGeral =
    totalAulas > 0
      ? Math.round((aulasConcluidas / totalAulas) * 100)
      : 0;

  function iconeCurso(index: number) {
    const icones = ['⌘', '</>', 'Py'];
    return icones[index % icones.length];
  }

  return (
    <NavegacaoApp notificacoesNaoLidas={notificacoesNaoLidas}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {carregando ? (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color="#8954C8" />
            <Text style={styles.loadingText}>
              Preparando seu espaço...
            </Text>
          </View>
        ) : (
          <>
            {/* BOAS-VINDAS */}
            <View style={styles.welcome}>
              <Text style={styles.greeting}>
                Olá, {nome}! 💜
              </Text>

              <Text style={styles.welcomeText}>
                Que bom ter você de volta!
              </Text>

              <Text style={styles.description}>
                Seu próximo passo no mundo da tecnologia começa aqui.
                Continue aprendendo e descubra tudo o que você é capaz
                de conquistar.
              </Text>
            </View>

            {/* RESUMO DO APRENDIZADO */}
            <View style={styles.statsCard}>
              <Text style={styles.statsTitle}>
                Seu aprendizado
              </Text>

              <View style={styles.statsRow}>
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>
                    {totalCursos}
                  </Text>
                  <Text style={styles.statLabel}>
                    Cursos
                  </Text>
                </View>

                <View style={styles.statDivider} />

                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>
                    {aulasConcluidas}
                  </Text>
                  <Text style={styles.statLabel}>
                    Aulas concluídas
                  </Text>
                </View>

                <View style={styles.statDivider} />

                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>
                    {progressoGeral}%
                  </Text>
                  <Text style={styles.statLabel}>
                    Progresso geral
                  </Text>
                </View>
              </View>

              <View style={styles.generalProgressBackground}>
                <View
                  style={[
                    styles.generalProgressFill,
                    { width: `${progressoGeral}%` },
                  ]}
                />
              </View>
            </View>

            {/* BANNER SOBRE O PROJETO */}
            <Pressable
              style={styles.aboutBanner}
              onPress={abrirSobre}
            >
              <View style={styles.aboutIcon}>
                <Text style={styles.aboutIconText}>♡</Text>
              </View>

              <View style={styles.aboutContent}>
                <Text style={styles.aboutSmallTitle}>
                  CONHEÇA O PROJETO
                </Text>

                <Text style={styles.aboutTitle}>
                  Mais do que aprender tecnologia!
                </Text>

                <Text style={styles.aboutDescription}>
                  Descubra a história e o propósito por trás do EmpoderaTech.
                </Text>

                <Text style={styles.aboutLink}>
                  Conheça nossa história →
                </Text>
              </View>
            </Pressable>

            {/* BANNER PRINCIPAL - TRILHAS */}
            <View style={styles.banner}>
              <View style={styles.bannerDecoration}>
                <Text style={styles.bannerSymbol}>✦</Text>
              </View>

              <Text style={styles.bannerSmallTitle}>
                EMPODERATECH
              </Text>

              <Text style={styles.bannerTitle}>
                A tecnologia também é lugar de mulher!
              </Text>

              <Text style={styles.bannerDescription}>
                Aprenda no seu ritmo, desenvolva suas habilidades
                e construa seu futuro.
              </Text>

              <Pressable
                style={styles.bannerButton}
                onPress={abrirTrilhas}
              >
                <Text style={styles.bannerButtonText}>
                  Explorar trilhas →
                </Text>
              </Pressable>
            </View>

            {/* TRILHAS RESUMIDAS */}
            <View>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionHeading}>
                  <Text style={styles.sectionTitle}>
                    Trilhas em destaque
                  </Text>

                  <Text style={styles.sectionSubtitle}>
                    Escolha por onde começar sua jornada.
                  </Text>
                </View>

                <Text style={styles.courseCount}>
                  {totalCursos} cursos
                </Text>
              </View>

              {cursos.length === 0 ? (
                <View style={styles.emptyCard}>
                  <Text style={styles.emptyTitle}>
                    Novidades em breve!
                  </Text>
                  <Text style={styles.emptyText}>
                    Ainda não temos cursos publicados.
                  </Text>
                </View>
              ) : (
                cursos.slice(0, 3).map((curso, index) => (
                  <Pressable
                    key={curso.id}
                    style={styles.courseCard}
                    onPress={() =>
                      router.push({
                        pathname: '/curso',
                        params: { id: curso.id },
                      })
                    }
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
                          {curso.nivel}
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.courseTitle}>
                      {curso.titulo}
                    </Text>

                    <Text
                      style={styles.courseDescription}
                      numberOfLines={2}
                    >
                      {curso.descricao}
                    </Text>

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
                        {curso.aulasConcluidas}/{curso.totalAulas} aulas
                      </Text>

                      <Text style={styles.accessText}>
                        Acessar curso →
                      </Text>
                    </View>
                  </Pressable>
                ))
              )}

              {cursos.length > 3 && (
                <Text style={styles.moreCourses}>
                  Existem mais cursos disponíveis na plataforma.
                </Text>
              )}

              <Pressable
                style={styles.allCoursesButton}
                onPress={abrirTrilhas}
              >
                <Text style={styles.allCoursesButtonText}>
                  Ver todas as trilhas
                </Text>
                <Text style={styles.allCoursesArrow}>→</Text>
              </Pressable>
            </View>

            {/* FRASE FINAL */}
            <View style={styles.footerMessage}>
              <Text style={styles.footerMessageTitle}>
                Você pertence à tecnologia! 💜
              </Text>

              <Text style={styles.footerMessageText}>
                Cada aula é mais um passo em direção aos seus sonhos.
              </Text>
            </View>
          </>
        )}
      </ScrollView>
    </NavegacaoApp>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },

  content: {
    paddingHorizontal: 22,
    paddingTop: 27,
    paddingBottom: 35,
  },

  loading: {
    flex: 1,
    minHeight: 350,
    justifyContent: 'center',
    alignItems: 'center',
  },

  loadingText: {
    color: '#806D91',
    marginTop: 15,
  },

  welcome: {
    marginBottom: 22,
  },

  greeting: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#57317D',
  },

  welcomeText: {
    color: '#8954C8',
    fontSize: 17,
    fontWeight: '600',
    marginTop: 7,
  },

  description: {
    color: '#806D91',
    fontSize: 14,
    lineHeight: 22,
    marginTop: 10,
  },

  statsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#EBDDFA',
  },

  statsTitle: {
    color: '#57317D',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 18,
  },

  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  statItem: {
    flex: 1,
    alignItems: 'center',
  },

  statNumber: {
    color: '#8954C8',
    fontSize: 23,
    fontWeight: 'bold',
  },

  statLabel: {
    color: '#806D91',
    fontSize: 10,
    textAlign: 'center',
    marginTop: 5,
  },

  statDivider: {
    width: 1,
    height: 38,
    backgroundColor: '#EBDDFA',
  },

  generalProgressBackground: {
    height: 8,
    backgroundColor: '#EBDDFA',
    borderRadius: 10,
    overflow: 'hidden',
    marginTop: 18,
  },

  generalProgressFill: {
    height: '100%',
    backgroundColor: '#8954C8',
    borderRadius: 10,
  },

  /* BANNER PRINCIPAL - TRILHAS */
  banner: {
    backgroundColor: '#7040A0',
    borderRadius: 20,
    padding: 22,
    marginBottom: 28,
    overflow: 'hidden',
  },

  bannerDecoration: {
    position: 'absolute',
    right: 18,
    top: 8,
  },

  bannerSymbol: {
    color: '#B995DD',
    fontSize: 65,
    opacity: 0.65,
  },

  bannerSmallTitle: {
    color: '#EBDDFA',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 2,
    marginBottom: 10,
  },

  bannerTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    lineHeight: 29,
    fontWeight: 'bold',
    maxWidth: '85%',
  },

  bannerDescription: {
    color: '#F0E5FC',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 10,
    maxWidth: '90%',
  },

  bannerButton: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderRadius: 11,
    paddingHorizontal: 16,
    paddingVertical: 11,
    marginTop: 18,
  },

  bannerButtonText: {
    color: '#7040A0',
    fontSize: 13,
    fontWeight: 'bold',
  },

  /* BANNER SOBRE O PROJETO */
  aboutBanner: {
    backgroundColor: '#8954C8',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#7742B5',
    padding: 20,
    marginBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },

  aboutIcon: {
    width: 55,
    height: 55,
    borderRadius: 16,
    backgroundColor: '#A879D8',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },

  aboutIconText: {
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: 'bold',
  },

  aboutContent: {
    flex: 1,
  },

  aboutSmallTitle: {
    color: '#EBDDFA',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 5,
  },

  aboutTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
  },

  aboutDescription: {
    color: '#F4ECFC',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
  },

  aboutLink: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 10,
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
    marginBottom: 14,
  },

  courseTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },

  courseIcon: {
    width: 43,
    height: 43,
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
    gap: 4,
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

  courseTitle: {
    color: '#57317D',
    fontSize: 17,
    fontWeight: 'bold',
  },

  courseDescription: {
    color: '#806D91',
    fontSize: 12,
    lineHeight: 19,
    marginTop: 6,
  },

  courseProgressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 17,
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
    marginTop: 10,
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

  moreCourses: {
    color: '#806D91',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 3,
    marginBottom: 12,
  },

  allCoursesButton: {
    backgroundColor: '#8954C8',
    borderRadius: 13,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 5,
  },

  allCoursesButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },

  allCoursesArrow: {
    color: '#FFFFFF',
    fontSize: 18,
    marginLeft: 9,
  },

  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 17,
    padding: 22,
    alignItems: 'center',
  },

  emptyTitle: {
    color: '#57317D',
    fontSize: 16,
    fontWeight: 'bold',
  },

  emptyText: {
    color: '#806D91',
    textAlign: 'center',
    fontSize: 13,
    marginTop: 8,
  },

  footerMessage: {
    alignItems: 'center',
    paddingVertical: 28,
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
