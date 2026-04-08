import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Star, Mic, Crown } from 'lucide-react-native';

const THERAPISTS = [
  {
    id: '1', avatar: '👩‍⚕️', name: 'Dr. Priya Sharma',
    specialty: 'Anxiety & Depression', rating: 4.9, experience: '8 yrs',
    edu: 'NIMHANS Bangalore', langs: ['English', 'Hindi'], available: true,
    tags: ['CBT', 'Mindfulness'],
  },
  {
    id: '2', avatar: '👨‍⚕️', name: 'Dr. Rahul Mehta',
    specialty: 'Stress & Burnout', rating: 4.8, experience: '12 yrs',
    edu: 'AIIMS New Delhi', langs: ['English', 'Hindi'], available: true,
    tags: ['DBT', 'Therapy'],
  },
  {
    id: '3', avatar: '👩‍⚕️', name: 'Dr. Sunita Rao',
    specialty: 'Trauma & Grief', rating: 4.7, experience: '10 yrs',
    edu: 'Tata Institute Mumbai', langs: ['English', 'Telugu'], available: false,
    tags: ['EMDR', 'Trauma'],
  },
  {
    id: '4', avatar: '👨‍⚕️', name: 'Dr. Arjun Kapoor',
    specialty: 'Relationships & Self', rating: 4.9, experience: '6 yrs',
    edu: 'XLRI Jamshedpur', langs: ['English', 'Punjabi'], available: true,
    tags: ['ACT', 'Couples'],
  },
];

const FEATURES = [
  { emoji: '🎙️', title: 'Unlimited Calls', desc: 'No daily limits' },
  { emoji: '🌍', title: 'All Languages', desc: 'More voice accents' },
  { emoji: '💾', title: 'Memory Forever', desc: 'Echo never forgets' },
  { emoji: '⚡', title: 'Priority Speed', desc: 'Instant replies' },
];

