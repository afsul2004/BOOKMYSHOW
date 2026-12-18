import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, Alert, SafeAreaView, StatusBar
} from 'react-native';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function SeatBookingScreen({ route, navigation }) {
  const { showId, movieTitle } = route.params;
  const { isAuthenticated } = useAuth();

  const [showData, setShowData] = useState(null);
  const [selectedSeatIds, setSelectedSeatIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [holding, setHolding] = useState(false);

  useEffect(() => {
    fetchSeats();
  }, [showId]);

  const fetchSeats = async () => {
    setLoading(true);
    try {
      const data = await api.seats.getShowSeats(showId);
      setShowData(data);
    } catch (e) {
      Alert.alert("Error", e.message || "Failed to load seats");
    } finally {
      setLoading(false);
    }
  };

  const handleSeatToggle = (seat) => {
    if (seat.status === 'booked' || seat.status === 'held') return;
    if (selectedSeatIds.includes(seat.id)) {
      setSelectedSeatIds(selectedSeatIds.filter((id) => id !== seat.id));
    } else {
      if (selectedSeatIds.length >= 10) {
        Alert.alert("Limit Reached", "You can select up to 10 seats per booking.");
        return;
      }
      setSelectedSeatIds([...selectedSeatIds, seat.id]);
    }
  };

  const handleHoldAndPay = async () => {
    if (!isAuthenticated) {
      navigation.navigate('Login');
      return;
    }
    if (selectedSeatIds.length === 0) {
      Alert.alert("Select Seats", "Please tap to select at least one seat.");
      return;
    }

    setHolding(true);
    try {
      const res = await api.seats.holdSeats(showId, selectedSeatIds);
      navigation.navigate('Checkout', {
        bookingRef: res.booking_reference,
        totalAmount: res.total_amount,
        movieTitle: showData.movie_title,
        showDate: showData.show_date,
        startTime: showData.start_time,
        seatCount: res.total_seats
      });
    } catch (e) {
      Alert.alert("Seat Conflict", e.message || "Selected seats were just taken. Refreshing availability.");
      fetchSeats();
    } finally {
      setHolding(false);
    }
  };

  if (loading && !showData) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#F59E0B" />
      </View>
    );
  }

  // Calculate pricing
  const selectedSeats = (showData?.seats || []).filter((s) => selectedSeatIds.includes(s.id));
  const subtotal = selectedSeats.reduce((sum, s) => sum + s.price, 0);
  const tax = Math.round(subtotal * 0.18 * 100) / 100;
  const fee = selectedSeats.length > 0 ? 30 : 0;
  const total = Math.round((subtotal + tax + fee) * 100) / 100;

  // Group by row
  const rows = {};
  (showData?.seats || []).forEach((s) => {
    if (!rows[s.row_letter]) rows[s.row_letter] = [];
    rows[s.row_letter].push(s);
  });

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
          <Text style={styles.backBtnText}>Showtimes</Text>
        </TouchableOpacity>

        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle} numberOfLines={1}>{showData?.movie_title}</Text>
          <Text style={styles.headerSub} numberOfLines={1}>
            {showData?.theatre_name} • {showData?.screen_name}
          </Text>
        </View>

        <View style={styles.headerRightPlaceholder} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Cinema Curved Screen Visual */}
        <View style={styles.screenCurve}>
          <Text style={styles.screenCurveText}>SCREEN THIS WAY</Text>
        </View>

        {/* Legend */}
        <View style={styles.legendContainer}>
          <View style={styles.legendRow}>
            <View style={styles.legendItem}>
              <View style={[styles.legendBox, { backgroundColor: '#243049' }]} />
              <Text style={styles.legendText}>Silver</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendBox, { backgroundColor: '#785317' }]} />
              <Text style={styles.legendText}>Gold</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendBox, { backgroundColor: '#6D28D9' }]} />
              <Text style={styles.legendText}>Recliner</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendBox, { backgroundColor: '#10B981' }]} />
              <Text style={styles.legendText}>Selected</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendBox, { backgroundColor: '#1E293B' }]} />
              <Text style={styles.legendText}>Taken</Text>
            </View>
          </View>
        </View>

        {/* Interactive Seats Grid (Horizontally scrollable for all screen widths) */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={true}
          contentContainerStyle={styles.seatsScrollArea}
        >
          <View style={styles.seatsTable}>
            {Object.keys(rows).sort().map((rowLetter) => (
              <View key={rowLetter} style={styles.seatRow}>
                <Text style={styles.rowLabel}>{rowLetter}</Text>
                <View style={styles.seatsInRow}>
                  {rows[rowLetter].map((seat, index) => {
                    const isSelected = selectedSeatIds.includes(seat.id);
                    const isTaken = seat.status === 'booked' || seat.status === 'held';
                    const isAisle = index === 3 || index === 8;

                    let bg = '#243049';
                    if (seat.tier === 'gold') bg = '#785317';
                    if (seat.tier === 'premium') bg = '#6D28D9';
                    if (isTaken) bg = '#1E293B';
                    if (isSelected) bg = '#10B981';

                    return (
                      <React.Fragment key={seat.id}>
                        {isAisle && <View style={styles.aisleSpace} />}
                        <TouchableOpacity
                          style={[
                            styles.seatBtn,
                            { backgroundColor: bg },
                            isSelected && styles.seatBtnSelected
                          ]}
                          disabled={isTaken}
                          activeOpacity={0.7}
                          onPress={() => handleSeatToggle(seat)}
                        >
                          <Text
                            style={[
                              styles.seatNum,
                              isSelected && styles.seatNumSelected,
                              isTaken && styles.seatNumTaken
                            ]}
                          >
                            {isTaken ? '✕' : seat.col_number}
                          </Text>
                        </TouchableOpacity>
                      </React.Fragment>
                    );
                  })}
                </View>
                <Text style={styles.rowLabel}>{rowLetter}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
      </ScrollView>

      {/* Floating Bottom Cart Bar */}
      {selectedSeats.length > 0 && (
        <View style={styles.bottomBar}>
          <View style={styles.bottomInfo}>
            <Text style={styles.bottomSeatsText}>
              {selectedSeats.length} Seat(s): {selectedSeats.map(s => s.seat_number).join(', ')}
            </Text>
            <Text style={styles.bottomPriceText}>₹{total.toFixed(2)} (All incl.)</Text>
          </View>

          <TouchableOpacity
            style={styles.payBtn}
            disabled={holding}
            activeOpacity={0.85}
            onPress={handleHoldAndPay}
          >
            {holding ? (
              <ActivityIndicator color="#0B0F17" />
            ) : (
              <Text style={styles.payBtnText}>Hold & Pay ➔</Text>
            )}
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B0F17',
  },
  centerContainer: {
    flex: 1,
    backgroundColor: '#0B0F17',
    alignItems: 'center',
    justifyContent: 'center',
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
  headerTitleContainer: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 8,
  },
  headerTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  headerSub: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 2,
    textAlign: 'center',
  },
  headerRightPlaceholder: {
    width: 60,
  },
  scrollContent: {
    paddingVertical: 20,
    alignItems: 'center',
    paddingBottom: 90,
  },
  screenCurve: {
    width: '85%',
    height: 28,
    borderTopWidth: 3,
    borderTopColor: '#F59E0B',
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    backgroundColor: 'rgba(245, 158, 11, 0.08)',
  },
  screenCurveText: {
    color: '#64748B',
    fontSize: 9,
    letterSpacing: 2,
    fontWeight: '700',
  },
  legendContainer: {
    backgroundColor: '#131B2A',
    borderWidth: 1,
    borderColor: '#1E293B',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    marginBottom: 20,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 6,
  },
  legendBox: {
    width: 12,
    height: 12,
    borderRadius: 3,
    marginRight: 4,
  },
  legendText: {
    color: '#9CA3AF',
    fontSize: 10.5,
    fontWeight: '700',
  },
  seatsScrollArea: {
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  seatsTable: {
    alignItems: 'center',
  },
  seatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  rowLabel: {
    width: 20,
    color: '#64748B',
    fontSize: 12,
    fontWeight: '800',
    textAlign: 'center',
  },
  seatsInRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 8,
  },
  aisleSpace: {
    width: 14,
  },
  seatBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 3,
  },
  seatBtnSelected: {
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    transform: [{ scale: 1.05 }],
  },
  seatNum: {
    color: '#CBD5E1',
    fontSize: 9.5,
    fontWeight: '800',
  },
  seatNumSelected: {
    color: '#000000',
    fontWeight: '900',
  },
  seatNumTaken: {
    color: '#475569',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#131B2A',
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bottomInfo: {
    flex: 1,
    marginRight: 12,
  },
  bottomSeatsText: {
    color: '#CBD5E1',
    fontSize: 12,
    fontWeight: '700',
  },
  bottomPriceText: {
    color: '#10B981',
    fontSize: 16,
    fontWeight: '900',
    marginTop: 2,
  },
  payBtn: {
    backgroundColor: '#F59E0B',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
    alignItems: 'center',
    minWidth: 120,
  },
  payBtnText: {
    color: '#0B0F17',
    fontSize: 13,
    fontWeight: '900',
  },
});
