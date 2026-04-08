import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useFocusEffect } from 'expo-router';
import { Mic, Heart, Gamepad2, ChevronRight, Sparkles } from 'lucide-react-native';
import Svg, { Circle, RadialGradient, Stop, Defs } from 'react-native-svg';

const { width: W } = Dimensions.get('window');
const MINI_ORB = 56;

const MOODS = [
  { emoji: '😊', label: 'Happy', color: '#FFB347' },
  { emoji: '😌', label: 'Calm', color: '#4ECDC4' },
  { emoji: '😢', label: 'Sad', color: '#6C8EBF' },
  { emoji: '😤', label: 'Stress', color: '#FF8E72' },
  { emoji: '😰', label: 'Anxious', color: '#A98FDF' },
];

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good Morning';
  if (h < 17) return 'Good Afternoon';
  return 'Good Evening';
};

function MiniOrb() {
  return (
    <Svg width={MINI_ORB} height={MINI_ORB}>
      <Defs>
        <RadialGradient id="miniGlow" cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor="#A98FDF" stopOpacity="0.5" />
          <Stop offset="100%" stopColor="#7C5CBF" stopOpacity="0" />
        </RadialGradient>
        <RadialGradient id="miniOrb" cx="37%" cy="33%" r="70%">
          <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
          <Stop offset="18%" stopColor="#E0D4FF" stopOpacity="0.9" />
          <Stop offset="50%" stopColor="#A98FDF" stopOpacity="1" />
          <Stop offset="100%" stopColor="#7C5CBF" stopOpacity="1" />
        </RadialGradient>
        <RadialGradient id="miniSpec" cx="33%" cy="28%" r="28%">
          <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
          <Stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Circle cx={MINI_ORB / 2} cy={MINI_ORB / 2} r={MINI_ORB / 2} fill="url(#miniGlow)" />
      <Circle cx={MINI_ORB / 2} cy={MINI_ORB / 2} r={MINI_ORB * 0.4} fill="url(#miniOrb)" />
      <Circle cx={MINI_ORB / 2} cy={MINI_ORB / 2} r={MINI_ORB * 0.4} fill="url(#miniSpec)" />
    </Svg>
  );
}

