import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  View,
} from 'react-native';
import { Colors, Typography } from '../constants/colors';

interface CustomButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
}

export const CustomButton: React.FC<CustomButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  style,
  textStyle,
  icon,
  iconPosition = 'left',
}) => {
  const getContainerStyle = (): ViewStyle => {
    const base: ViewStyle = styles.baseContainer;

    let sizeStyle: ViewStyle = styles.mdContainer;
    if (size === 'sm') sizeStyle = styles.smContainer;
    if (size === 'lg') sizeStyle = styles.lgContainer;

    let variantStyle: ViewStyle = styles.primaryContainer;
    if (variant === 'secondary') variantStyle = styles.secondaryContainer;
    if (variant === 'outline') variantStyle = styles.outlineContainer;
    if (variant === 'danger') variantStyle = styles.dangerContainer;
    if (variant === 'ghost') variantStyle = styles.ghostContainer;

    return {
      ...base,
      ...sizeStyle,
      ...variantStyle,
      ...(disabled ? styles.disabledContainer : {}),
      ...style,
    };
  };

  const getTextStyle = (): TextStyle => {
    let sizeTextStyle: TextStyle = styles.mdText;
    if (size === 'sm') sizeTextStyle = styles.smText;
    if (size === 'lg') sizeTextStyle = styles.lgText;

    let variantTextStyle: TextStyle = styles.primaryText;
    if (variant === 'secondary') variantTextStyle = styles.secondaryText;
    if (variant === 'outline') variantTextStyle = styles.outlineText;
    if (variant === 'danger') variantTextStyle = styles.dangerText;
    if (variant === 'ghost') variantTextStyle = styles.ghostText;

    return {
      ...styles.baseText,
      ...sizeTextStyle,
      ...variantTextStyle,
      ...(disabled ? styles.disabledText : {}),
      ...textStyle,
    };
  };

  return (
    <TouchableOpacity
      activeOpacity={0.82}
      onPress={onPress}
      disabled={disabled || isLoading}
      style={getContainerStyle()}
    >
      {isLoading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'outline' || variant === 'ghost' ? Colors.primary : Colors.textLight}
        />
      ) : (
        <View style={styles.contentRow}>
          {icon && iconPosition === 'left' && <View style={styles.iconLeft}>{icon}</View>}
          <Text style={getTextStyle()}>{title}</Text>
          {icon && iconPosition === 'right' && <View style={styles.iconRight}>{icon}</View>}
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  baseContainer: {
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  smContainer: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 18,
  },
  mdContainer: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 25,
  },
  lgContainer: {
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 28,
  },
  primaryContainer: {
    backgroundColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 5,
  },
  secondaryContainer: {
    backgroundColor: Colors.primarySoft,
  },
  outlineContainer: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: Colors.primary,
  },
  dangerContainer: {
    backgroundColor: Colors.error,
    shadowColor: Colors.error,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  ghostContainer: {
    backgroundColor: 'transparent',
  },
  disabledContainer: {
    backgroundColor: '#D7DAE5',
    shadowOpacity: 0,
    elevation: 0,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconLeft: {
    marginRight: 8,
  },
  iconRight: {
    marginLeft: 8,
  },
  baseText: {
    fontWeight: '600',
    textAlign: 'center',
  },
  smText: {
    fontSize: Typography.fontSize.sm,
  },
  mdText: {
    fontSize: Typography.fontSize.md,
  },
  lgText: {
    fontSize: Typography.fontSize.lg,
  },
  primaryText: {
    color: Colors.textLight,
  },
  secondaryText: {
    color: Colors.primary,
  },
  outlineText: {
    color: Colors.primary,
  },
  dangerText: {
    color: Colors.textLight,
  },
  ghostText: {
    color: Colors.primary,
  },
  disabledText: {
    color: '#8E94A5',
  },
});
