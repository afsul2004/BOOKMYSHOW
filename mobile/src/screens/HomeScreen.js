import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Image, TouchableOpacity,
  TextInput, ActivityIndicator, SafeAreaView, StatusBar, Dimensions
} from 'react-native';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 44) / 2;

export default function HomeScreen({ navigation }) {
  const { user, isAuthenticated } = useAuth();
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('now_showing');

  useEffect(() => {
    fetchMovies();
  }, [activeTab]);

  const fetchMovies = async () => {
    setLoading(true);
    try {
      const data = await api.movies.list({ status: activeTab, search });
      setMovies(data);
    } catch (e) {
      console.error("Fetch movies error:", e);
    } finally {
      setLoading(false);
    }
  };

  const heroMovie = movies.find(m => m.poster_url || m.banner_url) || movies[0];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0B0F17" />

      {/* Mobile Top Header */}
      <View style={styles.header}>
        <View style={styles.logoRow}>
          <View style={styles.logoBadge}>
            <Text style={styles.logoIcon}>🎬</Text>
          </View>
          <View style={{ marginLeft: 8 }}>
            <Text style={styles.logoTitle}>
              CINE<Text style={styles.goldText}>VERSE</Text>
            </Text>
            <Text style={styles.logoSub}>LUXE MOBILE CINEMAS</Text>
          </View>
        </View>

        <View style={styles.headerRight}>
          <TouchableOpacity
            onPress={() => navigation.navigate(isAuthenticated ? 'MyBookings' : 'Login')}
            style={styles.headerBtn}
          >
            <Text style={styles.headerBtnText}>
              {isAuthenticated ? '🎟️ Tickets' : '👤 Sign In'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Search Input */}
        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search blockbusters, genres..."
            placeholderTextColor="#64748B"
            value={search}
            onChangeText={setSearch}
            onSubmitEditing={fetchMovies}
            returnKeyType="search"
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => { setSearch(''); fetchMovies(); }}>
              <Text style={{ color: '#9CA3AF', paddingHorizontal: 6 }}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Hero Spotlight Card */}
        {heroMovie && (
          <TouchableOpacity
            style={styles.heroCard}
            activeOpacity={0.9}
            onPress={() => navigation.navigate('MovieDetails', { movieId: heroMovie.id })}
          >
            <Image
              source={{ uri: heroMovie.banner_url || heroMovie.poster_url }}
              style={styles.heroImage}
              resizeMode="cover"
            />
            {/* Standard React Native absolute positioning instead of unsupported inset:0 */}
            <View style={styles.heroOverlay}>
              <View style={styles.spotlightBadge}>
                <Text style={styles.spotlightText}>✨ SPOTLIGHT PREMIERE</Text>
              </View>
              <Text style={styles.heroTitle} numberOfLines={1}>{heroMovie.title}</Text>
              <Text style={styles.heroMeta} numberOfLines={1}>
                ★ {Number(heroMovie.rating).toFixed(1)} • {heroMovie.genre} • {heroMovie.duration}m
              </Text>
              <View style={styles.bookNowBtn}>
                <Text style={styles.bookNowText}>Book Tickets ➔</Text>
              </View>
            </View>
          </TouchableOpacity>
        )}

        {/* Navigation Category Tabs */}
        <View style={styles.tabRow}>
          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'now_showing' && styles.tabBtnActive, { marginRight: 10 }]}
            onPress={() => setActiveTab('now_showing')}
          >
            <Text style={[styles.tabText, activeTab === 'now_showing' && styles.tabTextActive]}>
              🎬 Now Showing
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'upcoming' && styles.tabBtnActive]}
            onPress={() => setActiveTab('upcoming')}
          >
            <Text style={[styles.tabText, activeTab === 'upcoming' && styles.tabTextActive]}>
              🚀 Coming Soon
            </Text>
          </TouchableOpacity>
        </View>

        {/* Movies Grid */}
        {loading ? (
          <ActivityIndicator size="large" color="#F59E0B" style={{ marginTop: 40 }} />
        ) : movies.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No movies found matching your search.</Text>
          </View>
        ) : (
          <View style={styles.grid}>
            {movies.map((m) => (
              <TouchableOpacity
                key={m.id}
                style={styles.movieCard}
                activeOpacity={0.85}
                onPress={() => navigation.navigate('MovieDetails', { movieId: m.id })}
              >
                <View style={styles.posterContainer}>
                  <Image
                    source={{ uri: m.poster_url }}
                    style={styles.moviePoster}
                    resizeMode="cover"
                  />
                  <View style={styles.ratingPill}>
                    <Text style={styles.ratingPillText}>★ {Number(m.rating).toFixed(1)}</Text>
                  </View>
                </View>
                <View style={styles.movieInfo}>
                  <Text style={styles.movieTitle} numberOfLines={1}>{m.title}</Text>
                  <Text style={styles.movieSubtitle}>{m.language} • {m.duration} mins</Text>
                  <Text style={styles.movieGenre} numberOfLines={1}>{m.genre}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
    backgroundColor: '#0D121F',
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#F59E0B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoIcon: {
    fontSize: 18,
  },
  logoTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  goldText: {
    color: '#F59E0B',
  },
  logoSub: {
    fontSize: 7.5,
    color: '#94A3B8',
    letterSpacing: 1.5,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerBtn: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#334366',
  },
  headerBtnText: {
    color: '#F59E0B',
    fontSize: 12,
    fontWeight: '700',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 60,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#162032',
    borderWidth: 1,
    borderColor: '#243049',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 16,
  },
  searchIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 14,
    padding: 0,
  },
  heroCard: {
    height: 220,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 20,
    position: 'relative',
    backgroundColor: '#131B2A',
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(11, 15, 23, 0.72)',
    padding: 16,
    justifyContent: 'flex-end',
  },
  spotlightBadge: {
    backgroundColor: 'rgba(245, 158, 11, 0.25)',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#F59E0B',
  },
  spotlightText: {
    color: '#F59E0B',
    fontSize: 9.5,
    fontWeight: '800',
  },
  heroTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  heroMeta: {
    color: '#CBD5E1',
    fontSize: 12,
    marginBottom: 10,
  },
  bookNowBtn: {
    backgroundColor: '#F59E0B',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  bookNowText: {
    color: '#0B0F17',
    fontWeight: '800',
    fontSize: 13,
  },
  tabRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 10,
    backgroundColor: '#162032',
    borderWidth: 1,
    borderColor: '#243049',
  },
  tabBtnActive: {
    backgroundColor: '#F59E0B',
    borderColor: '#F59E0B',
  },
  tabText: {
    color: '#94A3B8',
    fontSize: 13,
    fontWeight: '700',
  },
  tabTextActive: {
    color: '#0B0F17',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  movieCard: {
    width: CARD_WIDTH,
    backgroundColor: '#131B2A',
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#1E293B',
    marginBottom: 16,
  },
  posterContainer: {
    width: '100%',
    height: 190,
    position: 'relative',
    backgroundColor: '#1E293B',
  },
  moviePoster: {
    width: '100%',
    height: '100%',
  },
  ratingPill: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#F59E0B',
  },
  ratingPillText: {
    color: '#F59E0B',
    fontSize: 11,
    fontWeight: '800',
  },
  movieInfo: {
    padding: 10,
  },
  movieTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 2,
  },
  movieSubtitle: {
    color: '#94A3B8',
    fontSize: 11,
    marginBottom: 2,
  },
  movieGenre: {
    color: '#64748B',
    fontSize: 10.5,
  },
  emptyCard: {
    padding: 30,
    alignItems: 'center',
  },
  emptyText: {
    color: '#64748B',
    fontSize: 13,
  },
});
