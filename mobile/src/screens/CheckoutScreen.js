import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Alert, SafeAreaView, ActivityIndicator, StatusBar
} from 'react-native';
import { api } from '../api/client';

export default function CheckoutScreen({ route, navigation }) {
  const { bookingRef, totalAmount, movieTitle, showDate, startTime, seatCount } = route.params;

  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [upiId, setUpiId] = useState('customer@okaxis');
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes hold
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const handlePay = async () => {
    if (timeLeft <= 0) {
      Alert.alert("Expired", "Your seat reservation hold has expired. Please select seats again.");
      navigation.goBack();
      return;
    }

    setPaying(true);
    try {
      const res = await api.checkout.processPayment(bookingRef, paymentMethod, { upi_id: upiId });
      navigation.navigate('TicketPass', {
        booking: res.booking,
        ticket: res.ticket,
      });
    } catch (e) {
      Alert.alert("Payment Error", e.message || "Failed to process payment");
    } finally {
      setPaying(false);
    }
  };

  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;
  const timeFormatted = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0D121F" />

      {/* Top Header with Back Navigation */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.backBtnIcon}>‹</Text>
          <Text style={styles.backBtnText}>Seats</Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Checkout & Payment</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Countdown Hold Timer */}
        <View style={styles.timerCard}>
          <Text style={styles.timerLabel}>⏰ SEATS HELD EXCLUSIVELY FOR YOU</Text>
          <Text style={styles.timerValue}>{timeFormatted}</Text>
          <Text style={styles.timerSub}>Complete checkout before timer expires to avoid seat release</Text>
        </View>

        {/* Order Summary */}
        <View style={styles.card}>
          <Text style={styles.cardHeader}>🎟️ Booking Summary</Text>
          <Text style={styles.movieTitle}>{movieTitle}</Text>
          <Text style={styles.summarySub}>📅 {showDate} • ⏰ {startTime}</Text>
          <View style={styles.seatBadge}>
            <Text style={styles.summarySeats}>{seatCount} Seat(s) Reserved</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.row}>
            <Text style={styles.rowLabel}>Total Payable (Taxes & Fees incl.)</Text>
            <Text style={styles.totalValue}>₹{totalAmount}</Text>
          </View>
        </View>

        {/* Payment Methods */}
        <View style={styles.card}>
          <Text style={styles.cardHeader}>💳 Select Payment Method</Text>

          <View style={styles.methodTabs}>
            <TouchableOpacity
              style={[
                styles.methodBtn,
                paymentMethod === 'upi' && styles.methodBtnActive,
                { marginRight: 10 }
              ]}
              onPress={() => setPaymentMethod('upi')}
            >
              <Text style={[styles.methodBtnText, paymentMethod === 'upi' && styles.methodBtnTextActive]}>
                📱 UPI / GPay
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.methodBtn,
                paymentMethod === 'card' && styles.methodBtnActive
              ]}
              onPress={() => setPaymentMethod('card')}
            >
              <Text style={[styles.methodBtnText, paymentMethod === 'card' && styles.methodBtnTextActive]}>
                💳 Credit / Debit
              </Text>
            </TouchableOpacity>
          </View>

          {paymentMethod === 'upi' ? (
            <View style={styles.methodContent}>
              <Text style={styles.inputLabel}>UPI ID / Virtual Payment Address</Text>
              <TextInput
                style={styles.input}
                value={upiId}
                onChangeText={setUpiId}
                placeholder="e.g. customer@okaxis"
                placeholderTextColor="#64748B"
                autoCapitalize="none"
              />
              <Text style={styles.sandboxNote}>⚡ Sandbox Mode: Simulates instant UPI clearance</Text>
            </View>
          ) : (
            <View style={styles.methodContent}>
              <Text style={styles.inputLabel}>Card Number (Test Simulation)</Text>
              <TextInput
                style={styles.input}
                value="4532 •••• •••• 8892"
                editable={false}
              />
              <Text style={styles.sandboxNote}>🔒 Sandbox Mode: Instant test authorization</Text>
            </View>
          )}
        </View>

        {/* Confirm Payment Button */}
        <TouchableOpacity
          style={styles.confirmBtn}
          disabled={paying}
          activeOpacity={0.85}
          onPress={handlePay}
        >
          {paying ? (
            <ActivityIndicator color="#0B0F17" />
          ) : (
            <Text style={styles.confirmBtnText}>Pay ₹{totalAmount} & Confirm ➔</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B0F17',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#0D121F',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  backBtnIcon: {
    color: '#F59E0B',
    fontSize: 22,
    fontWeight: '800',
    marginRight: 4,
    lineHeight: 22,
  },
  backBtnText: {
    color: '#F59E0B',
    fontSize: 14,
    fontWeight: '700',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    textAlign: 'center',
  },
  headerPlaceholder: {
    width: 60,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  timerCard: {
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
    borderWidth: 1,
    borderColor: '#F59E0B',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  timerLabel: {
    color: '#F59E0B',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  timerValue: {
    color: '#F59E0B',
    fontSize: 28,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  timerSub: {
    color: '#9CA3AF',
    fontSize: 11,
    marginTop: 4,
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#131B2A',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
  },
  cardHeader: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 12,
  },
  movieTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '900',
  },
  summarySub: {
    color: '#9CA3AF',
    fontSize: 12,
    marginTop: 4,
  },
  seatBadge: {
    backgroundColor: '#162032',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginTop: 8,
  },
  summarySeats: {
    color: '#F59E0B',
    fontSize: 12,
    fontWeight: '800',
  },
  divider: {
    height: 1,
    backgroundColor: '#1E293B',
    marginVertical: 14,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowLabel: {
    color: '#CBD5E1',
    fontSize: 13,
    fontWeight: '700',
    flex: 1,
    marginRight: 10,
  },
  totalValue: {
    color: '#10B981',
    fontSize: 20,
    fontWeight: '900',
  },
  methodTabs: {
    flexDirection: 'row',
    marginBottom: 14,
  },
  methodBtn: {
    flex: 1,
    backgroundColor: '#162032',
    borderWidth: 1,
    borderColor: '#243049',
    paddingVertical: 11,
    alignItems: 'center',
    borderRadius: 8,
  },
  methodBtnActive: {
    backgroundColor: '#1E293D',
    borderColor: '#F59E0B',
  },
  methodBtnText: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '700',
  },
  methodBtnTextActive: {
    color: '#F59E0B',
  },
  methodContent: {
    marginTop: 4,
  },
  inputLabel: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#162032',
    borderWidth: 1,
    borderColor: '#243049',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 44,
    color: '#FFFFFF',
    fontSize: 14,
  },
  sandboxNote: {
    color: '#64748B',
    fontSize: 10.5,
    marginTop: 6,
  },
  confirmBtn: {
    backgroundColor: '#F59E0B',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 6,
  },
  confirmBtnText: {
    color: '#0B0F17',
    fontSize: 15,
    fontWeight: '900',
  },
});
