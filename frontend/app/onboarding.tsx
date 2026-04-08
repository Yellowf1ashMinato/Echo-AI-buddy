import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, RadialGradient, Stop, Defs } from 'react-native-svg';

const ORB = 90;

function EchoOrb() {
  return (
    <Svg width={ORB} height={ORB}>
      <Defs>
        <RadialGradient id="onbGlow" cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor="#A98FDF" stopOpacity="0.55" />
          <Stop offset="100%" stopColor="#7C5CBF" stopOpacity="0" />
        </RadialGradient>
        <RadialGradient id="onbOrb" cx="37%" cy="33%" r="72%">
          <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
          <Stop offset="16%" stopColor="#E0D4FF" stopOpacity="0.9" />
          <Stop offset="48%" stopColor="#A98FDF" stopOpacity="1" />
          <Stop offset="82%" stopColor="#7C5CBF" stopOpacity="1" />
          <Stop offset="100%" stopColor="#5A3F9E" stopOpacity="1" />
        </RadialGradient>
        <RadialGradient id="onbShim" cx="68%" cy="70%" r="42%">
          <Stop offset="0%" stopColor="#AAEEFF" stopOpacity="0.4" />
          <Stop offset="100%" stopColor="#AAEEFF" stopOpacity="0" />
        </RadialGradient>
        <RadialGradient id="onbSpec" cx="33%" cy="28%" r="28%">
          <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.7" />
          <Stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Circle cx={ORB / 2} cy={ORB / 2} r={ORB / 2} fill="url(#onbGlow)" />
      <Circle cx={ORB / 2} cy={ORB / 2} r={ORB * 0.41} fill="url(#onbOrb)" />
      <Circle cx={ORB / 2} cy={ORB / 2} r={ORB * 0.41} fill="url(#onbShim)" />
      <Circle cx={ORB / 2} cy={ORB / 2} r={ORB * 0.41} fill="url(#onbSpec)" />
    </Svg>
  );
}

export default function Onboarding() {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 900, useNativeDriver: true }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.06, duration: 2200, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1.0, duration: 2200, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const handleReturning = async () => {
    const buddyId = await AsyncStorage.getItem('buddy_id');
    if (buddyId) { router.replace('/(tabs)/call'); } else { router.replace('/buddy-create'); }
  };

  const handleNew = () => router.push('/buddy-create');

  return (
    <LinearGradient colors={['#EDE5FF', '#F5EEFF', '#FFF0EC']} style={{ flex: 1 }}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.container}>
          <Animated.View style={[styles.content, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>

            <Animated.View style={[styles.orbWrap, { transform: [{ scale: pulseAnim }] }]}>
              <EchoOrb />
            </Animated.View>

            <Text style={styles.appName}>echo</Text>
            <Text style={styles.heading}>Hey… have we{`\n`}met before?</Text>
            <Text style={styles.subtext}>
              Echo remembers you and picks up right where you left off.
            </Text>
          </Animated.View>

          <Animated.View style={[styles.buttons, { opacity: fadeAnim }]}>
            <TouchableOpacity
              testID="continue-buddy-btn"
              style={styles.primaryBtn}
              onPress={handleReturning}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={['#7C5CBF', '#A98FDF']}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                style={styles.btnGrad}
              >
                <Text style={styles.primaryBtnText}>Continue with my buddy</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity
              testID="create-buddy-btn"
              style={styles.secondaryBtn}
              onPress={handleNew}
              activeOpacity={0.85}
            >
              <Text style={styles.secondaryBtnText}>Create a new buddy</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { flex: 1, alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 32, paddingVertical: 40 },
  content: { alignItems: 'center', flex: 1, justifyContent: 'center' },
  orbWrap: { marginBottom: 24 },
  appName: { fontSize: 18, fontWeight: '700', color: 'rgba(45,27,105,0.5)', letterSpacing: 5, marginBottom: 28, textTransform: 'lowercase' },
  heading: { fontSize: 36, fontWeight: '800', color: '#2D1B69', textAlign: 'center', lineHeight: 44, marginBottom: 16 },
  subtext: { fontSize: 16, color: 'rgba(45,27,105,0.5)', textAlign: 'center', lineHeight: 24, paddingHorizontal: 16 },
  buttons: { width: '100%', gap: 12 },
  primaryBtn: {
    borderRadius: 100, overflow: 'hidden',
    shadowColor: '#7C5CBF', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.35, shadowRadius: 14, elevation: 8,
  },
  btnGrad: { paddingVertical: 18, alignItems: 'center', borderRadius: 100 },
  primaryBtnText: { fontSize: 17, fontWeight: '700', color: '#FFFFFF' },
  secondaryBtn: {
    backgroundColor: 'rgba(255,255,255,0.7)', borderRadius: 100,
    paddingVertical: 18, alignItems: 'center',
    borderWidth: 1.5, borderColor: 'rgba(200,185,255,0.4)',
  },
  secondaryBtnText: { fontSize: 17, fontWeight: '600', color: '#2D1B69' },
});
