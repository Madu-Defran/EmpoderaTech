
import {
  Image,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useRouter } from 'expo-router';

export default function HomeScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.content}>
        <Image
          source={require('../../assets/logo.png')}
          style={styles.logoImage}
          resizeMode="contain"
        />


        <Text style={styles.subtitle}>
          Mulheres na tecnologia. Aprendendo juntas, crescendo juntas
        </Text>

        <Pressable
          style={styles.button}
          onPress={() => router.push('/login')}
        >
          <Text style={styles.buttonText}>
            QUERO APRENDER
          </Text>
        </Pressable>

        <Text style={styles.footer}>
          Tecnologia também é lugar de mulher.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#e0d4f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: 30,
    width: '100%',
  },
  logoImage: {
    width: 400,
    height: 500,
    marginBottom: -140,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#57317D',
  },
  highlight: {
    color: '#A477D5',
  },
  subtitle: {
    fontSize: 16,
    color: '#806D91',
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 24,
  },
  button: {
    backgroundColor: '#8954C8',
    paddingVertical: 16,
    paddingHorizontal: 45,
    borderRadius: 16,
    marginTop: 35,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  footer: {
    color: '#A18EAF',
    fontSize: 12,
    marginTop: 45,
  },
});
