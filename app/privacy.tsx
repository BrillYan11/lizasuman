import React from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { Colors, Fonts } from '../constants/Colors';

export default function PrivacyPolicyScreen() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Privacy Policy</Text>
      <Text style={styles.updated}>Effective: December 31, 2026</Text>

      <Text style={styles.heading}>1. Information We Collect</Text>
      <Text style={styles.body}>
        When you create an account or place an order on SumanExpress, we collect your name, email
        address, phone number, delivery address, optional GPS coordinates, and order history so we
        can prepare and deliver your order.
      </Text>

      <Text style={styles.heading}>2. How We Use Your Data</Text>
      <Text style={styles.body}>
        We use your information solely to process orders, coordinate deliveries with our kitchen
        and riders, show real-time order updates, and respond to support requests. We do not sell
        your personal data to third parties.
      </Text>

      <Text style={styles.heading}>3. Cookies & Local Storage</Text>
      <Text style={styles.body}>
        We use essential browser storage to keep you signed in and remember your cart and cookie
        preference. Optional privacy-friendly analytics only run if you choose &ldquo;Accept&rdquo;
        in the cookie banner.
      </Text>

      <Text style={styles.heading}>4. Data Storage & Security</Text>
      <Text style={styles.body}>
        Account authentication and order data are hosted on Supabase with Row-Level Security (RLS)
        and encrypted HTTPS connections.
      </Text>

      <Text style={styles.heading}>5. Your Rights & Contact</Text>
      <Text style={styles.body}>
        You may request access to, correction of, or deletion of your account data at any time by
        contacting the SumanExpress team through the vendor contact channel listed on your order.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 10, maxWidth: 720, width: '100%', alignSelf: 'center' },
  title: { fontFamily: Fonts.display, fontSize: 24, fontWeight: '700', color: Colors.text },
  updated: { fontFamily: Fonts.body, fontSize: 13, color: Colors.muted, marginBottom: 8 },
  heading: { fontFamily: Fonts.display, fontSize: 17, fontWeight: '700', color: Colors.primaryDark, marginTop: 10 },
  body: { fontFamily: Fonts.body, fontSize: 14, lineHeight: 21, color: Colors.text },
});
