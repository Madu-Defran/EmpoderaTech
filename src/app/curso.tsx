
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

type Modulo = {
  id: string;
  titulo: string;
  descricao: string | null;
  ordem: number;
};

type Curso = {
  id: string;
  titulo: string;
  descricao: string;
  categoria: string;
  nivel: string;
  carga_horaria: number | null;
};

export default function CursoScreen() {
  const router = useRouter();

  const { id } = useLocalSearchParams<{ id: string }>();

  const [curso, setCurso] = useState<Curso | null>(null);
  const [modulos, setModulos] = useState<Modulo[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [notificacoes, setNotificacoes] = useState(0);

  useEffect(() => {
    carregarCurso();
    carregarNotificacoes();
  }, [id]);

  async function carregarCurso() {
    if (!id) {
      setCarregando(false);
      Alert.alert('Atenção', 'Curso não identificado.');
      router.back();
      return;
    }

    try {
      setCarregando(true);

      const { data: dadosCurso, error: erroCurso } =
        await supabase
          .from('cursos')
          .select('*')
          .eq('id', id)
          .eq('publicado', true)
          .single();

      if (erroCurso) {
        throw erroCurso;
      }

      setCurso(dadosCurso);

      const { data: dadosModulos, error: erroModulos } =
        await supabase
          .from('modulos')
          .select('id, titulo, descricao, ordem')
          .eq('curso_id', id)
          .order('ordem', { ascending: true });

      if (erroModulos) {
        throw erroModulos;
      }

      setModulos(dadosModulos ?? []);

    } catch (erro) {
      console.error('Erro ao carregar curso:', erro);

      Alert.alert(
        'Erro',
        'Não foi possível carregar os dados deste curso.'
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

  return (
    <NavegacaoApp notificacoesNaoLidas={notificacoes}>
      <View style={styles.container}>
        <StatusBar barStyle="light-content" />

        {carregando ? (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color="#8954C8" />

            <Text style={styles.loadingText}>
              Carregando curso...
            </Text>
          </View>
        ) : !curso ? (
          <View style={styles.loading}>
            <Text style={styles.loadingText}>
              Curso não encontrado.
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

            <View style={styles.cursoHeader}>
              <Text style={styles.category}>
                {curso.categoria}
              </Text>

              <Text style={styles.title}>
                {curso.titulo}
              </Text>

              <Text style={styles.description}>
                {curso.descricao}
              </Text>

              <View style={styles.infoRow}>
                <Text style={styles.tag}>
                  {curso.nivel}
                </Text>

                {curso.carga_horaria !== null && (
                  <Text style={styles.tag}>
                    {curso.carga_horaria} horas
                  </Text>
                )}
              </View>
            </View>

            <Text style={styles.sectionTitle}>
              Conteúdo do curso
            </Text>

            <Text style={styles.moduleCount}>
              {modulos.length} módulos disponíveis
            </Text>

            {modulos.length === 0 ? (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyText}>
                  Este curso ainda não possui módulos cadastrados.
                </Text>
              </View>
            ) : (
              modulos.map((modulo) => (
                <Pressable
                  key={modulo.id}
                  style={styles.moduleCard}
                  onPress={() =>
                    router.push({
                      pathname: '/modulo',
                      params: { id: modulo.id },
                    })
                  }
                >
                  <View style={styles.moduleNumber}>
                    <Text style={styles.numberText}>
                      {modulo.ordem}
                    </Text>
                  </View>

                  <View style={styles.moduleContent}>
                    <Text style={styles.moduleTitle}>
                      {modulo.titulo}
                    </Text>

                    <Text style={styles.moduleDescription}>
                      {modulo.descricao ?? ''}
                    </Text>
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

  cursoHeader: {
    backgroundColor: '#EBDDFA',
    borderRadius: 20,
    padding: 22,
    marginTop: 28,
    marginBottom: 30,
  },

  category: {
    color: '#8954C8',
    fontWeight: 'bold',
    fontSize: 13,
    marginBottom: 12,
  },

  title: {
    color: '#57317D',
    fontSize: 25,
    fontWeight: 'bold',
  },

  description: {
    color: '#705486',
    fontSize: 14,
    lineHeight: 22,
    marginTop: 12,
  },

  infoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 18,
  },

  tag: {
    backgroundColor: '#FFFFFF',
    color: '#8954C8',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 9,
    fontSize: 12,
    fontWeight: '600',
  },

  sectionTitle: {
    color: '#57317D',
    fontSize: 21,
    fontWeight: 'bold',
  },

  moduleCount: {
    color: '#806D91',
    fontSize: 13,
    marginTop: 6,
    marginBottom: 18,
  },

  moduleCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5D6F5',
    borderRadius: 15,
    padding: 16,
    marginBottom: 13,
    flexDirection: 'row',
    alignItems: 'center',
  },

  moduleNumber: {
    width: 42,
    height: 42,
    backgroundColor: '#F0E5FC',
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },

  numberText: {
    color: '#8954C8',
    fontSize: 17,
    fontWeight: 'bold',
  },

  moduleContent: {
    flex: 1,
  },

  moduleTitle: {
    color: '#57317D',
    fontWeight: 'bold',
    fontSize: 15,
  },

  moduleDescription: {
    color: '#806D91',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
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
  },
});
