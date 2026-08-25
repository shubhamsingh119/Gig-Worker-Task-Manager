import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography } from '../../constants/colors';
import { useAuth } from '../../context/AuthContext';

const { width, height } = Dimensions.get('window');

interface OnboardingScreenProps {
  navigation: any;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ navigation }) => {
  const { signInAsGuest } = useAuth();

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Bar with Quick Demo Skip */}
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={() => signInAsGuest()}
          style={styles.demoBadge}
          activeOpacity={0.7}
        >
          <Text style={styles.demoBadgeText}>Quick Demo Preview</Text>
        </TouchableOpacity>
      </View>

      {/* Center Hero Section with Icon and Decorative Confetti */}
      <View style={styles.heroSection}>
        <View style={styles.iconWrapper}>
          {/* Floating decorative confetti dots matching reference */}
          <View style={[styles.confettiDot, styles.dotOrange]} />
          <View style={[styles.confettiDot, styles.dotBlue]} />
          <View style={[styles.confettiDot, styles.dotYellow]} />
          <View style={[styles.confettiDot, styles.dotPurple]} />
          <View style={[styles.confettiDot, styles.dotMint]} />

          {/* Main Purple Square with White Checkmark */}
          <View style={styles.appLogoCard}>
            <Ionicons name="checkmark" size={46} color="#FFFFFF" />
          </View>
        </View>

        {/* Text Content */}
        <View style={styles.textContainer}>
          <Text style={styles.title}>Get things done.</Text>
          <Text style={styles.subtitle}>
            Just a click away from planning your gig tasks, shifts, and daily goals.
          </Text>
        </View>

        {/* Pagination Dots matching reference */}
        <View style={styles.paginationRow}>
          <View style={styles.dotInactive} />
          <View style={styles.dotActive} />
          <View style={styles.dotInactive} />
        </View>
      </View>

      {/* Decorative Bottom Purple Arc with Arrow Button */}
      <View style={styles.bottomArc}>
        <TouchableOpacity
          style={styles.arrowButton}
          activeOpacity={0.8}
          onPress={() => navigation.navigate('Login')}
        >
          <Ionicons name="arrow-forward" size={28} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  topBar: {
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'android' ? 24 : 12,
    alignItems: 'flex-end',
  },
  demoBadge: {
    backgroundColor: Colors.primarySoft,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
  },
  demoBadgeText: {
    fontSize: Typography.fontSize.xs,
    fontWeight: '700',
    color: Colors.primary,
  },
  heroSection: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 36,
    paddingBottom: 60,
  },
  iconWrapper: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
    width: 140,
    height: 140,
    alignSelf: 'center',
  },
  appLogoCard: {
    width: 84,
    height: 84,
    borderRadius: 26,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.38,
    shadowRadius: 16,
    elevation: 8,
  },
  confettiDot: {
    position: 'absolute',
    borderRadius: 6,
  },
  dotOrange: {
    width: 7,
    height: 7,
    backgroundColor: '#FFA756',
    top: 10,
    left: 14,
  },
  dotBlue: {
    width: 9,
    height: 9,
    backgroundColor: '#5D80F6',
    top: 4,
    right: 20,
  },
  dotYellow: {
    width: 8,
    height: 8,
    backgroundColor: '#F5C842',
    bottom: 12,
    left: 20,
  },
  dotPurple: {
    width: 10,
    height: 10,
    backgroundColor: '#8B84FF',
    bottom: 24,
    right: 8,
  },
  dotMint: {
    width: 6,
    height: 6,
    backgroundColor: '#4EBA87',
    top: 36,
    right: 2,
  },
  textContainer: {
    marginBottom: 28,
  },
  title: {
    fontSize: Typography.fontSize.xxl,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginBottom: 10,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: Typography.fontSize.md,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  paginationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dotInactive: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E4E7F0',
  },
  dotActive: {
    width: 24,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
  },
  bottomArc: {
    position: 'absolute',
    bottom: -width * 0.3,
    right: -width * 0.25,
    width: width * 0.85,
    height: width * 0.85,
    borderRadius: (width * 0.85) / 2,
    backgroundColor: Colors.primary,
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    paddingTop: 56,
    paddingLeft: 60,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 10,
  },
  arrowButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
