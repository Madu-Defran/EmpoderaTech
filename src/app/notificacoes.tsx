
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

type Notificacao = {
  id: string;
  titulo: string;
  mensagem: string;
  tipo: string;
  lida: boolean;
  criado_em: string;
};

export default function NotificacoesScreen() {
  const router = useRouter();

  const [notificacoes, setNotificacoes] = useState<Notificacao[]>([]);
  const [loading, setLoading] = useState(true);

  const carregarNotificacoes = useCallback(async () => {
    try {
      setLoading(true);

      const { data: usuario, error: erroUsuario } =
        await supabase.auth.getUser();

      if (erroUsuario || !usuario.user) {
        router.replace('/login');
        return;
      }

      const { data, error } = await supabase
        .from('notificacoes')
        .select('id, titulo, mensagem, tipo, lida, criado_em')
        .eq('usuario_id', usuario.user.id)
        .order('criado_em', { ascending: false });

      if (error) {
        throw error;
      }

      setNotificacoes((data ?? []) as Notificacao[]);
    } catch (error: any) {
      console.log('Erro ao carregar notificações:', error.message);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useFocusEffect(
    useCallback(() => {
      carregarNotificacoes();
    }, [carregarNotificacoes])
  );

  async function marcarComoLida(id: string) {
    const { error } = await supabase
      .from('notificacoes')
      .update({ lida: true })
      .eq('id', id);

    if (error) {
      console.log('Erro ao atualizar notificação:', error.message);
      return;
    }

    setNotificacoes((anteriores) =>
      anteriores.map((item) =>
        item.id === id ? { ...item, lida: true } : item
      )
    );
  }

  function formatarData(data: string) {
    return new Date(data).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  const naoLidas = notificacoes.filter((item) => !item.lida).length;

  return (
    <NavegacaoApp notificacoesNaoLidas={naoLidas}>
      <View style={styles.container}>
        <StatusBar barStyle="light-content" />

        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <Pressable onPress={() => router.back()}>
            <Text style={styles.voltar}>← Voltar</Text>
          </Pressable>

          <Text style={styles.titulo}>Notificações 🔔</Text>

          <Text style={styles.subtitulo}>
            Acompanhe suas novidades e conquistas no EmpoderaTech.
          </Text>

          <View style={styles.resumo}>
            <Text style={styles.resumoNumero}>{naoLidas}</Text>

            <Text style={styles.resumoTexto}>
              {naoLidas === 1
                ? 'notificação não lida'
                : 'notificações não lidas'}
            </Text>
          </View>

          <Text style={styles.secaoTitulo}>
            Suas notificações
          </Text>

          {loading ? (
            <ActivityIndicator size="large" color="#8955B8" />
          ) : notificacoes.length === 0 ? (
            <Text style={styles.vazio}>
              Você ainda não possui notificações.
              Continue aprendendo para receber novidades! 💜
            </Text>
          ) : (
            notificacoes.map((item) => (
              <Pressable
                key={item.id}
                style={[
                  styles.card,
                  !item.lida && styles.cardNaoLido,
                ]}
                onPress={() => {
                  if (!item.lida) {
                    marcarComoLida(item.id);
                  }
                }}
              >
                <View style={styles.cardTopo}>
                  <Text style={styles.icone}>
                    {item.tipo === 'conquista' ? '🏅' : '🎉'}
                  </Text>

                  <View style={styles.cardConteudo}>
                    <Text style={styles.cardTitulo}>
                      {item.titulo}
                    </Text>

                    <Text style={styles.mensagem}>
                      {item.mensagem}
                    </Text>

                    <Text style={styles.data}>
                      {formatarData(item.criado_em)}
                    </Text>
                  </View>
                </View>

                <Text style={styles.status}>
                  {item.lida
                    ? 'Lida'
                    : 'Toque para marcar como lida'}
                </Text>
              </Pressable>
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
    marginBottom: 22,
  },

  resumo: {
    backgroundColor: '#EDE0FA',
    borderRadius: 18,
    padding: 20,
    marginBottom: 28,
  },

  resumoNumero: {
    color: '#63358A',
    fontSize: 30,
    fontWeight: 'bold',
  },

  resumoTexto: {
    color: '#756780',
    fontSize: 14,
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

  cardNaoLido: {
    borderColor: '#B88ADC',
    backgroundColor: '#FCF9FF',
  },

  cardTopo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },

  icone: {
    fontSize: 27,
    marginRight: 12,
  },

  cardConteudo: {
    flex: 1,
  },

  cardTitulo: {
    color: '#482568',
    fontSize: 16,
    fontWeight: 'bold',
  },

  mensagem: {
    color: '#756780',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 6,
  },

  data: {
    color: '#99909F',
    fontSize: 11,
    marginTop: 10,
  },

  status: {
    color: '#8955B8',
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'right',
    marginTop: 12,
  },

  vazio: {
    color: '#756780',
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 23,
    marginTop: 25,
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
