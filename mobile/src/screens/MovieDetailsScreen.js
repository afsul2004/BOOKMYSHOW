import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Image, TouchableOpacity,
  ActivityIndicator, SafeAreaView, StatusBar
} from 'react-native';
import { api } from '../api/client';

export default function MovieDetailsScreen({ route, navigation }) {
  const { movieId } = route.params;
  const [movie, setMovie] = useState(null);
  const [shows, setShows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);

  useEffect(() => {
    fetchMovieAndShows();
  }, [movieId, selectedDate]);

  const fetchMovieAndShows = async () => {
    setLoading(true);
    try {
      const [m, sh] = await Promise.all([
        api.movies.get(movieId),
        api.shows.list({ movie_id: movieId, date: selectedDate })
      ]);
      setMovie(m);
      setShows(sh);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading && !movie) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#F59E0B" />
      </View>
    );
  }

  const dateOptions = [];
  for (let i = 0; i < 4; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const dateStr = d.toISOString().split('T')[0];
    const label = i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    dateOptions.push({ dateStr, label });
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0D121F" />

      {/* Top Navigation Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.backBtnIcon}>‹</Text>
          <Text style={styles.backBtnText}>Movies</Text>
        </TouchableOpacity>
        <Text style={styles.topBarTitle} numberOfLines={1}>{movie?.title || 'Movie Details'}</Text>
        <View style={styles.topBarPlaceholder} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Banner with Movie Badge */}
        <View style={styles.bannerContainer}>
          <Image
            source={{ uri: movie?.banner_url || movie?.poster_url }}
            style={styles.posterBanner}
            resizeMode="cover"
          />
          <View style={styles.bannerOverlay}>
            <View style={styles.durationBadge}>
              <Text style={styles.durationText}>⏱ {movie?.duration} Mins</Text>
            </View>
          </View>
        </View>

        <View style={styles.content}>
          <Text style={styles.title}>{movie?.title}</Text>

          <View style={styles.metaRow}>
            <View style={styles.ratingBadge}>
              <Text style={styles.ratingText}>★ {Number(movie?.rating).toFixed(1)} / 5.0</Text>
            </View>
            <View style={styles.languageBadge}>
              <Text style={styles.languageText}>{movie?.language?.toUpperCase()}</Text>
            </View>
            <View style={styles.genreBadge}>
              <Text style={styles.genreText}>{movie?.genre}</Text>
            </View>
          </View>

          <Text style={styles.description}>{movie?.description}</Text>

          {/* Date Selector */}
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionHeader}>📅 Select Booking Date</Text>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.dateScrollContainer}
          >
            {dateOptions.map(({ dateStr, label }, index) => {
              const active = selectedDate === dateStr;
              return (
                <TouchableOpacity
                  key={dateStr}
                  style={[
                    styles.dateChip,
                    active && styles.dateChipActive,
                    index === dateOptions.length - 1 ? { marginRight: 0 } : { marginRight: 10 }
                  ]}
                  onPress={() => setSelectedDate(dateStr)}
                >
                  <Text style={[styles.dateChipText, active && styles.dateChipTextActive]}>
                    {label}
                  </Text>
                  <Text style={[styles.dateChipSub, active && styles.dateChipSubActive]}>
                    {dateStr.slice(5)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Shows List */}
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionHeader}>🎟️ Available Theatres & Showtimes</Text>
          </View>

          {shows.length === 0 ? (
            <View style={styles.noShowsCard}>
              <Text style={styles.noShowsIcon}>🎬</Text>
              <Text style={styles.noShowsText}>No showtimes available for {selectedDate}.</Text>
              <Text style={styles.noShowsSub}>Please choose another date above.</Text>
            </View>
          ) : (
            shows.map((s) => (
              <View key={s.id} style={styles.showCard}>
                <View style={styles.showInfo}>
                  <Text style={styles.theatreName} numberOfLines={1}>{s.theatre_name}</Text>
                  <Text style={styles.screenName}>{s.screen_name} • {s.screen_type}</Text>
                  <View style={styles.pricePillsRow}>
                    <Text style={styles.pricePill}>Silver: ₹{s.price_silver}</Text>
                    <Text style={[styles.pricePill, { marginLeft: 6 }]}>Gold: ₹{s.price_gold}</Text>
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.timeBtn}
                  activeOpacity={0.8}
                  onPress={() => navigation.navigate('SeatBooking', { showId: s.id, movieTitle: movie.title })}
                >
                  <Text style={styles.timeBtnText}>{s.start_time.slice(0, 5)}</Text>
                  <Text style={styles.timePriceText}>Select Seats ➔</Text>
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>
      </ScrollView>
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
  topBar: {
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
  topBarTitle: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    textAlign: 'center',
    marginHorizontal: 10,
  },
  topBarPlaceholder: {
    width: 60,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  bannerContainer: {
    width: '100%',
    height: 220,
    position: 'relative',
    backgroundColor: '#1E293B',
  },
  posterBanner: {
    width: '100%',
    height: '100%',
  },
  bannerOverlay: {
    position: 'absolute',
    bottom: 12,
    right: 12,
  },
  durationBadge: {
    backgroundColor: 'rgba(11, 15, 23, 0.85)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
  durationText: {
    color: '#F1F5F9',
    fontSize: 11,
    fontWeight: '700',
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  ratingBadge: {
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    borderWidth: 1,
    borderColor: '#F59E0B',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 8,
  },
  ratingText: {
    color: '#F59E0B',
    fontWeight: '800',
    fontSize: 12,
  },
  languageBadge: {
    backgroundColor: '#162032',
    borderWidth: 1,
    borderColor: '#243049',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 8,
  },
  languageText: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '800',
  },
  genreBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.4)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  genreText: {
    color: '#10B981',
    fontWeight: '700',
    fontSize: 11,
  },
  description: {
    color: '#94A3B8',
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 20,
  },
  sectionHeaderRow: {
    marginBottom: 10,
    marginTop: 4,
  },
  sectionHeader: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  dateScrollContainer: {
    paddingVertical: 4,
    marginBottom: 20,
  },
  dateChip: {
    backgroundColor: '#162032',
    borderWidth: 1,
    borderColor: '#243049',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: 'center',
    minWidth: 90,
  },
  dateChipActive: {
    backgroundColor: '#F59E0B',
    borderColor: '#F59E0B',
  },
  dateChipText: {
    color: '#CBD5E1',
    fontWeight: '800',
    fontSize: 13,
  },
  dateChipTextActive: {
    color: '#0B0F17',
  },
  dateChipSub: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '600',
    marginTop: 2,
  },
  dateChipSubActive: {
    color: '#291800',
  },
  noShowsCard: {
    backgroundColor: '#131B2A',
    borderWidth: 1,
    borderColor: '#1E293B',
    padding: 24,
    borderRadius: 12,
    alignItems: 'center',
  },
  noShowsIcon: {
    fontSize: 28,
    marginBottom: 6,
  },
  noShowsText: {
    color: '#94A3B8',
    fontSize: 13,
    fontWeight: '700',
  },
  noShowsSub: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 2,
  },
  showCard: {
    backgroundColor: '#131B2A',
    borderWidth: 1,
    borderColor: '#1E293B',
    padding: 14,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  showInfo: {
    flex: 1,
    marginRight: 12,
  },
  theatreName: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 3,
  },
  screenName: {
    color: '#94A3B8',
    fontSize: 11,
    marginBottom: 6,
  },
  pricePillsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pricePill: {
    color: '#64748B',
    fontSize: 10.5,
    fontWeight: '700',
    backgroundColor: '#0D121F',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  timeBtn: {
    backgroundColor: '#1E293D',
    borderWidth: 1,
    borderColor: '#F59E0B',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
    minWidth: 100,
  },
  timeBtnText: {
    color: '#10B981',
    fontWeight: '900',
    fontSize: 14,
  },
  timePriceText: {
    color: '#F59E0B',
    fontSize: 10,
    fontWeight: '800',
    marginTop: 2,
  },
});
