import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Pressable,
  Dimensions,
  Animated,
  Easing,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams } from 'expo-router';
import Svg, { Circle, RadialGradient, Stop, Defs } from 'react-native-svg';
import { PhoneOff, Mic, MicOff, Languages } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL || '';
const { width: SCREEN_W } = Dimensions.get('window');
const ORB_SIZE = Math.min(SCREEN_W * 0.6, 230);
const RING_D = ORB_SIZE * 0.82;

const VOICE_IDS: Record<string, string> = {
  en: 'wWWn96OtTHu1sn8SRGEr',
  hi: 'zT03pEAEi0VHKciJODfn',
};

const MODES = [
  { key: 'chill', label: '✨ Chill' },
  { key: 'vent', label: '💭 Vent' },
  { key: 'guided', label: '🌿 Guided' },
];

type CallState = 'idle' | 'listening' | 'processing' | 'speaking';

// Orb gradient colors per state [highlight, mid, deep, ringColor]
const ORB_COLORS: Record<CallState, [string, string, string, string]> = {
  idle:       ['#E0D4FF', '#A98FDF', '#7C5CBF', '#A98FDF'],
  listening:  ['#B0F5EF', '#4ECDC4', '#00897B', '#4ECDC4'],
  processing: ['#FFE8B4', '#FFB347', '#E87000', '#FFB347'],
  speaking:   ['#FFD8C0', '#FF8E72', '#D44000', '#FF8E72'],
};

const STATUS_LABELS: Record<CallState, string> = {
  idle: 'Tap to start talking',
  listening: 'Listening...',
  processing: 'Thinking...',
  speaking: 'Echo is speaking...',
};

