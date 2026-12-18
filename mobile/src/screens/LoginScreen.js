import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  Alert, SafeAreaView, ActivityIndicator, StatusBar, ScrollView
} from 'react-native';
import { useAuth } from '../context/AuthContext';

export default function LoginScreen({ navigation }) {
  const { user, login, logout, isAuthenticated } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!username || !password) {
      Alert.alert("Input Error", "Please provide username and password.");
      return;
    }
    setLoading(true);
    try {
      await login(username, password);
      navigation.goBack();
    } catch (e) {
      Alert.alert("Login Failed", e.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  const handleFillDemo = (u, p) => {
    setUsername(u);
    setPassword(p);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0D121F" />

      {/* Top Header with Back / Close Button */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.closeBtn}
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.closeBtnText}>✕ Close</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Account Authentication</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={styles.content}>
          <View style={styles.logoBadge}>
            <Text style={styles.logoIcon}>🎬</Text>
          </View>

          <Text style={styles.title}>CineVerse Sign In</Text>
          <Text style={styles.subTitle}>Access your passes, tiered seating & tickets</Text>

          {/* Already logged in notice if user opened Sign In while active */}
          {isAuthenticated && (
            <View style={styles.activeUserBox}>
              <Text style={styles.activeUserLabel}>Currently signed in as:</Text>
              <Text style={styles.activeUserName}>{user?.username || 'User'} ({user?.role || 'Customer'})</Text>
              <TouchableOpacity
                style={styles.logoutBtn}
                onPress={async () => {
                  await logout();
                  Alert.alert("Logged Out", "You have been signed out.");
                }}
              >
                <Text style={styles.logoutBtnText}>Sign Out Current Account</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Demo Fast 1-Tap Logins */}
          <View style={styles.demoBox}>
            <Text style={styles.demoLabel}>⚡ 1-TAP DEMO AUTOFILL</Text>
            <View style={styles.demoButtons}>
              <TouchableOpacity
                style={[styles.demoBtn, { marginRight: 8 }]}
                onPress={() => handleFillDemo('customer', 'customer123')}
              >
                <Text style={styles.demoBtnText}>Customer</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.demoBtn}
                onPress={() => handleFillDemo('admin', 'admin123')}
              >
                <Text style={[styles.demoBtnText, { color: '#F59E0B' }]}>Admin</Text>
              </TouchableOpacity>
            </View>
          </View>

          <Text style={styles.inputLabel}>Username</Text>
          <TextInput
            style={styles.input}
            value={username}
            onChangeText={setUsername}
            placeholder="e.g. customer"
            placeholderTextColor="#64748B"
            autoCapitalize="none"
          />

          <Text style={styles.inputLabel}>Password</Text>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
            placeholderTextColor="#64748B"
            secureTextEntry
          />

          <TouchableOpacity
            style={styles.loginBtn}
            disabled={loading}
            activeOpacity={0.85}
            onPress={handleLogin}
          >
            {loading ? (
              <ActivityIndicator color="#0B0F17" />
            ) : (
              <Text style={styles.loginBtnText}>Sign In ➔</Text>
            )}
          </TouchableOpacity>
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
  closeBtn: {
    paddingVertical: 4,
  },
  closeBtnText: {
    color: '#9CA3AF',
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
    padding: 20,
    justifyContent: 'center',
    flexGrow: 1,
  },
  content: {
    backgroundColor: '#111827',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 20,
    padding: 24,
  },
  logoBadge: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#F59E0B',
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  logoIcon: {
    fontSize: 22,
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 4,
  },
  subTitle: {
    color: '#9CA3AF',
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 20,
  },
  activeUserBox: {
    backgroundColor: '#162032',
    borderWidth: 1,
    borderColor: '#243049',
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
    alignItems: 'center',
  },
  activeUserLabel: {
    color: '#9CA3AF',
    fontSize: 11,
  },
  activeUserName: {
    color: '#10B981',
    fontWeight: '800',
    fontSize: 14,
    marginTop: 2,
    marginBottom: 8,
  },
  logoutBtn: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.4)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  logoutBtnText: {
    color: '#EF4444',
    fontSize: 11,
    fontWeight: '700',
  },
  demoBox: {
    backgroundColor: '#162032',
    borderWidth: 1,
    borderColor: '#243049',
    borderRadius: 10,
    padding: 10,
    marginBottom: 16,
  },
  demoLabel: {
    color: '#94A3B8',
    fontSize: 9,
    fontWeight: '800',
    marginBottom: 6,
    textAlign: 'center',
  },
  demoButtons: {
    flexDirection: 'row',
  },
  demoBtn: {
    flex: 1,
    backgroundColor: '#1E293D',
    paddingVertical: 9,
    borderRadius: 6,
    alignItems: 'center',
  },
  demoBtnText: {
    color: '#10B981',
    fontWeight: '800',
    fontSize: 12,
  },
  inputLabel: {
    color: '#9CA3AF',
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
    marginBottom: 14,
  },
  loginBtn: {
    backgroundColor: '#F59E0B',
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 6,
  },
  loginBtnText: {
    color: '#0B0F17',
    fontWeight: '900',
    fontSize: 15,
  },
});
