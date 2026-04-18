import { THEME } from '@/lib/theme';
import { Stack } from 'expo-router';
import { ShieldCheck, Activity, Globe, Lock, MoonStar, SunMedium } from 'lucide-react-native';
import { useColorScheme } from 'nativewind';
import * as React from 'react';
import { Image, type ImageStyle, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { BACKEND_URL } from '@/lib/api';

const LOGO = {
  light: require('@/assets/images/react-native-reusables-light.png'),
  dark: require('@/assets/images/react-native-reusables-dark.png'),
};

const SCREEN_OPTIONS = {
  light: {
    title: 'PureLock',
    headerTransparent: true,
    headerShadowVisible: false,
    headerStyle: { backgroundColor: THEME.light.background },
    headerRight: () => <ThemeToggle />,
  },
  dark: {
    title: 'PureLock',
    headerTransparent: true,
    headerShadowVisible: false,
    headerStyle: { backgroundColor: THEME.dark.background },
    headerRight: () => <ThemeToggle />,
  },
};

const LOGO_STYLE: ImageStyle = {
  height: 64,
  width: 64,
};

const FEATURES = [
  {
    title: 'Filtered browsing',
    text: 'Keeps browsing cleaner with safer search defaults and domain protection.',
    icon: Globe,
  },
  {
    title: 'Live protection status',
    text: 'Shows whether the shield is active and whether your backend is reachable.',
    icon: ShieldCheck,
  },
  {
    title: 'Private by default',
    text: 'A simple foundation for a real app without the starter template clutter.',
    icon: Lock,
  },
];

export default function Screen() {
  const { colorScheme } = useColorScheme();
  const [backendMessage, setBackendMessage] = React.useState('Checking backend...');
  const [status, setStatus] = React.useState<'loading' | 'online' | 'offline'>('loading');

  React.useEffect(() => {
    let mounted = true;

    async function loadStatus() {
      try {
        const response = await fetch(`${BACKEND_URL}/`, {
          headers: { 'ngrok-skip-browser-warning': 'true' },
        });
        const text = await response.text();
        if (!mounted) return;
        setBackendMessage(text);
        setStatus('online');
      } catch (error) {
        if (!mounted) return;
        setBackendMessage(error instanceof Error ? error.message : 'Backend unavailable');
        setStatus('offline');
      }
    }

    loadStatus();
    return () => {
      mounted = false;
    };
  }, []);

  const palette = colorScheme === 'dark' ? THEME.dark : THEME.light;
  const isOnline = status === 'online';

  return (
    <>
      <Stack.Screen options={SCREEN_OPTIONS[colorScheme ?? 'light']} />
      <ScrollView
        style={{ flex: 1, backgroundColor: palette.background }}
        contentContainerStyle={{ padding: 20, paddingTop: 96, gap: 20 }}
      >
        <View
          style={{
            borderRadius: 28,
            padding: 24,
            backgroundColor: colorScheme === 'dark' ? '#111827' : '#0f172a',
            gap: 16,
          }}
        >
          <Image source={LOGO[colorScheme ?? 'light']} style={LOGO_STYLE} resizeMode="contain" />
          <Text style={{ color: '#d4af37', fontSize: 12, fontWeight: '600', letterSpacing: 1.2 }}>
            REAL APP PREVIEW
          </Text>
          <Text style={{ color: '#f8fafc', fontSize: 30, fontWeight: '700', lineHeight: 38 }}>
            PureLock now loads as the actual app runtime only.
          </Text>
          <Text style={{ color: '#cbd5e1', fontSize: 15, lineHeight: 24 }}>
            The component preview server has been bypassed. This screen comes from the real Expo app in the repo and is wired to the backend environment.
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            <StatusPill label={isOnline ? 'Backend online' : status === 'loading' ? 'Checking backend' : 'Backend offline'} tone={isOnline ? 'success' : status === 'loading' ? 'neutral' : 'danger'} />
            <StatusPill label="Expo web runtime" tone="neutral" />
            <StatusPill label="No component preview" tone="neutral" />
          </View>
        </View>

        <View
          style={{
            borderRadius: 24,
            padding: 20,
            backgroundColor: palette.card,
            borderWidth: 1,
            borderColor: palette.border,
            gap: 14,
          }}
        >
          <Text style={{ color: palette.foreground, fontSize: 20, fontWeight: '700' }}>System status</Text>
          <View style={{ gap: 10 }}>
            <MetricRow label="Backend URL" value={BACKEND_URL} />
            <MetricRow label="Backend response" value={backendMessage} />
            <MetricRow label="Preview mode" value="Real Expo app on port 4173" />
          </View>
        </View>

        <View style={{ gap: 12 }}>
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <View
                key={feature.title}
                style={{
                  borderRadius: 22,
                  padding: 18,
                  backgroundColor: palette.card,
                  borderWidth: 1,
                  borderColor: palette.border,
                  flexDirection: 'row',
                  gap: 14,
                }}
              >
                <View
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 14,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: colorScheme === 'dark' ? '#1f2937' : '#f1f5f9',
                  }}
                >
                  <Icon size={20} color={colorScheme === 'dark' ? '#d4af37' : '#0f172a'} />
                </View>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={{ color: palette.foreground, fontSize: 16, fontWeight: '600' }}>{feature.title}</Text>
                  <Text style={{ color: palette.mutedForeground, fontSize: 14, lineHeight: 21 }}>{feature.text}</Text>
                </View>
              </View>
            );
          })}
        </View>

        <TouchableOpacity
          activeOpacity={0.85}
          style={{
            borderRadius: 18,
            paddingVertical: 16,
            alignItems: 'center',
            backgroundColor: colorScheme === 'dark' ? '#d4af37' : '#0f172a',
          }}
        >
          <Text style={{ color: colorScheme === 'dark' ? '#111827' : '#ffffff', fontSize: 15, fontWeight: '700' }}>
            Repo cleaned to real app path
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </>
  );
}

function StatusPill({ label, tone }: { label: string; tone: 'success' | 'danger' | 'neutral' }) {
  const styles = {
    success: { backgroundColor: 'rgba(34,197,94,0.14)', color: '#4ade80' },
    danger: { backgroundColor: 'rgba(239,68,68,0.14)', color: '#f87171' },
    neutral: { backgroundColor: 'rgba(255,255,255,0.12)', color: '#e2e8f0' },
  }[tone];

  return (
    <View style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, backgroundColor: styles.backgroundColor }}>
      <Text style={{ color: styles.color, fontSize: 12, fontWeight: '600' }}>{label}</Text>
    </View>
  );
}

function MetricRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ gap: 4 }}>
      <Text style={{ color: '#64748b', fontSize: 12, fontWeight: '600', letterSpacing: 0.6 }}>{label.toUpperCase()}</Text>
      <Text style={{ color: '#0f172a', fontSize: 14, lineHeight: 21 }}>{value}</Text>
    </View>
  );
}

const THEME_ICONS = {
  light: SunMedium,
  dark: MoonStar,
};

function ThemeToggle() {
  const { colorScheme, toggleColorScheme } = useColorScheme();
  const IconComponent = THEME_ICONS[colorScheme ?? 'light'];

  return (
    <TouchableOpacity onPress={toggleColorScheme} style={{ padding: 8, marginRight: 8 }}>
      <IconComponent size={20} color={colorScheme === 'dark' ? '#f8fafc' : '#0f172a'} />
    </TouchableOpacity>
  );
}
