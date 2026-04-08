import { Tabs } from 'expo-router';
import { View, StyleSheet } from 'react-native';
import { Home, Gamepad2, Mic, Crown } from 'lucide-react-native';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: '#7C5CBF',
        tabBarInactiveTintColor: 'rgba(45,27,105,0.38)',
        tabBarLabelStyle: styles.label,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <Home color={color} size={21} />,
        }}
      />
      <Tabs.Screen
        name="games"
        options={{
          title: 'Games',
          tabBarIcon: ({ color }) => <Gamepad2 color={color} size={21} />,
        }}
      />
      <Tabs.Screen
        name="call"
        options={{
          title: 'Echo',
          tabBarIcon: ({ focused }) => (
            <View style={[styles.echoBtn, focused && styles.echoBtnActive]}>
              <Mic size={22} color={focused ? '#FFFFFF' : '#7C5CBF'} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="premium"
        options={{
          title: 'Premium',
          tabBarIcon: ({ color }) => <Crown color={color} size={21} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: 'rgba(255,248,255,0.97)',
    borderTopColor: 'rgba(200,185,255,0.3)',
    borderTopWidth: 1,
    height: 80,
    paddingBottom: 18,
    paddingTop: 8,
    shadowColor: '#7C5CBF',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 10,
  },
  label: { fontSize: 11, fontWeight: '600' },
  echoBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(124,92,191,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -10,
    borderWidth: 1.5,
    borderColor: 'rgba(124,92,191,0.35)',
  },
  echoBtnActive: {
    backgroundColor: '#7C5CBF',
    borderColor: '#7C5CBF',
    shadowColor: '#7C5CBF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 8,
  },
});
