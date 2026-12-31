import React from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { Colors, Fonts } from '../constants/Colors';

export default function TermsScreen() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Terms of Service</Text>
      <Text style={styles.updated}>Effective: December 31, 2026</Text>

      <Text style={styles.heading}>1. Ordering & Availability</Text>
      <Text style={styles.body}>
        All suman products are freshly prepared in limited daily batches. Prices are displayed in
        Philippine Pesos (₱) and are subject to stock availability at the time of confirmation.
      </Text>

      <Text style={styles.heading}>2. Delivery & Accuracy</Text>
      <Text style={styles.body}>
        You are responsible for providing an accurate delivery address and active contact number.
        Delivery times are estimates and may vary due to weather, traffic, or batch preparation.
      </Text>

      <Text style={styles.heading}>3. Cancellations & Refunds</Text>
      <Text style={styles.body}>
        Orders may be cancelled before they are confirmed by the vendor. Because food items are
        perishable, confirmed or dispatched orders cannot be returned except in cases of damaged or
        incorrect items.
      </Text>

      <Text style={styles.heading}>4. Acceptable Use</Text>
      <Text style={styles.body}>
        You agree not to submit fraudulent orders, abuse automated forms, or attempt unauthorized
        access to vendor or delivery dashboards.
      </Text>

      <Text style={styles.heading}>5. Limitation of Liability</Text>
      <Text style={styles.body}>
        SumanExpress is provided on an &ldquo;as is&rdquo; basis. To the fullest extent permitted
        by law, our liability for any order issue is limited to the total amount paid for that
        order.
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
