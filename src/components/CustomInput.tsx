import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  TextInputProps,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography } from '../constants/colors';

interface CustomInputProps extends TextInputProps {
  label?: string;
  error?: string | null;
  containerStyle?: ViewStyle;
  isPassword?: boolean;
  rightActionText?: string;
  onRightActionPress?: () => void;
  showSuccessCheck?: boolean;
}

export const CustomInput: React.FC<CustomInputProps> = ({
  label,
  error,
  containerStyle,
  isPassword = false,
  rightActionText,
  onRightActionPress,
  showSuccessCheck = false,
  ...restProps
}) => {
  const [isSecure, setIsSecure] = useState<boolean>(isPassword);
  const [isFocused, setIsFocused] = useState<boolean>(false);

  return (
    <View style={[styles.wrapper, containerStyle]}>
      {(label || rightActionText) && (
        <View style={styles.labelRow}>
          {label && <Text style={styles.label}>{label}</Text>}
          {rightActionText && onRightActionPress && (
            <TouchableOpacity onPress={onRightActionPress} activeOpacity={0.7}>
              <Text style={styles.rightActionText}>{rightActionText}</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      <View
        style={[
          styles.inputContainer,
          isFocused && styles.inputFocused,
          Boolean(error) && styles.inputError,
          restProps.multiline && styles.multilineContainer,
        ]}
      >
        <TextInput
          style={[styles.input, restProps.multiline && styles.multilineInput]}
          placeholderTextColor={Colors.textTertiary}
          secureTextEntry={isPassword ? isSecure : false}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          autoCapitalize="none"
          {...restProps}
        />

        {showSuccessCheck && !isPassword && (
          <View style={styles.rightIconWrapper}>
            <Ionicons name="checkmark-circle" size={18} color={Colors.success} />
          </View>
        )}

        {isPassword && (
          <TouchableOpacity
            style={styles.rightIconWrapper}
            onPress={() => setIsSecure(!isSecure)}
            activeOpacity={0.7}
          >
            <Ionicons
              name={isSecure ? 'eye-off-outline' : 'eye-outline'}
              size={19}
              color={Colors.textTertiary}
            />
          </TouchableOpacity>
        )}
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 16,
    width: '100%',
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
    paddingHorizontal: 2,
  },
  label: {
    fontSize: Typography.fontSize.xs,
    fontWeight: '700',
    color: Colors.textTertiary,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  rightActionText: {
    fontSize: Typography.fontSize.xs,
    color: Colors.primary,
    fontWeight: '600',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.inputBackground,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'transparent',
    paddingHorizontal: 16,
    height: 52,
  },
  multilineContainer: {
    height: 100,
    alignItems: 'flex-start',
    paddingVertical: 12,
  },
  inputFocused: {
    borderColor: Colors.primary,
    backgroundColor: '#FFFFFF',
  },
  inputError: {
    borderColor: Colors.error,
    backgroundColor: '#FFF8F8',
  },
  input: {
    flex: 1,
    fontSize: Typography.fontSize.md,
    color: Colors.textPrimary,
    paddingVertical: 0,
  },
  multilineInput: {
    textAlignVertical: 'top',
    height: '100%',
  },
  rightIconWrapper: {
    marginLeft: 8,
    padding: 4,
  },
  errorText: {
    fontSize: Typography.fontSize.xs,
    color: Colors.error,
    marginTop: 4,
    marginLeft: 4,
    fontWeight: '500',
  },
});