export default function HomeScreen() {
  const [buddyName, setBuddyName] = useState('');
  const [selectedMood, setSelectedMood] = useState<number | null>(null);

  useFocusEffect(
    useCallback(() => {
      AsyncStorage.getItem('buddy_name').then(n => { if (n) setBuddyName(n); });
      AsyncStorage.getItem('today_mood').then(m => { if (m) setSelectedMood(Number(m)); });
    }, [])
  );

  const handleMood = (i: number) => {
    setSelectedMood(i);
    AsyncStorage.setItem('today_mood', String(i));
  };

  const ACTIONS = [
    {
      icon: Mic,
      label: 'Start Talking',
      desc: 'Begin a voice session with Echo',
      route: '/(tabs)/call',
      params: {},
      iconBg: '#7C5CBF',
      bg: 'rgba(124,92,191,0.08)',
    },
    {
      icon: Heart,
      label: 'Vent Mode',
      desc: 'Deeper emotional support',
      route: '/(tabs)/call',
      params: { game: 'vent' },
      iconBg: '#FF8E72',
      bg: 'rgba(255,142,114,0.08)',
    },
    {
      icon: Gamepad2,
      label: 'Play a Game',
      desc: 'Voice games with Echo',
      route: '/(tabs)/games',
      params: {},
      iconBg: '#4ECDC4',
      bg: 'rgba(78,205,196,0.08)',
    },
  ];

  return (
    <LinearGradient colors={['#EDE5FF', '#F5EEFF', '#FFF0EC']} style={styles.gradient}>
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.greeting}>{getGreeting()},</Text>
              <Text style={styles.name}>{buddyName || 'Friend'} 👋</Text>
            </View>
            <View style={styles.echoBadge}>
              <Sparkles size={14} color="#7C5CBF" />
              <Text style={styles.echoBadgeText}>Echo</Text>
            </View>
          </View>

          {/* Mood */}
          <View style={styles.moodSection}>
            <Text style={styles.moodQ}>How are you feeling?</Text>
            <View style={styles.moodRow}>
              {MOODS.map((m, i) => (
                <TouchableOpacity
                  key={m.label}
                  testID={`mood-btn-${m.label}`}
                  style={[styles.moodBtn, selectedMood === i && styles.moodBtnSel, selectedMood === i && { borderColor: m.color }]}
                  onPress={() => handleMood(i)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.moodEmoji}>{m.emoji}</Text>
                  <Text style={[styles.moodLbl, selectedMood === i && { color: m.color }]}>{m.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Action Cards */}
          <View style={styles.actionsSection}>
            {ACTIONS.map((a) => (
              <TouchableOpacity
                key={a.label}
                testID={`action-${a.label.replace(/\s+/g, '-').toLowerCase()}`}
                style={styles.actionCard}
                onPress={() => router.push({ pathname: a.route as any, params: a.params })}
                activeOpacity={0.88}
              >
                <View style={styles.actionLeft}>
                  <View style={[styles.actionIconBox, { backgroundColor: a.bg }]}>
                    <a.icon size={20} color={a.iconBg} />
                  </View>
                  <View style={styles.actionText}>
                    <Text style={styles.actionLabel}>{a.label}</Text>
                    <Text style={styles.actionDesc}>{a.desc}</Text>
                  </View>
                </View>
                <ChevronRight size={18} color="rgba(45,27,105,0.3)" />
              </TouchableOpacity>
            ))}
          </View>

          {/* Echo Card */}
          <View style={styles.echoCard}>
            <MiniOrb />
            <View style={styles.echoInfo}>
              <Text style={styles.echoInfoTitle}>Your AI Companion</Text>
              <Text style={styles.echoInfoSub}>Always here to listen, 24/7</Text>
            </View>
            <TouchableOpacity
              style={styles.talkBtn}
              onPress={() => router.push('/(tabs)/call' as any)}
              activeOpacity={0.85}
            >
              <Text style={styles.talkBtnTxt}>Talk</Text>
            </TouchableOpacity>
          </View>

        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 22, paddingTop: 8, paddingBottom: 40 },

  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 },
  greeting: { fontSize: 14, color: 'rgba(45,27,105,0.5)', fontWeight: '500' },
  name: { fontSize: 28, fontWeight: '800', color: '#2D1B69', letterSpacing: -0.3 },
  echoBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(124,92,191,0.1)', borderRadius: 20,
    paddingHorizontal: 12, paddingVertical: 7,
    borderWidth: 1, borderColor: 'rgba(124,92,191,0.25)',
  },
  echoBadgeText: { fontSize: 13, fontWeight: '700', color: '#7C5CBF' },

  moodSection: { marginBottom: 28 },
  moodQ: { fontSize: 16, fontWeight: '700', color: '#2D1B69', marginBottom: 14 },
  moodRow: { flexDirection: 'row', justifyContent: 'space-between' },
  moodBtn: {
    alignItems: 'center', gap: 4, paddingHorizontal: 6, paddingVertical: 10,
    borderRadius: 16, flex: 1, marginHorizontal: 3,
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderWidth: 1.5, borderColor: 'rgba(200,185,255,0.3)',
  },
  moodBtnSel: { backgroundColor: 'rgba(255,255,255,0.9)' },
  moodEmoji: { fontSize: 22 },
  moodLbl: { fontSize: 10, fontWeight: '600', color: 'rgba(45,27,105,0.45)' },

  actionsSection: { gap: 12, marginBottom: 24 },
  actionCard: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    borderRadius: 22, padding: 18,
    backgroundColor: 'rgba(255,255,255,0.72)',
    borderWidth: 1, borderColor: 'rgba(200,185,255,0.3)',
    shadowColor: '#7C5CBF', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08, shadowRadius: 14, elevation: 3,
  },
  actionLeft: { flexDirection: 'row', alignItems: 'center', gap: 14, flex: 1 },
  actionIconBox: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  actionText: { flex: 1 },
  actionLabel: { fontSize: 15, fontWeight: '700', color: '#2D1B69', marginBottom: 2 },
  actionDesc: { fontSize: 12, color: 'rgba(45,27,105,0.45)', fontWeight: '500' },

  echoCard: {
    backgroundColor: 'rgba(255,255,255,0.72)', borderRadius: 24, padding: 18,
    flexDirection: 'row', alignItems: 'center', gap: 14,
    borderWidth: 1, borderColor: 'rgba(200,185,255,0.3)',
    shadowColor: '#7C5CBF', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08, shadowRadius: 16, elevation: 3,
  },
  echoInfo: { flex: 1 },
  echoInfoTitle: { fontSize: 15, fontWeight: '700', color: '#2D1B69', marginBottom: 3 },
  echoInfoSub: { fontSize: 12, color: 'rgba(45,27,105,0.45)', fontWeight: '500' },
  talkBtn: {
    backgroundColor: '#7C5CBF', borderRadius: 20,
    paddingHorizontal: 16, paddingVertical: 8,
    shadowColor: '#7C5CBF', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.25, shadowRadius: 8, elevation: 4,
  },
  talkBtnTxt: { fontSize: 13, fontWeight: '700', color: '#FFFFFF' },
});
