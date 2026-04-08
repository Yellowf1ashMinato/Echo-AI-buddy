import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
  ScrollView,
} from 'react-native';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, RadialGradient, Stop, Defs } from 'react-native-svg';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL || '';
const MINI_ORB = 52;

function MiniOrb() {
  return (
    <Svg width={MINI_ORB} height={MINI_ORB}>
      <Defs>
        <RadialGradient id="bcGlow" cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor="#A98FDF" stopOpacity="0.5" />
          <Stop offset="100%" stopColor="#7C5CBF" stopOpacity="0" />
        </RadialGradient>
        <RadialGradient id="bcOrb" cx="37%" cy="33%" r="70%">
          <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
          <Stop offset="18%" stopColor="#E0D4FF" stopOpacity="0.9" />
          <Stop offset="50%" stopColor="#A98FDF" stopOpacity="1" />
          <Stop offset="100%" stopColor="#7C5CBF" stopOpacity="1" />
        </RadialGradient>
        <RadialGradient id="bcSpec" cx="33%" cy="28%" r="28%">
          <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
          <Stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Circle cx={MINI_ORB / 2} cy={MINI_ORB / 2} r={MINI_ORB / 2} fill="url(#bcGlow)" />
      <Circle cx={MINI_ORB / 2} cy={MINI_ORB / 2} r={MINI_ORB * 0.41} fill="url(#bcOrb)" />
      <Circle cx={MINI_ORB / 2} cy={MINI_ORB / 2} r={MINI_ORB * 0.41} fill="url(#bcSpec)" />
    </Svg>
  );
}

const MOODS = [
  { emoji: '😊', label: 'Happy', value: 'happy' },
  { emoji: '😌', label: 'Calm', value: 'calm' },
  { emoji: '😤', label: 'Stressed', value: 'stressed' },
  { emoji: '😔', label: 'Sad', value: 'sad' },
  { emoji: '😰', label: 'Anxious', value: 'anxious' },
  { emoji: '🤩', label: 'Excited', value: 'excited' },
];