// ── Iridescent Orb ─────────────────────────────────────────────────────────────
function IridescentOrb({ state }: { state: CallState }) {
  const [c0, c1, c2, cR] = ORB_COLORS[state];
  const isActive = state !== 'idle';

  const breathe = useRef(new Animated.Value(1)).current;
  const r1 = useRef(new Animated.Value(0)).current;
  const r2 = useRef(new Animated.Value(0)).current;
  const r3 = useRef(new Animated.Value(0)).current;
  const ringAnimsRef = useRef<Animated.CompositeAnimation[]>([]);
  const ringTimeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  // Breathing animation
  useEffect(() => {
    const maxScale = isActive ? 1.07 : 1.02;
    const dur = state === 'speaking' ? 900 : 2000;
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(breathe, { toValue: maxScale, duration: dur, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(breathe, { toValue: 1.0, duration: dur, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, [state]);

  // Ring sonar animations
  useEffect(() => {
    // Stop all previous
    ringAnimsRef.current.forEach(a => a.stop());
    ringAnimsRef.current = [];
    ringTimeoutsRef.current.forEach(clearTimeout);
    ringTimeoutsRef.current = [];
    r1.setValue(0); r2.setValue(0); r3.setValue(0);

    if (!isActive) return;

    const ringLoop = (anim: Animated.Value): Animated.CompositeAnimation =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(anim, { toValue: 1, duration: 1500, easing: Easing.out(Easing.quad), useNativeDriver: true }),
          Animated.timing(anim, { toValue: 0, duration: 0, useNativeDriver: true }),
        ])
      );

    const a1 = ringLoop(r1);
    a1.start();
    ringAnimsRef.current.push(a1);

    ringTimeoutsRef.current.push(
      setTimeout(() => {
        const a2 = ringLoop(r2);
        a2.start();
        ringAnimsRef.current.push(a2);
      }, 500)
    );
    ringTimeoutsRef.current.push(
      setTimeout(() => {
        const a3 = ringLoop(r3);
        a3.start();
        ringAnimsRef.current.push(a3);
      }, 1000)
    );

    return () => {
      ringAnimsRef.current.forEach(a => a.stop());
      ringAnimsRef.current = [];
      ringTimeoutsRef.current.forEach(clearTimeout);
      ringTimeoutsRef.current = [];
      r1.setValue(0); r2.setValue(0); r3.setValue(0);
    };
  }, [state]);

  const makeRingStyle = (anim: Animated.Value) => ({
    transform: [{ scale: anim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.75] }) }],
    opacity: anim.interpolate({ inputRange: [0, 1], outputRange: [0.45, 0] }),
  });

  const orbStyle = { transform: [{ scale: breathe }] };
  const ringBase = {
    position: 'absolute' as const,
    width: RING_D,
    height: RING_D,
    borderRadius: RING_D / 2,
    borderWidth: 1.5,
    borderColor: cR,
  };

  return (
    <View style={{ width: ORB_SIZE + 120, height: ORB_SIZE + 120, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={[ringBase, makeRingStyle(r1)]} />
      <Animated.View style={[ringBase, makeRingStyle(r2)]} />
      <Animated.View style={[ringBase, makeRingStyle(r3)]} />
      <Animated.View style={orbStyle}>
        <Svg width={ORB_SIZE} height={ORB_SIZE}>
          <Defs>
            <RadialGradient id="echoGlow" cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor={c1} stopOpacity="0.55" />
              <Stop offset="65%" stopColor={c2} stopOpacity="0.1" />
              <Stop offset="100%" stopColor={c2} stopOpacity="0" />
            </RadialGradient>
            <RadialGradient id="echoOrb" cx="37%" cy="33%" r="72%">
              <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
              <Stop offset="14%" stopColor={c0} stopOpacity="0.9" />
              <Stop offset="44%" stopColor={c1} stopOpacity="1" />
              <Stop offset="80%" stopColor={c2} stopOpacity="1" />
              <Stop offset="100%" stopColor={c2} stopOpacity="1" />
            </RadialGradient>
            <RadialGradient id="echoShim" cx="68%" cy="70%" r="42%">
              <Stop offset="0%" stopColor="#AAEEFF" stopOpacity="0.42" />
              <Stop offset="100%" stopColor="#AAEEFF" stopOpacity="0" />
            </RadialGradient>
            <RadialGradient id="echoSpec" cx="33%" cy="28%" r="26%">
              <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.7" />
              <Stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Circle cx={ORB_SIZE / 2} cy={ORB_SIZE / 2} r={ORB_SIZE / 2} fill="url(#echoGlow)" />
          <Circle cx={ORB_SIZE / 2} cy={ORB_SIZE / 2} r={ORB_SIZE * 0.41} fill="url(#echoOrb)" />
          <Circle cx={ORB_SIZE / 2} cy={ORB_SIZE / 2} r={ORB_SIZE * 0.41} fill="url(#echoShim)" />
          <Circle cx={ORB_SIZE / 2} cy={ORB_SIZE / 2} r={ORB_SIZE * 0.41} fill="url(#echoSpec)" />
        </Svg>
      </Animated.View>
    </View>
  );
}

// ── Main Call Screen ───────────────────────────────────────────────────────────
export default function CallScreen() {
  const { game } = useLocalSearchParams<{ game?: string }>();

  const [callState, setCallState] = useState<CallState>('idle');
  const [mode, setMode] = useState(game || 'chill');
  const [language, setLanguage] = useState('en');
  const [isMuted, setIsMuted] = useState(false);
  const [statusText, setStatusText] = useState('Tap to start talking');
  const [buddyId, setBuddyId] = useState<string | null>(null);
  const [buddyName, setBuddyName] = useState('Echo');

  const recordingRef = useRef<Audio.Recording | null>(null);
  const soundRef = useRef<Audio.Sound | null>(null);
  const isActiveRef = useRef(false);
  const isMutedRef = useRef(false);
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const maxTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => { isMutedRef.current = isMuted; }, [isMuted]);
  useEffect(() => { if (game) setMode(game); }, [game]);

  useEffect(() => {
    (async () => {
      const id = await AsyncStorage.getItem('buddy_id');
      const nm = await AsyncStorage.getItem('buddy_name');
      setBuddyId(id);
      if (nm) setBuddyName(nm);
    })();
    return () => {
      isActiveRef.current = false;
      cleanupRecording();
      cleanupSound();
    };
  }, []);

  const cleanupTimers = () => {
    if (silenceTimerRef.current) { clearTimeout(silenceTimerRef.current); silenceTimerRef.current = null; }
    if (maxTimerRef.current) { clearTimeout(maxTimerRef.current); maxTimerRef.current = null; }
  };

  const cleanupRecording = async (): Promise<string | null> => {
    cleanupTimers();
    const rec = recordingRef.current;
    recordingRef.current = null;
    if (!rec) return null;
    try {
      const st = await rec.getStatusAsync();
      if (st.isRecording) await rec.stopAndUnloadAsync();
      return rec.getURI() || null;
    } catch { return null; }
  };

  const cleanupSound = async () => {
    const snd = soundRef.current;
    soundRef.current = null;
    if (!snd) return;
    try { await snd.stopAsync(); await snd.unloadAsync(); } catch {}
  };

  const startRecording = useCallback(async () => {
    if (!isActiveRef.current || isMutedRef.current) return;
    await cleanupRecording();
    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        staysActiveInBackground: true,
      });
      const rec = new Audio.Recording();
      await rec.prepareToRecordAsync({
        android: {
          extension: '.m4a',
          outputFormat: Audio.AndroidOutputFormat.MPEG_4,
          audioEncoder: Audio.AndroidAudioEncoder.AAC,
          sampleRate: 16000,
          numberOfChannels: 1,
          bitRate: 64000,
        },
        ios: {
          extension: '.m4a',
          outputFormat: Audio.IOSOutputFormat.MPEG4AAC,
          audioQuality: Audio.IOSAudioQuality.MEDIUM,
          sampleRate: 16000,
          numberOfChannels: 1,
          bitRate: 64000,
          linearPCMBitDepth: 16,
          linearPCMIsBigEndian: false,
          linearPCMIsFloat: false,
        },
        web: { mimeType: 'audio/webm', bitsPerSecond: 64000 },
        isMeteringEnabled: true,
      });
      let hasSpoken = false;
      rec.setOnRecordingStatusUpdate((st) => {
        if (!st.isRecording || !isActiveRef.current) return;
        const db = st.metering ?? -160;
        if (db > -45) {
          hasSpoken = true;
          if (silenceTimerRef.current) { clearTimeout(silenceTimerRef.current); silenceTimerRef.current = null; }
        } else if (hasSpoken && !silenceTimerRef.current) {
          silenceTimerRef.current = setTimeout(() => {
            if (isActiveRef.current && recordingRef.current) processRecording();
          }, 2000);
        }
      });
      await rec.startAsync();
      recordingRef.current = rec;
      maxTimerRef.current = setTimeout(() => {
        if (isActiveRef.current && recordingRef.current) processRecording();
      }, 30000);
    } catch (e) {
      console.warn('[REC] Start error:', e);
    }
  }, []);

  const processRecording = async () => {
    if (!isActiveRef.current) return;
    setCallState('processing');
    setStatusText('Thinking...');
    const uri = await cleanupRecording();
    if (!uri) {
      if (isActiveRef.current) { setCallState('listening'); setStatusText('Listening...'); startRecording(); }
      return;
    }
    try {
      const formData = new FormData();
      formData.append('audio', { uri, type: 'audio/m4a', name: 'speech.m4a' } as any);
      const sttRes = await fetch(`${BACKEND_URL}/api/speech-to-text`, { method: 'POST', body: formData });
      const sttData = await sttRes.json();
      if (!sttRes.ok) throw new Error(sttData.detail || 'STT failed');
      const userText = sttData.text?.trim() || '';
      if (!userText) {
        if (isActiveRef.current) { setCallState('listening'); setStatusText('Listening...'); startRecording(); }
        return;
      }
      const chatRes = await fetch(`${BACKEND_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: buddyId || 'anon', message: userText, mode }),
      });
      const chatData = await chatRes.json();
      if (!chatRes.ok) throw new Error(chatData.detail || 'Chat failed');
      const echoReply = chatData.response;
      const ttsRes = await fetch(`${BACKEND_URL}/api/text-to-speech`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: echoReply, voice_id: VOICE_IDS[language] }),
      });
      const ttsData = await ttsRes.json();
      if (!ttsRes.ok) throw new Error(ttsData.detail || 'TTS failed');
      if (!isActiveRef.current) return;
      setCallState('speaking');
      setStatusText('Echo is speaking...');
      await playAudio(ttsData.audio_base64);
      if (isActiveRef.current) {
        setCallState('listening');
        setStatusText('Listening...');
        startRecording();
      }
    } catch (err: any) {
      console.error('[Pipeline]', err.message);
      setStatusText(err.message?.slice(0, 60) || 'Something went wrong');
      if (isActiveRef.current) { setCallState('listening'); setTimeout(() => startRecording(), 1500); }
    }
  };

  const playAudio = async (b64: string) => {
    await cleanupSound();
    await Audio.setAudioModeAsync({ allowsRecordingIOS: false, playsInSilentModeIOS: true, staysActiveInBackground: true });
    const path = `${FileSystem.documentDirectory}echo_reply.mp3`;
    await FileSystem.writeAsStringAsync(path, b64, { encoding: FileSystem.EncodingType.Base64 });
    const { sound } = await Audio.Sound.createAsync({ uri: path });
    soundRef.current = sound;
    return new Promise<void>((resolve) => {
      sound.setOnPlaybackStatusUpdate((st) => {
        if (st.isLoaded && st.didJustFinish) { sound.unloadAsync().catch(() => {}); soundRef.current = null; resolve(); }
      });
      sound.playAsync().catch(() => resolve());
    });
  };

  const startCall = async () => {
    const { status } = await Audio.requestPermissionsAsync();
    if (status !== 'granted') { Alert.alert('Microphone Permission', 'Echo needs mic access to hear you.'); return; }
    isActiveRef.current = true;
    setCallState('listening');
    setStatusText('Listening...');
    startRecording();
  };

  const endCall = async () => {
    isActiveRef.current = false;
    await cleanupRecording();
    await cleanupSound();
    setCallState('idle');
    setStatusText('Tap to start talking');
    setIsMuted(false);
  };

  const handleMute = async () => {
    const muted = !isMuted;
    setIsMuted(muted);
    if (muted && callState === 'listening') { await cleanupRecording(); setStatusText('Muted'); }
    else if (!muted && callState === 'listening') { setStatusText('Listening...'); startRecording(); }
  };

  const handleOrbPress = async () => {
    if (callState === 'speaking') { await cleanupSound(); setCallState('listening'); setStatusText('Listening...'); startRecording(); }
    else if (callState === 'listening') { processRecording(); }
    else if (callState === 'idle') { startCall(); }
  };

  const isInCall = callState !== 'idle';
  const [, , , cR] = ORB_COLORS[callState];

  return (
    <LinearGradient colors={['#EDE5FF', '#F8E8FF', '#FFF0EC']} style={styles.gradient}>
      <SafeAreaView style={styles.safe}>
        {/* Top Bar */}
        <View style={styles.topBar}>
          <TouchableOpacity
            testID="language-toggle"
            style={styles.langPill}
            onPress={() => setLanguage(l => l === 'en' ? 'hi' : 'en')}
            activeOpacity={0.8}
          >
            <Languages size={13} color="#7C5CBF" />
            <Text style={styles.langText}>{language === 'en' ? 'EN' : 'हि'}</Text>
          </TouchableOpacity>
          <Text style={styles.buddyName}>{buddyName}</Text>
          <View style={styles.modeRow}>
            {MODES.map(m => (
              <TouchableOpacity
                key={m.key}
                testID={`mode-${m.key}`}
                style={[styles.modePill, mode === m.key && styles.modePillOn]}
                onPress={() => setMode(m.key)}
                activeOpacity={0.8}
              >
                <Text style={[styles.modeTxt, mode === m.key && styles.modeTxtOn]}>{m.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Orb */}
        <Pressable testID="waveform-pressable" style={styles.orbSection} onPress={handleOrbPress}>
          <IridescentOrb state={callState} />
        </Pressable>

        {/* Status */}
        <View style={styles.statusRow}>
          {callState === 'listening' && (
            <View style={[styles.listeningDot, { backgroundColor: cR }]} />
          )}
          <Text testID="call-status-text" style={styles.statusTxt}>{statusText}</Text>
        </View>

        {/* Controls */}
        <View style={styles.controls}>
          {isInCall ? (
            <>
              <TouchableOpacity
                testID="mute-button"
                style={[styles.smallBtn, isMuted && styles.smallBtnMuted]}
                onPress={handleMute}
                activeOpacity={0.85}
              >
                {isMuted
                  ? <MicOff size={20} color="rgba(45,27,105,0.5)" />
                  : <Mic size={20} color="#7C5CBF" />}
              </TouchableOpacity>
              <TouchableOpacity
                testID="main-mic-button"
                style={[
                  styles.bigBtn,
                  callState === 'listening' && styles.bigBtnListening,
                  callState === 'speaking' && styles.bigBtnSpeaking,
                  callState === 'processing' && styles.bigBtnProcessing,
                ]}
                onPress={handleOrbPress}
                activeOpacity={0.85}
              >
                <Mic size={26} color="#FFFFFF" />
              </TouchableOpacity>
              <TouchableOpacity
                testID="end-call-button"
                style={styles.endBtn}
                onPress={endCall}
                activeOpacity={0.85}
              >
                <PhoneOff size={20} color="#FFFFFF" />
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity
              testID="start-call-button"
              style={styles.startBtn}
              onPress={startCall}
              activeOpacity={0.85}
            >
              <Mic size={20} color="#FFFFFF" />
              <Text style={styles.startBtnTxt}>Start Talking</Text>
            </TouchableOpacity>
          )}
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  safe: { flex: 1, alignItems: 'center', paddingHorizontal: 20, paddingTop: 4, paddingBottom: 8 },

  topBar: { width: '100%', alignItems: 'center', gap: 10, marginBottom: 8 },
  langPill: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6,
    backgroundColor: 'rgba(124,92,191,0.1)', borderWidth: 1, borderColor: 'rgba(124,92,191,0.3)',
  },
  langText: { fontSize: 12, fontWeight: '700', color: '#7C5CBF' },
  buddyName: { fontSize: 15, fontWeight: '700', color: '#2D1B69', letterSpacing: 0.5 },
  modeRow: { flexDirection: 'row', gap: 8 },
  modePill: {
    paddingHorizontal: 13, paddingVertical: 6, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.55)', borderWidth: 1, borderColor: 'rgba(200,185,255,0.4)',
  },
  modePillOn: { backgroundColor: 'rgba(124,92,191,0.15)', borderColor: 'rgba(124,92,191,0.5)' },
  modeTxt: { fontSize: 12, fontWeight: '600', color: 'rgba(45,27,105,0.45)' },
  modeTxtOn: { color: '#7C5CBF' },

  orbSection: { flex: 1, alignItems: 'center', justifyContent: 'center' },

  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginVertical: 12, minHeight: 26 },
  statusTxt: { fontSize: 15, color: 'rgba(45,27,105,0.65)', fontWeight: '500', textAlign: 'center' },
  listeningDot: { width: 8, height: 8, borderRadius: 4 },

  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 20, paddingBottom: 4, width: '100%' },
  smallBtn: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.7)', borderWidth: 1, borderColor: 'rgba(200,185,255,0.4)',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#7C5CBF', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 10, elevation: 3,
  },
  smallBtnMuted: { backgroundColor: 'rgba(255,255,255,0.45)', borderColor: 'rgba(45,27,105,0.2)' },
  bigBtn: {
    width: 68, height: 68, borderRadius: 34,
    backgroundColor: 'rgba(124,92,191,0.25)', borderWidth: 1.5, borderColor: '#7C5CBF',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#7C5CBF', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.25, shadowRadius: 14, elevation: 6,
  },
  bigBtnListening: { backgroundColor: '#7C5CBF' },
  bigBtnSpeaking: { backgroundColor: '#FF8E72', borderColor: '#FF8E72' },
  bigBtnProcessing: { backgroundColor: 'rgba(124,92,191,0.15)' },
  endBtn: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: '#FF6B6B',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#FF6B6B', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 4,
  },
  startBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: '#7C5CBF', borderRadius: 100,
    paddingVertical: 16, paddingHorizontal: 36,
    shadowColor: '#7C5CBF', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.35, shadowRadius: 14, elevation: 8,
  },
  startBtnTxt: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
});
