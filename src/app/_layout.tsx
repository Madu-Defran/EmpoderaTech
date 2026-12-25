
import * as Linking from 'expo-linking';
import { Stack, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { supabase } from '../lib/supabase';

export default function RootLayout() {
  const router = useRouter();

  useEffect(() => {
    let processandoLink = false;

    async function processarLink(url: string) {
      if (processandoLink) return;

      try {
        processandoLink = true;

        const link = new URL(url);
        const codigo = link.searchParams.get('code');

        // Processa links com código PKCE do Supabase
        if (codigo) {
          const { error } =
            await supabase.auth.exchangeCodeForSession(codigo);

          if (error) {
            console.log('Erro ao validar link:', error.message);
          }

          // O destino será definido pelo evento de autenticação.
          return;
        }

        // Processa links que contêm tokens
        const parametros = new URLSearchParams(
          link.hash.replace(/^#/, '')
        );

        const accessToken = parametros.get('access_token');
        const refreshToken = parametros.get('refresh_token');
        const tipo = parametros.get('type');

        if (accessToken && refreshToken) {
          const { error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });

          if (error) {
            console.log('Erro ao recuperar sessão:', error.message);
            return;
          }

          if (tipo === 'recovery') {
            router.replace('/redefinir-senha');
          } else {
            router.replace('/login');
          }
        }
      } catch (erro) {
        console.log('Erro ao processar link:', erro);
      } finally {
        processandoLink = false;
      }
    }

    // Diferencia confirmação de cadastro e recuperação de senha
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        router.replace('/redefinir-senha');
      } else if (event === 'SIGNED_IN' && processandoLink) {
        router.replace('/login');
      }
    });

    // Links recebidos com o aplicativo aberto
    const assinaturaLink = Linking.addEventListener(
      'url',
      ({ url }) => {
        processarLink(url);
      }
    );

    // Links recebidos com o aplicativo fechado
    Linking.getInitialURL().then((url) => {
      if (url) {
        processarLink(url);
      }
    });

    return () => {
      subscription.unsubscribe();
      assinaturaLink.remove();
    };
  }, [router]);

  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    />
  );
}