export default function BuddyCreate() {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [selectedMood, setSelectedMood] = useState('');
  const [loading, setLoading] = useState(false);

  const handleNextStep = () => {
    if (!name.trim()) { Alert.alert('Hey!', 'What should I call you?'); return; }
    setStep(2);
  };

  const handleCreate = async () => {
    if (!selectedMood) { Alert.alert('Almost there!', 'How are you feeling right now?'); return; }
    setLoading(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/memory/buddy`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), mood: selectedMood }),
      });
      const data = await res.json();
      if (data.user_id) {
        await AsyncStorage.setItem('buddy_id', data.user_id);
        await AsyncStorage.setItem('buddy_name', data.name);
        router.replace('/(tabs)/call');
      } else { throw new Error('Failed to create buddy'); }
    } catch (e) { Alert.alert('Error', 'Could not create buddy. Please try again.'); }
    finally { setLoading(false); }
  };

  return (
    <LinearGradient colors={['#EDE5FF', '#F5EEFF', '#FFF0EC']} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
            {/* Header */}
            <View style={styles.header}>
              <MiniOrb />
              <Text style={styles.appLabel}>echo</Text>
              <Text style={styles.stepLabel}>Step {step} of 2</Text>
            </View>

            {step === 1 ? (
              <View style={styles.stepContent}>
                <Text style={styles.heading}>What's your{`\n`}name?</Text>
                <Text style={styles.subtext}>I'll remember you every time we talk.</Text>
                <TextInput
                  testID="name-input"
                  style={styles.input}
                  placeholder="Your name..."
                  placeholderTextColor="rgba(45,27,105,0.3)"
                  value={name}
                  onChangeText={setName}
                  autoFocus
                  returnKeyType="next"
                  onSubmitEditing={handleNextStep}
                  maxLength={30}
                />
                <TouchableOpacity
                  testID="name-next-btn"
                  style={styles.primaryBtn}
                  onPress={handleNextStep}
                  activeOpacity={0.85}
                >
                  <LinearGradient
                    colors={['#7C5CBF', '#A98FDF']}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                    style={styles.btnGrad}
                  >
                    <Text style={styles.primaryBtnText}>Continue →</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.stepContent}>
                <Text style={styles.heading}>How are you{`\n`}feeling, {name}?</Text>
                <Text style={styles.subtext}>Echo will match your energy.</Text>
                <View style={styles.moodGrid}>
                  {MOODS.map((mood) => (
                    <TouchableOpacity
                      key={mood.value}
                      testID={`mood-${mood.value}`}
                      style={[styles.moodBtn, selectedMood === mood.value && styles.moodBtnSelected]}
                      onPress={() => setSelectedMood(mood.value)}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.moodEmoji}>{mood.emoji}</Text>
                      <Text style={[styles.moodLabel, selectedMood === mood.value && styles.moodLabelSelected]}>
                        {mood.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
                <TouchableOpacity
                  testID="create-buddy-submit-btn"
                  style={[styles.primaryBtn, loading && styles.btnDisabled]}
                  onPress={handleCreate}
                  disabled={loading}
                  activeOpacity={0.85}
                >
                  <LinearGradient
                    colors={['#7C5CBF', '#A98FDF']}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                    style={styles.btnGrad}
                  >
                    {loading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.primaryBtnText}>Meet Echo 🎙️</Text>}
                  </LinearGradient>
                </TouchableOpacity>
                <TouchableOpacity testID="back-btn" style={styles.backBtn} onPress={() => setStep(1)} activeOpacity={0.7}>
                  <Text style={styles.backBtnText}>← Back</Text>
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 32, flexGrow: 1 },
  header: { alignItems: 'center', marginBottom: 40 },
  appLabel: { fontSize: 16, fontWeight: '700', color: 'rgba(45,27,105,0.45)', letterSpacing: 5, marginTop: 10, marginBottom: 6 },
  stepLabel: { fontSize: 13, color: 'rgba(45,27,105,0.4)', fontWeight: '600', letterSpacing: 1 },
  stepContent: { alignItems: 'center' },
  heading: { fontSize: 34, fontWeight: '800', color: '#2D1B69', textAlign: 'center', lineHeight: 42, marginBottom: 12 },
  subtext: { fontSize: 16, color: 'rgba(45,27,105,0.5)', textAlign: 'center', marginBottom: 32 },
  input: {
    width: '100%', backgroundColor: 'rgba(255,255,255,0.75)',
    borderRadius: 20, paddingHorizontal: 20, paddingVertical: 18,
    fontSize: 20, fontWeight: '600', color: '#2D1B69',
    borderWidth: 1.5, borderColor: 'rgba(200,185,255,0.5)',
    marginBottom: 24, textAlign: 'center',
  },
  primaryBtn: {
    borderRadius: 100, overflow: 'hidden', width: '100%', marginBottom: 12,
    shadowColor: '#7C5CBF', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.3, shadowRadius: 14, elevation: 6,
  },
  btnGrad: { paddingVertical: 18, alignItems: 'center', borderRadius: 100 },
  primaryBtnText: { fontSize: 17, fontWeight: '700', color: '#FFFFFF' },
  btnDisabled: { opacity: 0.6 },
  moodGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center', marginBottom: 32, width: '100%' },
  moodBtn: {
    width: '28%', aspectRatio: 1,
    backgroundColor: 'rgba(255,255,255,0.7)', borderRadius: 22,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: 'rgba(200,185,255,0.4)',
  },
  moodBtnSelected: { backgroundColor: 'rgba(124,92,191,0.12)', borderColor: '#7C5CBF' },
  moodEmoji: { fontSize: 28, marginBottom: 4 },
  moodLabel: { fontSize: 12, fontWeight: '600', color: 'rgba(45,27,105,0.5)' },
  moodLabelSelected: { color: '#7C5CBF' },
  backBtn: { marginTop: 8 },
  backBtnText: { fontSize: 15, color: 'rgba(45,27,105,0.4)', fontWeight: '600' },
});
