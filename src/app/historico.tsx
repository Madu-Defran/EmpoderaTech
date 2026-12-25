
import { useCallback, useState } from 'react';

import {
  ActivityIndicator,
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

type Historico = {
  id: string;
  pontos: number;
  criado_em: string;
  aulas: {
    titulo: string;
    modulos: {
      titulo: string;
      cursos: {
        titulo: string;
      };
    };
  };
};

export default function HistoricoScreen() {
  const router = useRouter();

  const [atividades, setAtividades] = useState<Historico[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalPontos, setTotalPontos] = useState(0);
  const [notificacoes, setNotificacoes] = useState(0);

  const carregarHistorico = useCallback(async () => {
    try {
      setLoading(true);

      const { data: usuario, error: erroUsuario } =
        await supabase.auth.getUser();

      if (erroUsuario || !usuario.user) {
        router.replace('/login');
        return;
      }

      const { data: notificacoesData } = await supabase
        .from('notificacoes')
        .select('id')
        .eq('usuario_id', usuario.user.id)
        .eq('lida', false);

      setNotificacoes(notificacoesData?.length ?? 0);

      const { data, error } = await supabase
        .from('historico_pontos')
        .select(`
          id,
          pontos,
          criado_em,
          aulas (
            titulo,
            modulos (
              titulo,
              cursos (
                titulo
              )
            )
          )
        `)
        .eq('usuario_id', usuario.user.id)
        .order('criado_em', { ascending: false });

      if (error) {
        throw error;
      }

      const registros = (data ?? []) as unknown as Historico[];

      setAtividades(registros);

      setTotalPontos(
        registros.reduce((total, item) => total + item.pontos, 0)
      );
    } catch (error: any) {
      console.log('Erro ao carregar histórico:', error.message);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useFocusEffect(
    useCallback(() => {
      carregarHistorico();
    }, [carregarHistorico])
  );

  function formatarData(data: string) {
    return new Date(data).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }

  return (
    <NavegacaoApp notificacoesNaoLidas={notificacoes}>
      <View style={styles.container}>
        <StatusBar barStyle="light-content" />

        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <Pressable onPress={() => router.back()}>
            <Text style={styles.voltar}>← Voltar</Text>
          </Pressable>

          <Text style={styles.titulo}>Meu histórico</Text>

          <Text style={styles.subtitulo}>
            Acompanhe suas conquistas e sua evolução no EmpoderaTech.
          </Text>

          <View style={styles.resumo}>
            <Text style={styles.resumoIcone}>⭐</Text>

            <View>
              <Text style={styles.resumoNumero}>
                {totalPontos} pontos
              </Text>

              <Text style={styles.resumoTexto}>
                Pontos conquistados nas aulas
              </Text>
            </View>
          </View>

          <Text style={styles.secaoTitulo}>
            Atividades concluídas
          </Text>

          {loading ? (
            <ActivityIndicator size="large" color="#8955B8" />
          ) : atividades.length === 0 ? (
            <Text style={styles.vazio}>
              Você ainda não possui atividades registradas.
            </Text>
          ) : (
            atividades.map((item) => (
              <View key={item.id} style={styles.card}>
                <View style={styles.cardTopo}>
                  <Text style={styles.check}>✓</Text>

                  <View style={styles.cardConteudo}>
                    <Text style={styles.aula}>
                      {item.aulas?.titulo ?? 'Aula concluída'}
                    </Text>

                    <Text style={styles.modulo}>
                      {item.aulas?.modulos?.titulo ?? 'Módulo'}
                    </Text>

                    <Text style={styles.curso}>
                      {item.aulas?.modulos?.cursos?.titulo ?? 'Curso'}
                    </Text>

                    <Text style={styles.data}>
                      Concluída em {formatarData(item.criado_em)}
                    </Text>
                  </View>
                </View>

                <Text style={styles.pontos}>
                  +{item.pontos} pontos
                </Text>
              </View>
            ))
          )}

          <Pressable
            style={styles.botao}
            onPress={() => router.replace('/home')}
          >
            <Text style={styles.botaoTexto}>
              Voltar ao início
            </Text>
          </Pressable>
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

  content: {
    padding: 22,
    paddingTop: 25,
    paddingBottom: 35,
  },

  voltar: {
    color: '#8955B8',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 25,
  },

  titulo: {
    color: '#482568',
    fontSize: 28,
    fontWeight: 'bold',
  },

  subtitulo: {
    color: '#756780',
    fontSize: 15,
    lineHeight: 22,
    marginTop: 8,
    marginBottom: 24,
  },

  resumo: {
    backgroundColor: '#EDE0FA',
    borderRadius: 18,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 30,
  },

  resumoIcone: {
    fontSize: 35,
    marginRight: 15,
  },

  resumoNumero: {
    color: '#63358A',
    fontSize: 22,
    fontWeight: 'bold',
  },

  resumoTexto: {
    color: '#756780',
    fontSize: 13,
    marginTop: 3,
  },

  secaoTitulo: {
    color: '#482568',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 17,
    marginBottom: 13,
    borderWidth: 1,
    borderColor: '#E9DDF4',
  },

  cardTopo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },

  check: {
    backgroundColor: '#E6F5E9',
    color: '#39834C',
    fontSize: 19,
    fontWeight: 'bold',
    width: 32,
    height: 32,
    textAlign: 'center',
    textAlignVertical: 'center',
    borderRadius: 16,
    overflow: 'hidden',
    marginRight: 12,
  },

  cardConteudo: {
    flex: 1,
  },

  aula: {
    color: '#482568',
    fontSize: 16,
    fontWeight: 'bold',
  },

  modulo: {
    color: '#756780',
    fontSize: 13,
    marginTop: 5,
  },

  curso: {
    color: '#8955B8',
    fontSize: 13,
    marginTop: 3,
  },

  data: {
    color: '#99909F',
    fontSize: 12,
    marginTop: 9,
  },

  pontos: {
    color: '#39834C',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'right',
    marginTop: 12,
  },

  vazio: {
    color: '#756780',
    fontSize: 15,
    textAlign: 'center',
    marginTop: 20,
  },

  botao: {
    backgroundColor: '#8955B8',
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 25,
  },

  botaoTexto: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
