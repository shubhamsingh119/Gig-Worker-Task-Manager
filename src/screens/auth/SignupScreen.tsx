import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography } from '../../constants/colors';
import { CustomInput } from '../../components/CustomInput';
import { CustomButton } from '../../components/CustomButton';
import { useAuth } from '../../context/AuthContext';

interface SignupScreenProps {
  navigation: any;
}

export const SignupScreen: React.FC<SignupScreenProps> = ({ navigation }) => {
  const { signUp, signInAsGuest, error, setError } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [localErrors, setLocalErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
  }>({});

  const validateEmail = (mail: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail.trim());
  };

  const handleSignup = async () => {
    const errors: { name?: string; email?: string; password?: string } = {};

    if (!email.trim()) {
      errors.email = 'Please enter your email address.';
    } else if (!validateEmail(email)) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      errors.password = 'Please create a password.';
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters long.';
    }

    if (Object.keys(errors).length > 0) {
      setLocalErrors(errors);
      return;
    }

    setLocalErrors({});
    setIsSubmitting(true);
    try {
      await signUp(email, password, name.trim() || undefined);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeContainer}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Top Demo Login Quick Pill */}
          <View style={styles.topHeader}>
            <TouchableOpacity
              onPress={() => signInAsGuest()}
              style={styles.guestPill}
              activeOpacity={0.7}
            >
              <Ionicons name="flash" size={14} color={Colors.primary} />
              <Text style={styles.guestPillText}>Instant Demo Login</Text>
            </TouchableOpacity>
          </View>

          {/* Logo & Confetti matching reference */}
          <View style={styles.iconWrapper}>
            <View style={[styles.confettiDot, styles.dotOrange]} />
            <View style={[styles.confettiDot, styles.dotBlue]} />
            <View style={[styles.confettiDot, styles.dotYellow]} />
            <View style={[styles.confettiDot, styles.dotPurple]} />
            <View style={styles.appLogoCard}>
              <Ionicons name="checkmark" size={38} color="#FFFFFF" />
            </View>
          </View>

          {/* Title */}
          <Text style={styles.headerTitle}>Let's get started!</Text>

          {/* Firebase / Auth Error Banner */}
          {error ? (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={18} color={Colors.error} />
              <Text style={styles.errorBannerText}>{error}</Text>
            </View>
          ) : null}

          {/* Form Inputs */}
          <View style={styles.formContainer}>
            <CustomInput
              label="FULL NAME (OPTIONAL)"
              placeholder="e.g. Alex Morgan"
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
            />

            <CustomInput
              label="EMAIL ADDRESS"
              placeholder="e.g. alex@gmail.com"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (localErrors.email) setLocalErrors({ ...localErrors, email: undefined });
                if (error) setError(null);
              }}
              keyboardType="email-address"
              autoComplete="email"
              showSuccessCheck={validateEmail(email)}
              error={localErrors.email}
            />

            <CustomInput
              label="PASSWORD"
              placeholder="Min 6 characters"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (localErrors.password) setLocalErrors({ ...localErrors, password: undefined });
                if (error) setError(null);
              }}
              isPassword
              error={localErrors.password}
            />

            {/* Signup Button */}
            <CustomButton
              title="Sign up"
              variant="primary"
              size="lg"
              isLoading={isSubmitting}
              onPress={handleSignup}
              style={styles.signupBtn}
            />
          </View>

          {/* Footer Link */}
          <View style={styles.footerLinkContainer}>
            <Text style={styles.footerPrompt}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')} activeOpacity={0.7}>
              <Text style={styles.footerLinkText}>Log in</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContainer: {
    paddingHorizontal: 28,
    paddingTop: Platform.OS === 'android' ? 24 : 12,
    paddingBottom: 36,
    alignItems: 'center',
  },
  topHeader: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: 10,
  },
  guestPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.primarySoft,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  guestPillText: {
    fontSize: Typography.fontSize.xs,
    fontWeight: '700',
    color: Colors.primary,
  },
  iconWrapper: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
    marginBottom: 18,
    width: 110,
    height: 110,
  },
  appLogoCard: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 6,
  },
  confettiDot: {
    position: 'absolute',
    borderRadius: 5,
  },
  dotOrange: {
    width: 6,
    height: 6,
    backgroundColor: '#FFA756',
    top: 10,
    left: 12,
  },
  dotBlue: {
    width: 8,
    height: 8,
    backgroundColor: '#5D80F6',
    top: 6,
    right: 14,
  },
  dotYellow: {
    width: 7,
    height: 7,
    backgroundColor: '#F5C842',
    bottom: 8,
    left: 14,
  },
  dotPurple: {
    width: 9,
    height: 9,
    backgroundColor: '#8B84FF',
    bottom: 18,
    right: 4,
  },
  headerTitle: {
    fontSize: Typography.fontSize.xxl,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginBottom: 18,
    letterSpacing: -0.5,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFEBEB',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    width: '100%',
    marginBottom: 16,
    gap: 8,
  },
  errorBannerText: {
    flex: 1,
    fontSize: Typography.fontSize.xs,
    color: Colors.error,
    fontWeight: '600',
  },
  formContainer: {
    width: '100%',
  },
  signupBtn: {
    marginTop: 8,
    width: '100%',
  },
  footerLinkContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  footerPrompt: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textTertiary,
  },
  footerLinkText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '700',
    color: Colors.primary,
  },
});
