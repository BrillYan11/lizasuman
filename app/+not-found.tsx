import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors, Fonts } from '../constants/Colors';

export default function NotFoundScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Text style={styles.code}>404</Text>
      <Text style={styles.title}>Page Not Found</Text>
      <Text style={styles.subtitle}>
        We could not find that page. Head back to browse fresh suman.
      </Text>
      <Pressable
        style={styles.btn}
        accessibilityRole="button"
        onPress={() => router.replace('/')}
      >
        <Text style={styles.btnText}>Back to Catalog</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  code: { fontFamily: Fonts.display, fontSize: 48, fontWeight: '700', color: Colors.primary },
  title: { fontFamily: Fonts.display, fontSize: 22, fontWeight: '700', color: Colors.text },
  subtitle: { fontFamily: Fonts.body, fontSize: 14, color: Colors.muted, textAlign: 'center', maxWidth: 320 },
  btn: {
    marginTop: 8,
    backgroundColor: Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
  },
  btnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
});
