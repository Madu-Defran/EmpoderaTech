
import { useCallback, useState } from 'react';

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

type Conquista = {
  id: string;
  codigo: string;
  titulo: string;
  descricao: string;
  icone: string;
  desbloqueada: boolean;
  desbloqueada_em: string | null;
};

export default function PerfilScreen() {
  const router = useRouter();

  const [nome, setNome] = useState('Estudante');
  const [email, setEmail] = useState('');
  const [totalCursos, setTotalCursos] = useState(0);
  const [totalAulas, setTotalAulas] = useState(0);
  const [aulasConcluidas, setAulasConcluidas] = useState(0);
  const [pontos, setPontos] = useState(0);
  const [conquistas, setConquistas] = useState<Conquista[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [notificacoesNaoLidas, setNotificacoesNaoLidas] = useState(0);

  const percentual =
    totalAulas > 0
      ? Math.round((aulasConcluidas / totalAulas) * 100)
      : 0;

  const nivel =
    pontos >= 500 ? 5 :
    pontos >= 300 ? 4 :
    pontos >= 200 ? 3 :
    pontos >= 100 ? 2 : 1;

  const nomesNiveis = [
    'Iniciante',
    'Aprendiz',
    'Exploradora',
    'Desenvolvedora',
    'Especialista',
  ];

  const pontosProximoNivel =
    nivel === 1 ? 100 :
    nivel === 2 ? 200 :
    nivel === 3 ? 300 :
    nivel === 4 ? 500 : 500;

  const pontosNivelAnterior =
    nivel === 1 ? 0 :
    nivel === 2 ? 100 :
    nivel === 3 ? 200 :
    nivel === 4 ? 300 : 500;

  const progressoNivel =
    nivel === 5
      ? 100
      : Math.min(
          100,
          Math.round(
            ((pontos - pontosNivelAnterior) /
              (pontosProximoNivel - pontosNivelAnterior)) * 100
          )
        );

  const totalConquistas = conquistas.filter(
    (conquista) => conquista.desbloqueada
  ).length;

  useFocusEffect(
    useCallback(() => {
      carregarPerfil();
    }, [])
  );

  async function carregarPerfil() {
    setCarregando(true);

    try {
      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user) {
        router.replace('/login');
        return;
      }

      const usuario = data.user;

      setNome(
        usuario.user_metadata?.nome
          ? String(usuario.user_metadata.nome).split(' ')[0]
          : 'Estudante'
      );

      setEmail(usuario.email ?? '');

      // NOTIFICAÇÕES NÃO LIDAS
      const { count, error: erroNotificacoes } = await supabase
        .from('notificacoes')
        .select('id', { count: 'exact', head: true })
        .eq('usuario_id', usuario.id)
        .eq('lida', false);

      if (erroNotificacoes) {
        console.log('Erro nas notificações:', erroNotificacoes.message);
      } else {
        setNotificacoesNaoLidas(count ?? 0);
      }

      // PONTUAÇÃO
      const { data: pontuacao, error: erroPontos } =
        await supabase
          .from('pontuacao_usuarios')
          .select('pontos')
          .eq('usuario_id', usuario.id)
          .maybeSingle();

      if (erroPontos) throw erroPontos;

      setPontos(pontuacao?.pontos ?? 0);

      // CONQUISTAS
      const { data: listaConquistas, error: erroConquistas } =
        await supabase
          .from('conquistas')
          .select('id, codigo, titulo, descricao, icone')
          .order('criado_em');

      if (erroConquistas) throw erroConquistas;

      const { data: conquistasDesbloqueadas, error: erroDesbloqueadas } =
        await supabase
          .from('conquistas_usuarios')
          .select('conquista_id, desbloqueada_em')
          .eq('usuario_id', usuario.id);

      if (erroDesbloqueadas) throw erroDesbloqueadas;

      const listaDesbloqueadas = conquistasDesbloqueadas ?? [];

      const conquistasFormatadas: Conquista[] =
        (listaConquistas ?? []).map((conquista) => {
          const desbloqueada = listaDesbloqueadas.find(
            (item) => item.conquista_id === conquista.id
          );

          return {
            ...conquista,
            desbloqueada: !!desbloqueada,
            desbloqueada_em: desbloqueada?.desbloqueada_em ?? null,
          };
        });

      setConquistas(conquistasFormatadas);

      // CURSOS PUBLICADOS
      const { data: cursos, error: erroCursos } =
        await supabase
          .from('cursos')
          .select('id')
          .eq('publicado', true);

      if (erroCursos) throw erroCursos;

      const listaCursos = cursos ?? [];
      setTotalCursos(listaCursos.length);

      let quantidadeAulas = 0;
      let quantidadeConcluidas = 0;

      if (listaCursos.length > 0) {
        const { data: modulos, error: erroModulos } =
          await supabase
            .from('modulos')
            .select('id')
            .in(
              'curso_id',
              listaCursos.map((curso) => curso.id)
            );

        if (erroModulos) throw erroModulos;

        const listaModulos = modulos ?? [];

        if (listaModulos.length > 0) {
          const { data: aulas, error: erroAulas } =
            await supabase
              .from('aulas')
              .select('id')
              .in(
                'modulo_id',
                listaModulos.map((modulo) => modulo.id)
              );

          if (erroAulas) throw erroAulas;

          const listaAulas = aulas ?? [];
          quantidadeAulas = listaAulas.length;

          if (listaAulas.length > 0) {
            const { data: progresso, error: erroProgresso } =
              await supabase
                .from('progresso_aulas')
                .select('aula_id')
                .eq('usuario_id', usuario.id)
                .eq('concluida', true)
                .in(
                  'aula_id',
                  listaAulas.map((aula) => aula.id)
                );

            if (erroProgresso) throw erroProgresso;

            quantidadeConcluidas = (progresso ?? []).length;
          }
        }
      }

      setTotalAulas(quantidadeAulas);
      setAulasConcluidas(quantidadeConcluidas);

    } catch (erro) {
      console.error('Erro ao carregar perfil:', erro);

      Alert.alert(
        'Atenção',
        'Não foi possível carregar os dados do seu perfil.'
      );
    } finally {
      setCarregando(false);
    }
  }

  function voltarAoInicio() {
    router.replace('/home');
  }

  return (
    <NavegacaoApp notificacoesNaoLidas={notificacoesNaoLidas}>
      <View style={styles.container}>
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
                Carregando seu perfil...
              </Text>
            </View>
          ) : (
            <>
              {/* IDENTIFICAÇÃO DO USUÁRIO */}
              <View style={styles.header}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>
                    {nome.charAt(0).toUpperCase()}
                  </Text>
                </View>

                <Text style={styles.title}>Meu Perfil</Text>
                <Text style={styles.name}>{nome}</Text>
                <Text style={styles.email}>{email}</Text>
              </View>

              {/* MINHA JORNADA */}
              <Text style={styles.sectionTitle}>
                Minha jornada
              </Text>

              <View style={styles.statsContainer}>
                <View style={styles.statCard}>
                  <Text style={styles.statNumber}>
                    {totalCursos}
                  </Text>
                  <Text style={styles.statLabel}>
                    Cursos disponíveis
                  </Text>
                </View>

                <View style={styles.statCard}>
                  <Text style={styles.statNumber}>
                    {aulasConcluidas}
                  </Text>
                  <Text style={styles.statLabel}>
                    Aulas concluídas
                  </Text>
                </View>
              </View>

              {/* PROGRESSO GERAL */}
              <View style={styles.progressCard}>
                <Text style={styles.progressTitle}>
                  Meu progresso geral
                </Text>

                <Text style={styles.percentage}>
                  {percentual}%
                </Text>

                <View style={styles.progressBackground}>
                  <View
                    style={[
                      styles.progressFill,
                      { width: `${percentual}%` },
                    ]}
                  />
                </View>

                <Text style={styles.progressDescription}>
                  {aulasConcluidas} de {totalAulas} aulas concluídas
                </Text>
              </View>

              {/* GAMIFICAÇÃO */}
              <Text style={styles.sectionTitle}>
                Minha gamificação ✨
              </Text>

              <View style={styles.pointsCard}>
                <Text style={styles.pointsEmoji}>⭐</Text>

                <Text style={styles.pointsLabel}>
                  Minha pontuação
                </Text>

                <Text style={styles.pointsNumber}>
                  {pontos}
                </Text>

                <Text style={styles.pointsDescription}>
                  pontos acumulados
                </Text>

                <View style={styles.pointsDivider} />

                <Text style={styles.levelLabel}>
                  Nível {nivel}
                </Text>

                <Text style={styles.levelName}>
                  {nomesNiveis[nivel - 1]}
                </Text>

                <View style={styles.levelProgressBackground}>
                  <View
                    style={[
                      styles.levelProgressFill,
                      { width: `${progressoNivel}%` },
                    ]}
                  />
                </View>

                <Text style={styles.levelDescription}>
                  {nivel === 5
                    ? 'Você alcançou o nível máximo!'
                    : `Faltam ${pontosProximoNivel - pontos} pontos para o próximo nível.`}
                </Text>

                <Text style={styles.pointsTip}>
                  Cada aula concluída vale 10 pontos. Continue aprendendo!
                </Text>
              </View>

              {/* HISTÓRICO */}
              <Pressable
                style={styles.historyButton}
                onPress={() => router.push('/historico')}
              >
                <Text style={styles.historyButtonEmoji}>📅</Text>

                <View style={styles.historyButtonInfo}>
                  <Text style={styles.historyButtonTitle}>
                    Meu histórico
                  </Text>

                  <Text style={styles.historyButtonDescription}>
                    Veja suas aulas concluídas e pontos recebidos.
                  </Text>
                </View>

                <Text style={styles.historyArrow}>›</Text>
              </Pressable>

              {/* CONQUISTAS */}
              <Text style={styles.sectionTitle}>
                Minhas conquistas 🏆
              </Text>

              <View style={styles.achievementSummary}>
                <Text style={styles.achievementSummaryText}>
                  {totalConquistas} de {conquistas.length} medalhas conquistadas
                </Text>
              </View>

              {conquistas.map((conquista) => (
                <View
                  key={conquista.id}
                  style={[
                    styles.achievementCard,
                    !conquista.desbloqueada && styles.achievementLocked,
                  ]}
                >
                  <View
                    style={[
                      styles.achievementIcon,
                      !conquista.desbloqueada && styles.achievementIconLocked,
                    ]}
                  >
                    <Text
                      style={[
                        styles.achievementEmoji,
                        !conquista.desbloqueada && styles.achievementEmojiLocked,
                      ]}
                    >
                      {conquista.desbloqueada ? conquista.icone : '🔒'}
                    </Text>
                  </View>

                  <View style={styles.achievementInfo}>
                    <Text style={styles.achievementTitle}>
                      {conquista.titulo}
                    </Text>

                    <Text style={styles.achievementDescription}>
                      {conquista.descricao}
                    </Text>

                    <Text
                      style={[
                        styles.achievementStatus,
                        conquista.desbloqueada
                          ? styles.unlockedText
                          : styles.lockedText,
                      ]}
                    >
                      {conquista.desbloqueada
                        ? '✓ Conquistada'
                        : 'Ainda não desbloqueada'}
                    </Text>
                  </View>
                </View>
              ))}

              {conquistas.length === 0 && (
                <Text style={styles.emptyAchievements}>
                  Nenhuma conquista cadastrada ainda.
                </Text>
              )}

              {/* MENSAGEM FINAL */}
              <View style={styles.messageCard}>
                <Text style={styles.messageTitle}>
                  Continue assim! 💜
                </Text>

                <Text style={styles.messageText}>
                  Cada aula concluída é mais um passo na sua jornada
                  de aprendizagem. Acredite no seu potencial e continue
                  descobrindo o mundo da tecnologia!
                </Text>
              </View>

              <Pressable
                style={styles.homeButton}
                onPress={voltarAoInicio}
              >
                <Text style={styles.homeButtonText}>
                  Voltar ao início
                </Text>
              </Pressable>
            </>
          )}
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
    paddingHorizontal: 24,
    paddingTop: 30,
    paddingBottom: 30,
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

  header: {
    backgroundColor: '#EBDDFA',
    borderRadius: 22,
    padding: 25,
    alignItems: 'center',
    marginBottom: 30,
  },

  avatar: {
    width: 75,
    height: 75,
    borderRadius: 40,
    backgroundColor: '#8954C8',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },

  avatarText: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: 'bold',
  },

  title: {
    color: '#8954C8',
    fontSize: 14,
    fontWeight: '600',
  },

  name: {
    color: '#57317D',
    fontSize: 25,
    fontWeight: 'bold',
    marginTop: 7,
  },

  email: {
    color: '#806D91',
    fontSize: 13,
    marginTop: 7,
  },

  sectionTitle: {
    color: '#57317D',
    fontSize: 21,
    fontWeight: 'bold',
    marginBottom: 15,
  },

  statsContainer: {
    flexDirection: 'row',
    marginBottom: 18,
  },

  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5D6F5',
    borderRadius: 17,
    padding: 18,
    alignItems: 'center',
    marginHorizontal: 6,
  },

  statNumber: {
    color: '#8954C8',
    fontSize: 27,
    fontWeight: 'bold',
  },

  statLabel: {
    color: '#806D91',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 7,
  },

  progressCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5D6F5',
    borderRadius: 17,
    padding: 20,
    marginBottom: 25,
  },

  progressTitle: {
    color: '#57317D',
    fontSize: 16,
    fontWeight: 'bold',
  },

  percentage: {
    color: '#8954C8',
    fontSize: 34,
    fontWeight: 'bold',
    marginTop: 15,
    marginBottom: 12,
  },

  progressBackground: {
    height: 11,
    backgroundColor: '#EBDDFA',
    borderRadius: 10,
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
    backgroundColor: '#8954C8',
    borderRadius: 10,
  },

  progressDescription: {
    color: '#806D91',
    fontSize: 12,
    marginTop: 10,
  },

  pointsCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCC5F2',
    borderRadius: 20,
    padding: 22,
    alignItems: 'center',
    marginBottom: 25,
  },

  pointsEmoji: {
    fontSize: 35,
    marginBottom: 8,
  },

  pointsLabel: {
    color: '#806D91',
    fontSize: 14,
  },

  pointsNumber: {
    color: '#8954C8',
    fontSize: 42,
    fontWeight: 'bold',
    marginTop: 5,
  },

  pointsDescription: {
    color: '#806D91',
    fontSize: 12,
  },

  pointsDivider: {
    height: 1,
    backgroundColor: '#EBDDFA',
    width: '100%',
    marginVertical: 20,
  },

  levelLabel: {
    color: '#806D91',
    fontSize: 13,
  },

  levelName: {
    color: '#57317D',
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 5,
    marginBottom: 15,
  },

  levelProgressBackground: {
    height: 12,
    width: '100%',
    backgroundColor: '#EBDDFA',
    borderRadius: 10,
    overflow: 'hidden',
  },

  levelProgressFill: {
    height: '100%',
    backgroundColor: '#8954C8',
    borderRadius: 10,
  },

  levelDescription: {
    color: '#806D91',
    fontSize: 12,
    marginTop: 10,
    textAlign: 'center',
  },

  pointsTip: {
    color: '#705486',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 18,
    lineHeight: 19,
  },

  historyButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCC5F2',
    borderRadius: 17,
    padding: 17,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 25,
  },

  historyButtonEmoji: {
    fontSize: 28,
    marginRight: 14,
  },

  historyButtonInfo: {
    flex: 1,
  },

  historyButtonTitle: {
    color: '#57317D',
    fontSize: 16,
    fontWeight: 'bold',
  },

  historyButtonDescription: {
    color: '#806D91',
    fontSize: 12,
    marginTop: 5,
  },

  historyArrow: {
    color: '#8954C8',
    fontSize: 28,
    fontWeight: 'bold',
  },

  achievementSummary: {
    backgroundColor: '#EBDDFA',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
  },

  achievementSummaryText: {
    color: '#57317D',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  achievementCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCC5F2',
    borderRadius: 16,
    padding: 15,
    marginBottom: 12,
  },

  achievementLocked: {
    borderColor: '#E9E2EF',
    backgroundColor: '#F4F0F7',
  },

  achievementIcon: {
    width: 58,
    height: 58,
    borderRadius: 16,
    backgroundColor: '#EBDDFA',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },

  achievementIconLocked: {
    backgroundColor: '#EAE6ED',
  },

  achievementEmoji: {
    fontSize: 29,
  },

  achievementEmojiLocked: {
    opacity: 0.55,
  },

  achievementInfo: {
    flex: 1,
  },

  achievementTitle: {
    color: '#57317D',
    fontSize: 15,
    fontWeight: 'bold',
  },

  achievementDescription: {
    color: '#806D91',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4,
  },

  achievementStatus: {
    fontSize: 11,
    fontWeight: 'bold',
    marginTop: 7,
  },

  unlockedText: {
    color: '#6D9B71',
  },

  lockedText: {
    color: '#96899F',
  },

  emptyAchievements: {
    color: '#806D91',
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 20,
  },

  messageCard: {
    backgroundColor: '#EBDDFA',
    borderRadius: 17,
    padding: 20,
    marginTop: 15,
    marginBottom: 25,
  },

  messageTitle: {
    color: '#57317D',
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 10,
  },

  messageText: {
    color: '#705486',
    fontSize: 13,
    lineHeight: 21,
  },

  homeButton: {
    backgroundColor: '#8954C8',
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
  },

  homeButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },
});
