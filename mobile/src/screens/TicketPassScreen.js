import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  SafeAreaView, StatusBar
} from 'react-native';

export default function TicketPassScreen({ route, navigation }) {
  const { booking, ticket } = route.params;

  const seatsList = (booking?.booked_seats || []).map(bs => `${bs.seat_number} (${bs.tier})`).join(', ');

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0D121F" />

      {/* Top Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.navigate('Home')}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.backBtnIcon}>‹</Text>
          <Text style={styles.backBtnText}>Home</Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Digital Boarding Pass</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.successBadge}>
          <View style={styles.successIconCircle}>
            <Text style={styles.successIcon}>✓</Text>
          </View>
          <Text style={styles.successTitle}>Booking Confirmed!</Text>
          <Text style={styles.successSub}>Present this digital pass at the cinema entrance</Text>
        </View>

        {/* Boarding Pass Card */}
        <View style={styles.passCard}>
          <View style={styles.passHeader}>
            <View>
              <Text style={styles.brandTitle}>CINE<Text style={{ color: '#F59E0B' }}>VERSE</Text></Text>
              <Text style={styles.brandSub}>LUXE MOBILE BOARDING PASS</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.refLabel}>BOOKING REF</Text>
              <Text style={styles.refVal}>{booking?.booking_reference}</Text>
            </View>
          </View>

          <View style={styles.passBody}>
            <Text style={styles.movieTitle}>{booking?.movie_title}</Text>

            {/* Symmetrical 2x2 Key-Value Details Grid */}
            <View style={styles.detailsGrid}>
              <View style={styles.detailCol}>
                <Text style={styles.detailLabel}>THEATRE & SCREEN</Text>
                <Text style={styles.detailVal} numberOfLines={1}>{booking?.theatre_name}</Text>
                <Text style={styles.detailSub}>{booking?.screen_name}</Text>
              </View>

              <View style={styles.detailCol}>
                <Text style={styles.detailLabel}>DATE & TIME</Text>
                <Text style={[styles.detailVal, { color: '#10B981' }]}>{booking?.show_date}</Text>
                <Text style={styles.detailSub}>{booking?.start_time}</Text>
              </View>

              <View style={styles.detailCol}>
                <Text style={styles.detailLabel}>CONFIRMED SEATS</Text>
                <Text style={[styles.detailVal, { color: '#F59E0B' }]} numberOfLines={2}>
                  {seatsList || 'General'}
                </Text>
              </View>

              <View style={styles.detailCol}>
                <Text style={styles.detailLabel}>AMOUNT PAID</Text>
                <Text style={[styles.detailVal, { color: '#10B981' }]}>₹{booking?.total_amount}</Text>
                <Text style={styles.detailSub}>Payment Verified</Text>
              </View>
            </View>

            {/* Symmetrically Aligned QR Code for Gate Scanner */}
            <View style={styles.qrContainer}>
              <View style={styles.qrBox}>
                <View style={styles.qrGrid}>
                  {[...Array(25)].map((_, i) => (
                    <View
                      key={i}
                      style={[
                        styles.qrDot,
                        { backgroundColor: (i % 2 === 0 || i % 5 === 0) ? '#000000' : '#FFFFFF' }
                      ]}
                    />
                  ))}
                </View>
              </View>
              <Text style={styles.qrNote}>SCAN AT CINEMA TURNSTILE</Text>
              <Text style={styles.qrTicketNum}>Ticket: {ticket?.ticket_number || 'TCK-CONFIRMED'}</Text>
            </View>
          </View>
        </View>

        {/* Action Buttons */}
        <TouchableOpacity
          style={styles.doneBtn}
          activeOpacity={0.85}
          onPress={() => navigation.navigate('Home')}
        >
          <Text style={styles.doneBtnText}>Back to Movies ➔</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.viewTicketsBtn}
          activeOpacity={0.85}
          onPress={() => navigation.navigate('MyBookings')}
        >
          <Text style={styles.viewTicketsText}>View All My Passes 🎟️</Text>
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
  successBadge: {
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 6,
  },
  successIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.4)',
  },
  successIcon: {
    color: '#10B981',
    fontSize: 22,
    fontWeight: '900',
  },
  successTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '900',
    marginBottom: 4,
  },
  successSub: {
    color: '#9CA3AF',
    fontSize: 12,
    textAlign: 'center',
  },
  passCard: {
    backgroundColor: '#111827',
    borderWidth: 1,
    borderColor: '#243049',
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 20,
  },
  passHeader: {
    backgroundColor: '#0D121F',
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#243049',
  },
  brandTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  brandSub: {
    fontSize: 8,
    color: '#64748B',
    letterSpacing: 1,
    marginTop: 2,
  },
  refLabel: {
    color: '#64748B',
    fontSize: 8.5,
    fontWeight: '700',
  },
  refVal: {
    color: '#F59E0B',
    fontSize: 11,
    fontWeight: '800',
    fontFamily: 'monospace',
    marginTop: 2,
  },
  passBody: {
    padding: 16,
  },
  movieTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '900',
    marginBottom: 16,
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  detailCol: {
    width: '48%',
    marginBottom: 14,
  },
  detailLabel: {
    color: '#64748B',
    fontSize: 9,
    fontWeight: '800',
    marginBottom: 3,
  },
  detailVal: {
    color: '#E2E8F0',
    fontSize: 13,
    fontWeight: '800',
  },
  detailSub: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 2,
  },
  qrContainer: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  qrBox: {
    width: 104,
    height: 104,
    backgroundColor: '#000000',
    padding: 6,
    borderRadius: 6,
    marginBottom: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrGrid: {
    width: 90,
    height: 90,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignContent: 'space-between',
  },
  qrDot: {
    width: 16,
    height: 16,
    borderRadius: 2,
  },
  qrNote: {
    color: '#000000',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  qrTicketNum: {
    color: '#64748B',
    fontSize: 9.5,
    marginTop: 3,
    fontWeight: '600',
  },
  doneBtn: {
    backgroundColor: '#F59E0B',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 10,
  },
  doneBtnText: {
    color: '#0B0F17',
    fontWeight: '900',
    fontSize: 15,
  },
  viewTicketsBtn: {
    backgroundColor: '#162032',
    borderWidth: 1,
    borderColor: '#243049',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  viewTicketsText: {
    color: '#F59E0B',
    fontWeight: '700',
    fontSize: 14,
  },
});
