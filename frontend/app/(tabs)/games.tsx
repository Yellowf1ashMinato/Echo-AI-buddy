import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Mic, Gamepad2 } from 'lucide-react-native';

const GAMES = [
  {
    key: 'word_guess',
    emoji: '🔤',
    title: 'Word Guess',
    description: 'Echo gives clues — you guess the secret word!',
    accent: '#FF8E72',
    bg: 'rgba(255,142,114,0.1)',
    border: 'rgba(255,142,114,0.3)',
  },
  {
    key: 'riddle',
    emoji: '🧩',
    title: 'Riddle Me This',
    description: 'Echo tells riddles. Solve them out loud.',
    accent: '#A98FDF',
    bg: 'rgba(169,143,223,0.1)',
    border: 'rgba(169,143,223,0.3)',
  },
  {
    key: 'story',
    emoji: '📖',
    title: 'Interactive Story',
    description: 'Build a story together — your words shape the plot!',
    accent: '#4ECDC4',
    bg: 'rgba(78,205,196,0.1)',
    border: 'rgba(78,205,196,0.3)',
  },
];

export default function GamesScreen() {
  return (
    <LinearGradient colors={['#EDE5FF', '#F5EEFF', '#FFF0EC']} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

          <View style={styles.header}>
            <Gamepad2 size={28} color="#7C5CBF" />
            <View style={{ flex: 1 }}>
              <Text style={styles.heading}>Voice Games</Text>
              <Text style={styles.sub}>No typing — just talk!</Text>
            </View>
          </View>

          <View style={styles.badge}>
            <Mic size={13} color="#7C5CBF" />
            <Text style={styles.badgeText}>Tap a game to start a voice session</Text>
          </View>

          {GAMES.map((g) => (
            <TouchableOpacity
              key={g.key}
              testID={`game-${g.key}-card`}
              style={[styles.card, { borderColor: g.border, backgroundColor: 'rgba(255,255,255,0.75)' }]}
              onPress={() => router.push({ pathname: '/(tabs)/call', params: { game: g.key } })}
              activeOpacity={0.88}
            >
              <View style={[styles.emojiBox, { backgroundColor: g.bg }]}>
                <Text style={styles.cardEmoji}>{g.emoji}</Text>
              </View>
              <View style={styles.cardText}>
                <Text style={[styles.cardTitle, { color: g.accent }]}>{g.title}</Text>
                <Text style={styles.cardDesc}>{g.description}</Text>
              </View>
              <View style={[styles.playBtn, { backgroundColor: g.accent }]}>
                <Mic size={14} color="#FFFFFF" />
                <Text style={styles.playTxt}>Play</Text>
              </View>
            </TouchableOpacity>
          ))}

          <View style={styles.tip}>
            <Text style={styles.tipTxt}>💡 Echo will automatically start the game and guide you through it.</Text>
          </View>

        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 22, paddingBottom: 40 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  heading: { fontSize: 26, fontWeight: '800', color: '#2D1B69' },
  sub: { fontSize: 13, color: 'rgba(45,27,105,0.5)', fontWeight: '500' },
  badge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(124,92,191,0.1)', borderRadius: 20,
    paddingHorizontal: 14, paddingVertical: 8, alignSelf: 'flex-start',
    marginBottom: 20, borderWidth: 1, borderColor: 'rgba(124,92,191,0.25)',
  },
  badgeText: { fontSize: 12, fontWeight: '600', color: '#7C5CBF' },
  card: {
    borderRadius: 22, marginBottom: 14,
    borderWidth: 1.5, overflow: 'hidden',
    flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12,
    shadowColor: '#7C5CBF', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.07, shadowRadius: 12, elevation: 2,
  },
  emojiBox: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  cardEmoji: { fontSize: 28 },
  cardText: { flex: 1 },
  cardTitle: { fontSize: 17, fontWeight: '800', marginBottom: 3 },
  cardDesc: { fontSize: 12, color: 'rgba(45,27,105,0.5)', lineHeight: 17 },
  playBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 14, paddingVertical: 9, borderRadius: 18,
  },
  playTxt: { fontSize: 13, fontWeight: '700', color: '#FFFFFF' },
  tip: {
    backgroundColor: 'rgba(255,255,255,0.6)', borderRadius: 16, padding: 14,
    borderWidth: 1, borderColor: 'rgba(200,185,255,0.3)',
  },
  tipTxt: { fontSize: 12, color: 'rgba(45,27,105,0.45)', textAlign: 'center', fontWeight: '500' },
});
