
import { ReactNode, useState } from 'react';

import {
    Modal,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { usePathname, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { supabase } from '../lib/supabase';

type Props = {
  children: ReactNode;
  notificacoesNaoLidas?: number;
};

export default function NavegacaoApp({
  children,
  notificacoesNaoLidas = 0,
}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();

  const [menuAberto, setMenuAberto] = useState(false);

  function navegar(destino: string) {
    setMenuAberto(false);

    if (pathname !== destino) {
      router.push(destino as never);
    }
  }

  async function sair() {
    setMenuAberto(false);

    const { error } = await supabase.auth.signOut();

    if (error) {
      console.log('Erro ao sair:', error.message);
      return;
    }

    router.replace('/login');
  }

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <Pressable
          style={styles.menuButton}
          onPress={() => setMenuAberto(true)}
          hitSlop={10}
        >
          <Ionicons name="menu" size={30} color="#FFFFFF" />
        </Pressable>

        <Text
          style={styles.headerTitle}
          pointerEvents="none"
        >
          EmpoderaTech
        </Text>

        <View style={styles.headerSpace} />
      </View>

      <View style={styles.content}>
        {children}
      </View>

      <View
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom, 10) },
        ]}
      >
        <Pressable
          style={styles.navItem}
          onPress={() => navegar('/home')}
        >
          <Ionicons name="home-outline" size={22} color="#FFFFFF" />
          <Text style={styles.navText}>HOME</Text>
          {pathname === '/home' && (
            <View style={styles.activeIndicator} />
          )}
        </Pressable>

        <Pressable
          style={styles.navItem}
          onPress={() => navegar('/trilhas')}
        >
          <Ionicons name="book-outline" size={22} color="#FFFFFF" />
          <Text style={styles.navText}>TRILHAS</Text>
          {pathname === '/trilhas' && (
            <View style={styles.activeIndicator} />
          )}
        </Pressable>

        <Pressable
          style={styles.navItem}
          onPress={() => navegar('/perfil')}
        >
          <Ionicons name="person-outline" size={22} color="#FFFFFF" />
          <Text style={styles.navText}>PERFIL</Text>
          {pathname === '/perfil' && (
            <View style={styles.activeIndicator} />
          )}
        </Pressable>
      </View>

      <Modal
        visible={menuAberto}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuAberto(false)}
      >
        <View style={styles.modalContainer}>
          <Pressable
            style={styles.overlay}
            onPress={() => setMenuAberto(false)}
          />

          <View style={[styles.menu, { paddingTop: insets.top + 20 }]}>
            <View style={styles.menuHeader}>
              <Text style={styles.menuTitle}>Menu</Text>

              <Pressable
                onPress={() => setMenuAberto(false)}
                hitSlop={10}
              >
                <Ionicons name="close" size={25} color="#8954C8" />
              </Pressable>
            </View>

            <Text style={styles.menuWelcome}>
              Olá! Seja bem-vinda 💜
            </Text>

            <Pressable
              style={styles.menuItem}
              onPress={() => navegar('/notificacoes')}
            >
              <Ionicons name="notifications-outline" size={23} color="#8954C8" />
              <Text style={styles.menuText}>Notificações</Text>

              {notificacoesNaoLidas > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>
                    {notificacoesNaoLidas > 99 ? '99+' : notificacoesNaoLidas}
                  </Text>
                </View>
              )}
            </Pressable>

            <Pressable
              style={styles.menuItem}
              onPress={() => navegar('/perfil')}
            >
              <Ionicons name="person-outline" size={23} color="#8954C8" />
              <Text style={styles.menuText}>Meu perfil</Text>
            </Pressable>

            <Pressable
              style={styles.menuItem}
              onPress={() => navegar('/trilhas')}
            >
              <Ionicons name="book-outline" size={23} color="#8954C8" />
              <Text style={styles.menuText}>Trilhas de aprendizagem</Text>
            </Pressable>

            <Pressable
              style={styles.menuItem}
              onPress={() => navegar('/sobre')}
            >
              <Ionicons name="heart-outline" size={23} color="#8954C8" />
              <Text style={styles.menuText}>Sobre o EmpoderaTech</Text>
            </Pressable>

            <View style={styles.divider} />

            <Pressable style={styles.menuItem} onPress={sair}>
              <Ionicons name="log-out-outline" size={23} color="#C04A68" />
              <Text style={[styles.menuText, styles.logoutText]}>
                Sair da conta
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F3FF',
  },

  header: {
    minHeight: 75,
    backgroundColor: '#7040A0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingBottom: 12,
  },

  menuButton: {
    width: 42,
    alignItems: 'flex-start',
    justifyContent: 'center',
    zIndex: 2,
  },

  headerTitle: {
    position: 'absolute',
    left: 0,
    right: 0,
    textAlign: 'center',
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: 'bold',
    top: 40,
  },

  headerSpace: {
    width: 42,
  },

  content: {
    flex: 1,
  },

  footer: {
    backgroundColor: '#7040A0',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingTop: 12,
  },

  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },

  navText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },

  activeIndicator: {
    width: 28,
    height: 4,
    borderRadius: 10,
    backgroundColor: '#EBDDFA',
    marginTop: 5,
    shadowColor: '#FFFFFF',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.8,
    shadowRadius: 5,
    elevation: 5,
  },

  modalContainer: {
    flex: 1,
    flexDirection: 'row',
  },

  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },

  menu: {
    width: '82%',
    maxWidth: 330,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 22,
    paddingBottom: 25,
    elevation: 10,
  },

  menuHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },

  menuTitle: {
    color: '#57317D',
    fontSize: 23,
    fontWeight: 'bold',
  },

  menuWelcome: {
    color: '#806D91',
    fontSize: 14,
    marginBottom: 22,
  },

  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 55,
    paddingVertical: 14,
    gap: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F0E5FC',
  },

  menuText: {
    color: '#57317D',
    fontSize: 15,
    fontWeight: '500',
    flexShrink: 1,
  },

  badge: {
    backgroundColor: '#E85D75',
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
    marginLeft: 'auto',
  },

  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },

  divider: {
    height: 1,
    backgroundColor: '#E5D6F5',
    marginVertical: 12,
  },

  logoutText: {
    color: '#C04A68',
    fontWeight: '600',
  },
});
