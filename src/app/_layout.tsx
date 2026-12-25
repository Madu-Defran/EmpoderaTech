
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

        // Validação do código enviado pelo Supabase
        if (codigo) {
          const { error } =
            await supabase.auth.exchangeCodeForSession(codigo);

          if (error) {
            console.log('Erro ao validar link:', error.message);
            return;
          }

          router.replace('/redefinir-senha');
          return;
        }

        // Verifica se o link contém tokens de recuperação
        const parametros = new URLSearchParams(
          link.hash.replace(/^#/, '')
        );

        const accessToken = parametros.get('access_token');
        const refreshToken = parametros.get('refresh_token');

        if (accessToken && refreshToken) {
          const { error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });

          if (error) {
            console.log('Erro ao recuperar sessão:', error.message);
            return;
          }

          router.replace('/redefinir-senha');
        }
      } catch (erro) {
        console.log('Erro ao processar link:', erro);
      } finally {
        processandoLink = false;
      }
    }

    // Detecta quando o Supabase confirma a recuperação de senha
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        router.replace('/redefinir-senha');
      }
    });

    // Detecta links recebidos enquanto o aplicativo está aberto
    const assinaturaLink = Linking.addEventListener(
      'url',
      ({ url }) => {
        processarLink(url);
      }
    );

    // Detecta links recebidos quando o aplicativo estava fechado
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
