import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Alert, SafeAreaView, ActivityIndicator, StatusBar
} from 'react-native';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function MyBookingsScreen({ navigation }) {
  const { isAuthenticated } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      navigation.navigate('Login');
      return;
    }
    fetchBookings();
  }, [isAuthenticated]);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const data = await api.bookings.getUserBookings();
      setBookings(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = (booking) => {
    const refund = (booking.total_amount * 0.85).toFixed(2);
    Alert.alert(
      "Cancel Ticket?",
      `Are you sure you want to cancel ${booking.movie_title}? You will receive an 85% refund of ₹${refund}.`,
      [
        { text: "Keep Ticket", style: "cancel" },
        {
          text: "Confirm Cancel",
          style: "destructive",
          onPress: async () => {
            try {
              await api.bookings.cancelBooking(booking.id, "Mobile user cancellation");
              Alert.alert("Cancelled", `Refund of ₹${refund} has been initiated.`);
              fetchBookings();
            } catch (err) {
              Alert.alert("Error", err.message || "Failed to cancel");
            }
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0D121F" />

      {/* Top Header with Back Navigation */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.navigate('Home')}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.backBtnIcon}>‹</Text>
          <Text style={styles.backBtnText}>Home</Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>My Cinema Passes</Text>

        <TouchableOpacity
          style={styles.refreshBtn}
          onPress={fetchBookings}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.refreshIcon}>🔄</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {loading ? (
          <ActivityIndicator size="large" color="#F59E0B" style={{ marginTop: 40 }} />
        ) : bookings.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>🎟️</Text>
            <Text style={styles.emptyTitle}>No Cinema Passes Yet</Text>
            <Text style={styles.emptySub}>Explore movies and book your favorite seats!</Text>
            <TouchableOpacity
              style={styles.exploreBtn}
              onPress={() => navigation.navigate('Home')}
            >
              <Text style={styles.exploreBtnText}>Browse Movies ➔</Text>
            </TouchableOpacity>
          </View>
        ) : (
          bookings.map((b) => {
            const seats = (b.booked_seats || []).map(s => `${s.seat_number}`).join(', ');
            const isConfirmed = b.status === 'confirmed';

            return (
              <View key={b.id} style={styles.ticketCard}>
                <View style={styles.ticketTop}>
                  <View style={styles.ticketLeft}>
                    <Text style={styles.movieTitle} numberOfLines={1}>{b.movie_title}</Text>
                    <Text style={styles.theatreSub} numberOfLines={1}>{b.theatre_name} • {b.screen_name}</Text>
                    <Text style={styles.timeText}>📅 {b.show_date} • ⏰ {b.start_time}</Text>
                    <Text style={styles.seatsText}>Seats: {seats || 'General'}</Text>
                  </View>

                  <View style={styles.ticketRight}>
                    <View style={[
                      styles.statusBadge,
                      { backgroundColor: isConfirmed ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)' },
                      { borderColor: isConfirmed ? 'rgba(16, 185, 129, 0.4)' : 'rgba(239, 68, 68, 0.4)' }
                    ]}>
                      <Text style={[styles.statusText, { color: isConfirmed ? '#10B981' : '#EF4444' }]}>
                        {b.status.toUpperCase()}
                      </Text>
                    </View>
                    <Text style={styles.priceText}>₹{b.total_amount}</Text>
                  </View>
                </View>

                {isConfirmed && (
                  <View style={styles.actionRow}>
                    <TouchableOpacity
                      style={styles.cancelBtn}
                      activeOpacity={0.8}
                      onPress={() => handleCancel(b)}
                    >
                      <Text style={styles.cancelBtnText}>Cancel Ticket (85% Refund)</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            );
          })
        )}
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
  refreshBtn: {
    padding: 4,
  },
  refreshIcon: {
    fontSize: 18,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  emptyCard: {
    backgroundColor: '#131B2A',
    borderWidth: 1,
    borderColor: '#1E293B',
    padding: 30,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 40,
  },
  emptyIcon: {
    fontSize: 40,
    marginBottom: 12,
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 6,
  },
  emptySub: {
    color: '#9CA3AF',
    fontSize: 13,
    marginBottom: 20,
    textAlign: 'center',
  },
  exploreBtn: {
    backgroundColor: '#F59E0B',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  exploreBtnText: {
    color: '#0B0F17',
    fontWeight: '800',
    fontSize: 13,
  },
  ticketCard: {
    backgroundColor: '#131B2A',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
  },
  ticketTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  ticketLeft: {
    flex: 1,
    marginRight: 12,
  },
  movieTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
    marginBottom: 3,
  },
  theatreSub: {
    color: '#9CA3AF',
    fontSize: 11.5,
    marginBottom: 6,
  },
  timeText: {
    color: '#10B981',
    fontSize: 11.5,
    fontWeight: '700',
    marginBottom: 4,
  },
  seatsText: {
    color: '#F59E0B',
    fontSize: 12,
    fontWeight: '800',
  },
  ticketRight: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginBottom: 8,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '800',
  },
  priceText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '900',
  },
  actionRow: {
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
    paddingTop: 10,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  cancelBtn: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.4)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  cancelBtnText: {
    color: '#EF4444',
    fontSize: 11,
    fontWeight: '700',
  },
});
