import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Image,
  Animated,
  StatusBar
} from 'react-native';
import * as LucideIcons from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';

const BADGE_VARIANTS = {
  primary: { bg: '#E8F5EE', text: '#16A36A' },
  indigo: { bg: '#E8F5EE', text: '#16A36A' },
  gold: { bg: '#FEF3C7', text: '#B45309' },
  amber: { bg: '#FEF3C7', text: '#B45309' },
  cyan: { bg: '#ECFEFF', text: '#0E7490' },
  success: { bg: '#DCFCE7', text: '#15803D' },
  danger: { bg: '#FFE4E6', text: '#BE123C' },
  rose: { bg: '#FFE4E6', text: '#BE123C' },
  purple: { bg: '#F3E8FF', text: '#6D28D9' },
  neutral: { bg: '#F3F4F6', text: '#4B5563' },
};

const BADGE_DARK_VARIANTS = {
  primary: { bg: 'rgba(201, 168, 76, 0.15)', text: '#16A36A' },
  indigo: { bg: 'rgba(201, 168, 76, 0.15)', text: '#16A36A' },
  gold: { bg: 'rgba(201, 168, 76, 0.2)', text: '#16A36A' },
  amber: { bg: 'rgba(201, 168, 76, 0.2)', text: '#16A36A' },
  cyan: { bg: '#0A1F22', text: '#22D3EE' },
  success: { bg: '#062019', text: '#34D399' },
  danger: { bg: '#200A10', text: '#FB7185' },
  rose: { bg: '#200A10', text: '#FB7185' },
  purple: { bg: '#1A0F30', text: '#A78BFA' },
  neutral: { bg: '#1E2130', text: '#9CA3AF' },
};

export const Badge = ({ label, variant = 'neutral', style }) => {
  const { isDark } = useTheme();
  const palette = isDark ? BADGE_DARK_VARIANTS : BADGE_VARIANTS;
  const colors = palette[variant] || palette.neutral;

  return (
    <View style={[styles.badge, { backgroundColor: colors.bg }, style]}>
      <Text style={[styles.badgeText, { color: colors.text }]}>{label}</Text>
    </View>
  );
};

