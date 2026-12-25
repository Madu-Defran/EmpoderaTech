
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useRouter } from 'expo-router';
import NavegacaoApp from '../components/NavegacaoApp';

export default function SobreScreen() {
  const router = useRouter();

  return (
    <NavegacaoApp>
      <View style={styles.container}>
        <StatusBar barStyle="light-content" />

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* APRESENTAÇÃO */}
          <View style={styles.hero}>
            <Text style={styles.heroIcon}>✦</Text>

            <Text style={styles.heroSmall}>
              CONHEÇA O EMPODERATECH
            </Text>

            <Text style={styles.heroTitle}>
              Mulheres aprendendo, criando e transformando o futuro.
            </Text>

            <Text style={styles.heroDescription}>
              Um espaço de aprendizagem, incentivo e oportunidades
              para mulheres que desejam descobrir seu lugar no mundo
              da tecnologia.
            </Text>
          </View>

          {/* SOBRE O PROJETO */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>
              NOSSA HISTÓRIA
            </Text>

            <Text style={styles.sectionTitle}>
              O que é o EmpoderaTech?
            </Text>

            <Text style={styles.paragraph}>
              O EmpoderaTech é uma plataforma de aprendizagem criada
              com o propósito de incentivar mulheres a conhecer,
              explorar e desenvolver habilidades na área da tecnologia.
            </Text>

            <Text style={styles.paragraph}>
              A proposta é oferecer um ambiente acessível, acolhedor
              e motivador, no qual cada mulher possa aprender no seu
              próprio ritmo e construir sua jornada de conhecimento.
            </Text>
          </View>

          {/* MISSÃO */}
          <View style={styles.highlightCard}>
            <Text style={styles.cardIcon}>♡</Text>

            <Text style={styles.cardTitle}>
              Nossa missão
            </Text>

            <Text style={styles.cardText}>
              Incentivar a inclusão feminina na tecnologia,
              tornando o aprendizado mais acessível e mostrando
              que todas podem desenvolver habilidades e conquistar
              seu espaço nessa área.
            </Text>
          </View>

          {/* O QUE OFERECEMOS */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>
              APRENDA E EVOLUA
            </Text>

            <Text style={styles.sectionTitle}>
              O que você encontra aqui?
            </Text>

            <View style={styles.featureCard}>
              <View style={styles.featureIcon}>
                <Text>📚</Text>
              </View>

              <View style={styles.featureContent}>
                <Text style={styles.featureTitle}>
                  Trilhas de aprendizagem
                </Text>

                <Text style={styles.featureText}>
                  Conteúdos organizados para facilitar sua jornada
                  de aprendizado.
                </Text>
              </View>
            </View>

            <View style={styles.featureCard}>
              <View style={styles.featureIcon}>
                <Text>🎯</Text>
              </View>

              <View style={styles.featureContent}>
                <Text style={styles.featureTitle}>
                  Acompanhamento de progresso
                </Text>

                <Text style={styles.featureText}>
                  Acompanhe suas aulas concluídas e veja sua evolução.
                </Text>
              </View>
            </View>

            <View style={styles.featureCard}>
              <View style={styles.featureIcon}>
                <Text>🏆</Text>
              </View>

              <View style={styles.featureContent}>
                <Text style={styles.featureTitle}>
                  Conquistas e motivação
                </Text>

                <Text style={styles.featureText}>
                  Ganhe pontos e desbloqueie conquistas a cada etapa
                  da sua jornada.
                </Text>
              </View>
            </View>
          </View>

          {/* SOBRE A CRIADORA */}
          <View style={styles.creatorCard}>
            <Text style={styles.sectionLabel}>
              QUEM ESTÁ POR TRÁS DO PROJETO
            </Text>

            <Text style={styles.creatorTitle}>
              Uma ideia que busca inspirar outras mulheres.
            </Text>

            <Text style={styles.paragraph}>
              O EmpoderaTech nasceu como um projeto de desenvolvimento
              tecnológico e também como uma forma de valorizar a
              presença feminina na área de tecnologia.
            </Text>

            <Text style={styles.paragraph}>
              Por trás desta iniciativa está uma estudante de Análise
              e Desenvolvimento de Sistemas, apaixonada por tecnologia
              e pelo potencial transformador da educação.
            </Text>

            <Text style={styles.creatorSignature}>
              Desenvolvido com carinho e propósito. 💜
            </Text>
          </View>

          {/* MENSAGEM FINAL */}
          <View style={styles.finalCard}>
            <Text style={styles.finalTitle}>
              Seu espaço também é aqui!
            </Text>

            <Text style={styles.finalText}>
              Não importa por onde você começa. Cada aprendizado
              é uma conquista e cada conquista abre novas possibilidades.
            </Text>

            <Text style={styles.finalPhrase}>
              Tecnologia também é lugar de mulher! 💜
            </Text>

            <Pressable
              style={styles.button}
              onPress={() => router.push('/home')}
            >
              <Text style={styles.buttonText}>
                Voltar para o início
              </Text>
            </Pressable>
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
    paddingTop: 25,
    paddingBottom: 35,
  },

  hero: {
    backgroundColor: '#7040A0',
    borderRadius: 22,
    padding: 23,
    marginBottom: 28,
    overflow: 'hidden',
  },

  heroIcon: {
    color: '#DCC5F5',
    fontSize: 38,
    marginBottom: 12,
  },

  heroSmall: {
    color: '#EBDDFA',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 2,
    marginBottom: 12,
  },

  heroTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    lineHeight: 32,
    fontWeight: 'bold',
  },

  heroDescription: {
    color: '#F0E5FC',
    fontSize: 13,
    lineHeight: 21,
    marginTop: 13,
  },

  section: {
    marginBottom: 27,
  },

  sectionLabel: {
    color: '#8954C8',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1.5,
    marginBottom: 9,
  },

  sectionTitle: {
    color: '#57317D',
    fontSize: 21,
    fontWeight: 'bold',
    marginBottom: 13,
  },

  paragraph: {
    color: '#806D91',
    fontSize: 14,
    lineHeight: 23,
    marginBottom: 12,
  },

  highlightCard: {
    backgroundColor: '#F0E5FC',
    borderRadius: 19,
    padding: 22,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: '#E5D6F5',
  },

  cardIcon: {
    color: '#8954C8',
    fontSize: 34,
    marginBottom: 10,
  },

  cardTitle: {
    color: '#57317D',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },

  cardText: {
    color: '#705486',
    fontSize: 13,
    lineHeight: 22,
  },

  featureCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5D6F5',
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },

  featureIcon: {
    width: 45,
    height: 45,
    borderRadius: 13,
    backgroundColor: '#F0E5FC',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 13,
  },

  featureContent: {
    flex: 1,
  },

  featureTitle: {
    color: '#57317D',
    fontSize: 14,
    fontWeight: 'bold',
  },

  featureText: {
    color: '#806D91',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
  },

  creatorCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 19,
    borderWidth: 1,
    borderColor: '#E5D6F5',
    padding: 20,
    marginBottom: 25,
  },

  creatorTitle: {
    color: '#57317D',
    fontSize: 19,
    lineHeight: 26,
    fontWeight: 'bold',
    marginBottom: 13,
  },

  creatorSignature: {
    color: '#8954C8',
    fontSize: 13,
    fontWeight: 'bold',
    marginTop: 5,
  },

  finalCard: {
    backgroundColor: '#7040A0',
    borderRadius: 20,
    padding: 23,
    alignItems: 'center',
    marginBottom: 10,
  },

  finalTitle: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  finalText: {
    color: '#F0E5FC',
    fontSize: 13,
    lineHeight: 21,
    textAlign: 'center',
    marginTop: 12,
  },

  finalPhrase: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 17,
  },

  button: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 22,
    paddingVertical: 13,
    marginTop: 22,
  },

  buttonText: {
    color: '#7040A0',
    fontSize: 13,
    fontWeight: 'bold',
  },
});