export default function PremiumScreen() {
  return (
    <LinearGradient colors={['#EDE5FF', '#F5EEFF', '#FFF0EC']} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>

          {/* Hero */}
          <LinearGradient
            colors={['#7C5CBF', '#A98FDF', '#C5B3FF']}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={styles.hero}
          >
            <Crown size={30} color="rgba(255,255,255,0.9)" />
            <Text style={styles.heroLabel}>PREMIUM</Text>
            <Text style={styles.heroTitle}>Echo Pro</Text>
            <Text style={styles.heroSub}>Therapists + Unlimited Voice + Memory</Text>
            <View style={styles.heroPriceBadge}>
              <Text style={styles.heroPrice}>₹199</Text>
              <Text style={styles.heroPer}>/mo</Text>
            </View>
          </LinearGradient>

          {/* Features */}
          <View style={styles.featRow}>
            {FEATURES.map((f, i) => (
              <View key={i} style={styles.featCard}>
                <Text style={styles.featEmoji}>{f.emoji}</Text>
                <Text style={styles.featTitle}>{f.title}</Text>
                <Text style={styles.featDesc}>{f.desc}</Text>
              </View>
            ))}
          </View>

          {/* Therapists */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Real Therapists</Text>
            <Text style={styles.sectionSub}>Book a private voice session</Text>
            {THERAPISTS.map((t) => (
              <TouchableOpacity
                key={t.id}
                testID={`therapist-${t.id}`}
                style={styles.card}
                activeOpacity={0.85}
              >
                <View style={styles.cardLeft}>
                  <Text style={styles.avatar}>{t.avatar}</Text>
                  {t.available && <View style={styles.onlineDot} />}
                </View>
                <View style={styles.cardBody}>
                  <View style={styles.cardTopRow}>
                    <Text style={styles.therapistName}>{t.name}</Text>
                    <View style={styles.ratingRow}>
                      <Star size={11} color="#F59E0B" fill="#F59E0B" />
                      <Text style={styles.ratingText}>{t.rating}</Text>
                    </View>
                  </View>
                  <Text style={styles.specialty}>{t.specialty}</Text>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoChip}>{t.experience}</Text>
                    <Text style={styles.infoChip}>{t.edu}</Text>
                  </View>
                  <View style={styles.tagsRow}>
                    {t.tags.map(tag => (
                      <View key={tag} style={styles.tag}>
                        <Text style={styles.tagText}>{tag}</Text>
                      </View>
                    ))}
                  </View>
                </View>
                <TouchableOpacity
                  testID={`book-therapist-${t.id}`}
                  style={[styles.bookBtn, !t.available && styles.bookBtnGrey]}
                  activeOpacity={0.8}
                >
                  <Mic size={12} color={t.available ? '#FFFFFF' : 'rgba(45,27,105,0.35)'} />
                  <Text style={[styles.bookTxt, !t.available && styles.bookTxtGrey]}>
                    {t.available ? 'Book' : 'Soon'}
                  </Text>
                </TouchableOpacity>
              </TouchableOpacity>
            ))}
          </View>

          {/* CTA */}
          <View style={styles.ctaSection}>
            <TouchableOpacity testID="upgrade-btn" style={styles.ctaBtn} activeOpacity={0.85}>
              <LinearGradient
                colors={['#7C5CBF', '#A98FDF']}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                style={styles.ctaBtnGrad}
              >
                <Text style={styles.ctaTxt}>Start 7-Day Free Trial</Text>
              </LinearGradient>
            </TouchableOpacity>
            <Text style={styles.ctaNote}>Cancel anytime · No hidden charges</Text>
          </View>

        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  hero: {
    margin: 16, borderRadius: 28, padding: 28, alignItems: 'center', gap: 6,
    shadowColor: '#7C5CBF', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 20, elevation: 8,
  },
  heroLabel: { fontSize: 11, fontWeight: '800', color: 'rgba(255,255,255,0.75)', letterSpacing: 3 },
  heroTitle: { fontSize: 32, fontWeight: '800', color: '#FFFFFF' },
  heroSub: { fontSize: 13, color: 'rgba(255,255,255,0.8)', textAlign: 'center' },
  heroPriceBadge: {
    flexDirection: 'row', alignItems: 'baseline', backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20, paddingHorizontal: 18, paddingVertical: 7, marginTop: 4,
  },
  heroPrice: { fontSize: 26, fontWeight: '800', color: '#FFFFFF' },
  heroPer: { fontSize: 13, fontWeight: '600', color: 'rgba(255,255,255,0.8)', marginLeft: 3 },

  featRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingHorizontal: 16, marginBottom: 8 },
  featCard: {
    flex: 1, minWidth: '44%', backgroundColor: 'rgba(255,255,255,0.75)', borderRadius: 18, padding: 14,
    borderWidth: 1, borderColor: 'rgba(200,185,255,0.3)', alignItems: 'center',
    shadowColor: '#7C5CBF', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 1,
  },
  featEmoji: { fontSize: 22, marginBottom: 6 },
  featTitle: { fontSize: 12, fontWeight: '700', color: '#2D1B69', marginBottom: 2, textAlign: 'center' },
  featDesc: { fontSize: 11, color: 'rgba(45,27,105,0.45)', textAlign: 'center' },

  section: { paddingHorizontal: 16, paddingTop: 8 },
  sectionTitle: { fontSize: 20, fontWeight: '800', color: '#2D1B69', marginBottom: 4 },
  sectionSub: { fontSize: 13, color: 'rgba(45,27,105,0.5)', marginBottom: 14 },

  card: {
    backgroundColor: 'rgba(255,255,255,0.8)', borderRadius: 20, padding: 16, marginBottom: 12,
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, borderColor: 'rgba(200,185,255,0.3)',
    shadowColor: '#7C5CBF', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.06, shadowRadius: 10, elevation: 2,
  },
  cardLeft: { marginRight: 12, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  avatar: { fontSize: 38 },
  onlineDot: {
    width: 10, height: 10, borderRadius: 5, backgroundColor: '#22C55E',
    position: 'absolute', bottom: 2, right: -2, borderWidth: 1.5, borderColor: '#FFFFFF',
  },
  cardBody: { flex: 1 },
  cardTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 3 },
  therapistName: { fontSize: 14, fontWeight: '700', color: '#2D1B69', flexShrink: 1 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  ratingText: { fontSize: 12, fontWeight: '700', color: '#F59E0B' },
  specialty: { fontSize: 12, color: '#7C5CBF', fontWeight: '600', marginBottom: 5 },
  infoRow: { flexDirection: 'row', gap: 6, marginBottom: 6 },
  infoChip: {
    fontSize: 10, color: 'rgba(45,27,105,0.5)', backgroundColor: 'rgba(200,185,255,0.15)',
    paddingHorizontal: 7, paddingVertical: 2, borderRadius: 8, borderWidth: 1, borderColor: 'rgba(200,185,255,0.3)',
  },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 5 },
  tag: {
    backgroundColor: 'rgba(124,92,191,0.1)', borderRadius: 8,
    paddingHorizontal: 7, paddingVertical: 2, borderWidth: 1, borderColor: 'rgba(124,92,191,0.25)',
  },
  tagText: { fontSize: 10, fontWeight: '600', color: '#7C5CBF' },
  bookBtn: {
    backgroundColor: '#7C5CBF', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 8,
    alignItems: 'center', marginLeft: 10, gap: 3, flexDirection: 'row',
    shadowColor: '#7C5CBF', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 6, elevation: 3,
  },
  bookBtnGrey: { backgroundColor: 'rgba(200,185,255,0.2)', shadowOpacity: 0 },
  bookTxt: { fontSize: 11, fontWeight: '700', color: '#FFFFFF' },
  bookTxtGrey: { color: 'rgba(45,27,105,0.35)' },

  ctaSection: { padding: 20, paddingTop: 12, alignItems: 'center' },
  ctaBtn: { width: '100%', borderRadius: 100, overflow: 'hidden', marginBottom: 10,
    shadowColor: '#7C5CBF', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.3, shadowRadius: 14, elevation: 6,
  },
  ctaBtnGrad: { paddingVertical: 16, alignItems: 'center', borderRadius: 100 },
  ctaTxt: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
  ctaNote: { fontSize: 12, color: 'rgba(45,27,105,0.45)' },
});
