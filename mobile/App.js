import React, { useState } from 'react';
import { View, Text, StyleSheet, StatusBar, TouchableOpacity, SafeAreaView } from 'react-native';
import { AuthProvider } from './src/context/AuthContext';

import HomeScreen from './src/screens/HomeScreen';
import MovieDetailsScreen from './src/screens/MovieDetailsScreen';
import SeatBookingScreen from './src/screens/SeatBookingScreen';
import CheckoutScreen from './src/screens/CheckoutScreen';
import TicketPassScreen from './src/screens/TicketPassScreen';
import MyBookingsScreen from './src/screens/MyBookingsScreen';
import LoginScreen from './src/screens/LoginScreen';

export default function App() {
  const [currentRoute, setCurrentRoute] = useState({ name: 'Home', params: {} });
  const [history, setHistory] = useState([]);

  const navigation = {
    navigate: (name, params = {}) => {
      setHistory(prev => [...prev, currentRoute]);
      setCurrentRoute({ name, params });
    },
    goBack: () => {
      if (history.length > 0) {
        const last = history[history.length - 1];
        setHistory(prev => prev.slice(0, -1));
        setCurrentRoute(last);
      } else {
        setCurrentRoute({ name: 'Home', params: {} });
      }
    }
  };

  const renderScreen = () => {
    switch (currentRoute.name) {
      case 'Home':
        return <HomeScreen navigation={navigation} route={currentRoute} />;
      case 'MovieDetails':
        return <MovieDetailsScreen navigation={navigation} route={currentRoute} />;
      case 'SeatBooking':
        return <SeatBookingScreen navigation={navigation} route={currentRoute} />;
      case 'Checkout':
        return <CheckoutScreen navigation={navigation} route={currentRoute} />;
      case 'TicketPass':
        return <TicketPassScreen navigation={navigation} route={currentRoute} />;
      case 'MyBookings':
        return <MyBookingsScreen navigation={navigation} route={currentRoute} />;
      case 'Login':
        return <LoginScreen navigation={navigation} route={currentRoute} />;
      default:
        return <HomeScreen navigation={navigation} route={currentRoute} />;
    }
  };

  // Show bottom tab bar on root screens
  const showBottomNav = ['Home', 'MyBookings', 'Login'].includes(currentRoute.name);

  return (
    <AuthProvider>
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#0B0F17" />
        <View style={styles.screenWrapper}>
          {renderScreen()}
        </View>

        {showBottomNav && (
          <SafeAreaView style={styles.bottomNavContainer}>
            <View style={styles.bottomNav}>
              <TouchableOpacity
                style={styles.navItem}
                activeOpacity={0.7}
                onPress={() => navigation.navigate('Home')}
              >
                <Text style={styles.navIcon}>🎬</Text>
                <Text style={[styles.navText, currentRoute.name === 'Home' && styles.navTextActive]}>
                  Movies
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.navItem}
                activeOpacity={0.7}
                onPress={() => navigation.navigate('MyBookings')}
              >
                <Text style={styles.navIcon}>🎟️</Text>
                <Text style={[styles.navText, currentRoute.name === 'MyBookings' && styles.navTextActive]}>
                  My Passes
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.navItem}
                activeOpacity={0.7}
                onPress={() => navigation.navigate('Login')}
              >
                <Text style={styles.navIcon}>👤</Text>
                <Text style={[styles.navText, currentRoute.name === 'Login' && styles.navTextActive]}>
                  Account
                </Text>
              </TouchableOpacity>
            </View>
          </SafeAreaView>
        )}
      </View>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B0F17',
  },
  screenWrapper: {
    flex: 1,
  },
  bottomNavContainer: {
    backgroundColor: '#0D121F',
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
  },
  bottomNav: {
    flexDirection: 'row',
    height: 56,
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 8,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
  },
  navIcon: {
    fontSize: 18,
    marginBottom: 2,
  },
  navText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
  },
  navTextActive: {
    color: '#F59E0B',
    fontWeight: '800',
  },
});
