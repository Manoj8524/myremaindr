import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { Task } from '../types/Task';
import { useTheme } from '../contexts/ThemeContext';

interface TaskItemProps {
  task: Task;
  onToggleComplete: (taskId: string) => void;
  onDelete: (taskId: string) => void;
  toggling?: boolean;
  deleting?: boolean;
}

export const TaskItem: React.FC<TaskItemProps> = ({
  task,
  onToggleComplete,
  onDelete,
  toggling,
  deleting,
}) => {
  const { theme } = useTheme();

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return theme.colors.error;
      case 'medium':
        return theme.colors.warning;
      case 'low':
        return '#3498DB';
      default:
        return theme.colors.textSecondary;
    }
  };

  const formatDate = (date: Date) => {
    return (
      date.toLocaleDateString('en-US', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }) +
      ' - ' +
      date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      })
    );
  };

  const styles = StyleSheet.create({
    container: {
      backgroundColor: 'transparent', // simple, flat list look
      paddingVertical: theme.spacing.md,
      paddingHorizontal: theme.spacing.md,
      marginHorizontal: theme.spacing.md,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: '#E9ECEF', // subtle divider
    },
    completedContainer: {
      opacity: 0.9,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: theme.spacing.md,
    },
    titleContainer: {
      flex: 1,
    },
    title: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.colors.text,
      marginBottom: theme.spacing.xs,
    },
    completedTitle: {
      textDecorationLine: 'line-through',
      color: theme.colors.textSecondary,
    },
    priorityInline: {
      color: getPriorityColor(task.priority),
      fontWeight: '600',
      textTransform: 'capitalize',
    },
    description: {
      fontSize: 14,
      color: theme.colors.textSecondary,
      lineHeight: 20,
      marginTop: theme.spacing.xs,
    },
    dateText: {
      fontSize: 12,
      color: theme.colors.textSecondary,
      marginTop: theme.spacing.xs,
    },
    actions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.xs, // further reduce center space between actions
    },
    actionButton: {
      paddingVertical: theme.spacing.xs,
      paddingHorizontal: theme.spacing.xs,
    },
    actionText: {
      fontSize: 14,
      fontWeight: '600',
      textDecorationLine: 'underline',
    },
    actionTextComplete: {
      // Use blue for Undo when completed, otherwise success green for Complete
      color: task.isCompleted ? '#3498DB' : theme.colors.success,
    },
    actionTextDelete: {
      // lighter red for Delete
      color: '#FF6B6B',
    },
    actionDisabled: {
      opacity: 0.6,
    },
  });

  return (
    <View style={[styles.container, task.isCompleted && styles.completedContainer]}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Text style={[styles.title, task.isCompleted && styles.completedTitle]}>
            {task.title}
            <Text style={styles.priorityInline}>{` - ${task.priority}`}</Text>
          </Text>

          {task.description ? (
            <Text style={styles.description}>{task.description}</Text>
          ) : null}

          <Text style={styles.dateText}>
            {task.dueAt
              ? `Due: ${formatDate(task.dueAt)}`
              : `Created: ${formatDate(task.createdAt)}`}
          </Text>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.actionButton, toggling && styles.actionDisabled]}
            onPress={() => onToggleComplete(task.id)}
            disabled={!!toggling}
          >
            {toggling ? (
              <ActivityIndicator color={task.isCompleted ? '#3498DB' : theme.colors.success} />
            ) : (
              <Text style={[styles.actionText, styles.actionTextComplete]}>
                {task.isCompleted ? 'Undo' : 'Complete'}
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, deleting && styles.actionDisabled]}
            onPress={() => onDelete(task.id)}
            disabled={!!deleting}
          >
            {deleting ? (
              <ActivityIndicator color={'#FF6B6B'} />
            ) : (
              <Text style={[styles.actionText, styles.actionTextDelete]}>Delete</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};