import React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';

interface NotificationIndicatorProps {
  activeCount: number;
  onPress: () => void;
}

export const NotificationIndicator: React.FC<NotificationIndicatorProps> = ({
  activeCount,
  onPress,
}) => {
  const { theme } = useTheme();

  if (activeCount === 0) return null;

  const styles = StyleSheet.create({
    container: {
      position: 'absolute',
      top: 60,
      right: theme.spacing.lg,
      backgroundColor: theme.colors.primary,
      borderRadius: theme.borderRadius.xl,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      shadowColor: theme.colors.shadow,
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.25,
      shadowRadius: 4,
      elevation: 5,
      zIndex: 1000,
    },
    contentRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.xs,
    },
    logoSmall: {
      width: 14,
      height: 14,
      marginRight: theme.spacing.xs,
      resizeMode: 'contain',
    },
    text: {
      color: '#FFFFFF',
      fontSize: 12,
      fontWeight: '600',
    },
  });

  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      <View style={styles.contentRow}>
        <Image source={require('../../myremindr_logo.png')} style={styles.logoSmall} />
        <Text style={styles.text}>{activeCount} active notification{activeCount !== 1 ? 's' : ''}</Text>
      </View>
    </TouchableOpacity>
  );
};