export const Button = ({
  title,
  onPress,
  loading,
  disabled,
  variant = 'primary',
  size = 'md',
  style,
  textStyle,
  icon
}) => {
  const { theme } = useTheme();

  const getBg = () => {
    if (disabled) return theme.textDim;
    switch (variant) {
      case 'secondary': return theme.bgSubtle;
      case 'outline': return 'transparent';
      case 'danger': return theme.roseLight;
      case 'ghost': return 'transparent';
      default: return theme.primary;
    }
  };

  const getTextColor = () => {
    switch (variant) {
      case 'secondary': return theme.textSecondary;
      case 'outline': return theme.primary;
      case 'danger': return theme.danger;
      case 'ghost': return theme.textMuted;
      default: return '#FFFFFF';
    }
  };

  const getBorder = () => {
    switch (variant) {
      case 'outline': return { borderWidth: 1.5, borderColor: theme.primary };
      case 'danger': return { borderWidth: 1, borderColor: theme.danger };
      default: return {};
    }
  };

  const getPadding = () => {
    switch (size) {
      case 'sm': return { paddingVertical: 7, paddingHorizontal: 14 };
      case 'lg': return { paddingVertical: 15, paddingHorizontal: 24 };
      default: return { paddingVertical: 11, paddingHorizontal: 18 };
    }
  };

  const getFontSize = () => {
    switch (size) {
      case 'sm': return 12;
      case 'lg': return 16;
      default: return 14;
    }
  };

  return (
    <TouchableOpacity
      style={[
        styles.btn,
        getPadding(),
        getBorder(),
        { backgroundColor: getBg() },
        style
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.82}
    >
      {loading ? (
        <ActivityIndicator size="small" color={getTextColor()} />
      ) : (
        <View style={styles.btnInner}>
          {icon && <View style={{ marginRight: 6 }}>{icon}</View>}
          <Text style={[styles.btnText, { color: getTextColor(), fontSize: getFontSize() }, textStyle]}>
            {title}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

export const GlassCard = ({ children, style, topAccent, noPadding }) => {
  const { theme } = useTheme();
  return (
    <View
      style={[
        styles.glassCard,
        {
          backgroundColor: theme.bgCard,
          borderColor: theme.border,
          shadowColor: theme.shadow,
          borderTopColor: topAccent || theme.border,
          borderTopWidth: topAccent ? 3 : 1,
        },
        noPadding && { padding: 0 },
        style
      ]}
    >
      {children}
    </View>
  );
};

export const Input = ({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry,
  keyboardType,
  autoCapitalize,
  multiline,
  numberOfLines,
  style,
  inputStyle,
  rightIcon,
  onRightIconPress,
  error,
  hint,
  editable = true,
}) => {
  const { theme } = useTheme();
  const [focused, setFocused] = useState(false);

  return (
    <View style={[styles.inputWrapper, style]}>
      {label ? (
        <Text style={[styles.inputLabel, { color: theme.textMuted }]}>{label}</Text>
      ) : null}

      <View
        style={[
          styles.inputContainer,
          {
            backgroundColor: theme.bgInput,
            borderColor: error
              ? theme.danger
              : focused
              ? theme.borderFocus
              : theme.border,
          },
          focused && styles.inputFocused,
          multiline && { minHeight: 80, alignItems: 'flex-start' },
        ]}
      >
        <TextInput
          style={[
            styles.inputField,
            {
              color: theme.textPrimary,
              textAlignVertical: multiline ? 'top' : 'center',
            },
            inputStyle,
          ]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder || label}
          placeholderTextColor={theme.textPlaceholder}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize || 'sentences'}
          multiline={multiline}
          numberOfLines={numberOfLines}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          editable={editable}
        />
        {rightIcon && (
          <TouchableOpacity onPress={onRightIconPress} style={styles.inputRightIcon} activeOpacity={0.7}>
            {rightIcon}
          </TouchableOpacity>
        )}
      </View>

      {error ? (
        <Text style={[styles.inputError, { color: theme.danger }]}>{error}</Text>
      ) : hint ? (
        <Text style={[styles.inputHint, { color: theme.textDim }]}>{hint}</Text>
      ) : null}
    </View>
  );
};

export const Loader = ({ message = 'Loading...' }) => {
  const { theme } = useTheme();
  return (
    <View style={[styles.loaderContainer, { backgroundColor: theme.bg }]}>
      <ActivityIndicator size="large" color={theme.primary} />
      <Text style={[styles.loaderText, { color: theme.textMuted }]}>{message}</Text>
    </View>
  );
};

export const SplashScreen = ({ onFinish, logoSource }) => {
  const [fadeAnim] = useState(new Animated.Value(0));
  const [scaleAnim] = useState(new Animated.Value(0.92));
  const [logoLoaded, setLogoLoaded] = useState(false);
  const logoTimerRef = useRef(null);
  const fallbackTimerRef = useRef(null);
  const finishedRef = useRef(false);

  const dismiss = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;

    if (logoTimerRef.current) clearTimeout(logoTimerRef.current);
    if (fallbackTimerRef.current) clearTimeout(fallbackTimerRef.current);

    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 250,
      useNativeDriver: true,
    }).start(() => {
      if (onFinish) onFinish();
    });
  };

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 220,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 6,
        useNativeDriver: true,
      }),
    ]).start();

    fallbackTimerRef.current = setTimeout(dismiss, 3000);

    return () => {
      if (logoTimerRef.current) clearTimeout(logoTimerRef.current);
      if (fallbackTimerRef.current) clearTimeout(fallbackTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!logoLoaded) return;
    if (fallbackTimerRef.current) clearTimeout(fallbackTimerRef.current);
    logoTimerRef.current = setTimeout(dismiss, 500);
  }, [logoLoaded]);

  return (
    <View style={styles.splashContainer}>
      <StatusBar barStyle="light-content" backgroundColor="#16A36A" />
      <Animated.View
        style={[
          styles.splashContent,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        <View style={styles.splashLogoWrapper}>
          <Image
            source={
              typeof logoSource === 'string' ? { uri: logoSource } : logoSource
            }
            style={styles.splashLogoImage}
            resizeMode="cover"
            onLoad={() => setLogoLoaded(true)}
            onError={() => setLogoLoaded(true)}
          />
        </View>

        <Text style={styles.splashAppName}>CampusOne</Text>
        <Text style={styles.splashAppTagline}>Smart Campus Ecosystem</Text>

        <View style={styles.splashLoadingBarWrapper}>
          <View style={styles.splashLoadingBarTrack}>
            <View style={styles.splashLoadingBarFill} />
          </View>
        </View>
      </Animated.View>
    </View>
  );
};

export const Icon = ({ name, size = 20, color = '#1E293B', style }) => {
  const formattedName = name
    ? name
        .split('-')
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join('')
    : 'HelpCircle';

  const LucideComponent = LucideIcons[formattedName] || LucideIcons[name] || LucideIcons.HelpCircle;

  if (LucideComponent) {
    return (
      <View style={[styles.iconContainer, style]}>
        <LucideComponent size={size} color={color} strokeWidth={1.75} />
      </View>
    );
  }

  const fallbackEmojis = {
    Search: '🔍',
    Book: '📚',
    HelpCircle: '❓',
    Users: '👥',
    ShoppingBag: '🛒',
    MessageSquare: '💬',
    User: '👤',
    Shield: '🛡️',
    Sparkles: '✨',
    Star: '⭐',
    Building: '🏛️',
    Flame: '🔥',
    LogOut: '🚪',
    ArrowRight: '→',
    ArrowLeft: '←',
    Check: '✓',
    Bell: '🔔'
  };

  return (
    <View style={[styles.iconContainer, style]}>
      <Text style={{ fontSize: size * 0.9, color }}>{fallbackEmojis[formattedName] || '●'}</Text>
    </View>
  );
};

export const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 20,
    alignSelf: 'flex-start',
    marginRight: 6,
    marginBottom: 4,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.1,
  },
  btn: {
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  btnInner: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  btnText: {
    fontWeight: '600',
    letterSpacing: 0.1,
  },
  glassCard: {
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 2,
  },
  inputWrapper: {
    marginBottom: 14,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 6,
    letterSpacing: 0.1,
  },
  inputContainer: {
    borderWidth: 1.5,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  },
  inputFocused: {
    shadowColor: '#16A36A',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.18,
    shadowRadius: 6,
    elevation: 0,
  },
  inputField: {
    flex: 1,
    fontSize: 14,
    fontWeight: '400',
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  inputRightIcon: {
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  inputError: {
    fontSize: 11,
    marginTop: 4,
    fontWeight: '500',
  },
  inputHint: {
    fontSize: 11,
    marginTop: 4,
  },
  loaderContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  loaderText: {
    marginTop: 14,
    fontSize: 14,
    fontWeight: '400',
  },
  splashContainer: {
    flex: 1,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  splashContent: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  splashLogoWrapper: {
    width: 120,
    height: 120,
    borderRadius: 30,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 10,
    overflow: 'hidden',
  },
  splashLogoImage: {
    width: '100%',
    height: '100%',
    borderRadius: 30,
  },
  splashAppName: {
    fontSize: 32,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.5,
    marginBottom: 6,
  },
  splashAppTagline: {
    fontSize: 14,
    fontWeight: '600',
    color: '#16A36A',
    letterSpacing: 0.5,
  },
  splashLoadingBarWrapper: {
    marginTop: 32,
    width: 140,
  },
  splashLoadingBarTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    overflow: 'hidden',
  },
  splashLoadingBarFill: {
    width: '100%',
    height: '100%',
    backgroundColor: '#16A36A',
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default {
  Badge,
  Button,
  GlassCard,
  Input,
  Loader,
  SplashScreen,
  Icon,
};
