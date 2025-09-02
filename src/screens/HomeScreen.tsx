import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  FlatList,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Task, TaskFormData } from '../types/Task';
import { StorageService } from '../utils/storage';
import { NotificationService } from '../utils/notifications';
import { useTheme } from '../contexts/ThemeContext';
import { TaskItem } from '../components/TaskItem';
import { AddTaskModal } from '../components/AddTaskModal';
import { FloatingActionButton } from '../components/FloatingActionButton';
import { NotificationIndicator } from '../components/NotificationIndicator';

export const HomeScreen: React.FC = () => {
  const { theme, isDark, toggleTheme } = useTheme();
  const safeAreaInsets = useSafeAreaInsets();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [showNotificationIndicator, setShowNotificationIndicator] = useState(false);

  useEffect(() => {
    loadTasks();
    NotificationService.configure();
  }, []);

  const loadTasks = async () => {
    try {
      const loadedTasks = await StorageService.getTasks();
      setTasks(loadedTasks);
    } catch (error) {
      console.error('Error loading tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddTask = async (taskData: TaskFormData) => {
    const newTask: Task = {
      id: Date.now().toString(),
      title: taskData.title,
      description: taskData.description,
      createdAt: new Date(),
      isCompleted: false,
      priority: taskData.priority,
      dueAt: taskData.dueAt ? new Date(taskData.dueAt) : undefined,
    };

    try {
      await StorageService.addTask(newTask);
      setTasks(prev => [...prev, newTask]);
      
      // Show notification for the new task
      NotificationService.showTaskNotification(newTask);
    } catch (error) {
      console.error('Error adding task:', error);
      Alert.alert('Error', 'Failed to add task. Please try again.');
    }
  };

  const handleToggleComplete = async (taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    const updatedTask = {
      ...task,
      isCompleted: !task.isCompleted,
      completedAt: !task.isCompleted ? new Date() : undefined,
    };

    try {
      setTogglingId(taskId);
      await StorageService.updateTask(taskId, updatedTask);
      setTasks(prev => prev.map(t => t.id === taskId ? updatedTask : t));
      
      // Cancel notification when task is completed
      if (updatedTask.isCompleted) {
        NotificationService.cancelTaskNotification(taskId);
      } else {
        // Show notification when task is marked as incomplete
        NotificationService.showTaskNotification(updatedTask);
      }
    } catch (error) {
      console.error('Error updating task:', error);
      Alert.alert('Error', 'Failed to update task. Please try again.');
    } finally {
      setTogglingId(null);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    Alert.alert(
      'Delete Task',
      'Are you sure you want to delete this task?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              setDeletingId(taskId);
              await StorageService.deleteTask(taskId);
              setTasks(prev => prev.filter(t => t.id !== taskId));
              NotificationService.cancelTaskNotification(taskId);
            } catch (error) {
              console.error('Error deleting task:', error);
              Alert.alert('Error', 'Failed to delete task. Please try again.');
            } finally {
              setDeletingId(null);
            }
          },
        },
      ]
    );
  };

  const completedTasks = tasks.filter(task => task.isCompleted);
  const pendingTasks = tasks.filter(task => !task.isCompleted);

  // Sort tasks: pending by dueAt asc (undefined last), then createdAt asc; completed by completedAt desc
  const sortedPending = [...pendingTasks].sort((a, b) => {
    const aDue = a.dueAt ? a.dueAt.getTime() : Number.POSITIVE_INFINITY;
    const bDue = b.dueAt ? b.dueAt.getTime() : Number.POSITIVE_INFINITY;
    if (aDue !== bDue) return aDue - bDue;
    return a.createdAt.getTime() - b.createdAt.getTime();
  });

  const sortedCompleted = [...completedTasks].sort((a, b) => {
    const aTime = a.completedAt ? a.completedAt.getTime() : a.createdAt.getTime();
    const bTime = b.completedAt ? b.completedAt.getTime() : b.createdAt.getTime();
    return bTime - aTime;
  });

  // Show notification indicator briefly when pending tasks exist or change
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    if (pendingTasks.length > 0) {
      setShowNotificationIndicator(true);
      timer = setTimeout(() => {
        setShowNotificationIndicator(false);
      }, 2000);
    } else {
      setShowNotificationIndicator(false);
    }

    return () => {
      if (timer) {
        clearTimeout(timer);
      }
    };
  }, [pendingTasks.length]);

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    header: {
      paddingTop: safeAreaInsets.top + theme.spacing.md,
      paddingHorizontal: theme.spacing.lg,
      paddingBottom: theme.spacing.lg,
      backgroundColor: theme.colors.background,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    headerTop: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: theme.spacing.md,
    },
    logo: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    logoIcon: {
      fontSize: 24,
      marginRight: theme.spacing.sm,
    },
    logoImage: {
      width: 28,
      height: 28,
      marginRight: theme.spacing.sm,
      resizeMode: 'contain',
    },
    logoText: {
      fontSize: 28,
      fontWeight: '700',
      color: theme.colors.text,
    },
    themeToggle: {
      padding: theme.spacing.sm,
      borderRadius: theme.borderRadius.md,
      backgroundColor: theme.colors.surface,
    },
    themeToggleText: {
      fontSize: 20,
    },
    subtitle: {
      fontSize: 16,
      color: theme.colors.textSecondary,
      lineHeight: 22,
    },
    statsContainer: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      marginTop: theme.spacing.md,
      paddingTop: theme.spacing.md,
      borderTopWidth: 1,
      borderTopColor: theme.colors.border,
    },
    statItem: {
      alignItems: 'center',
    },
    statNumber: {
      fontSize: 24,
      fontWeight: '700',
      color: theme.colors.primary,
    },
    statLabel: {
      fontSize: 14,
      color: theme.colors.textSecondary,
      marginTop: theme.spacing.xs,
    },
    content: {
      flex: 1,
    },
    emptyContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.xl,
    },
    emptyIcon: {
      fontSize: 64,
      marginBottom: theme.spacing.lg,
    },
    emptyLogo: {
      width: 96,
      height: 96,
      marginBottom: theme.spacing.lg,
      resizeMode: 'contain',
    },
    emptyTitle: {
      fontSize: 24,
      fontWeight: '600',
      color: theme.colors.text,
      marginBottom: theme.spacing.sm,
      textAlign: 'center',
    },
    emptySubtitle: {
      fontSize: 16,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      lineHeight: 22,
    },
    sectionHeader: {
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
      backgroundColor: theme.colors.surface,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.colors.text,
    },
    taskCount: {
      fontSize: 14,
      color: theme.colors.textSecondary,
      marginTop: theme.spacing.xs,
    },
  });

  const renderTask = ({ item }: { item: Task }) => (
    <TaskItem
      task={item}
      onToggleComplete={handleToggleComplete}
      onDelete={handleDeleteTask}
      toggling={togglingId === item.id}
      deleting={deletingId === item.id}
    />
  );

  const renderSectionHeader = (title: string, count: number) => (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Text style={styles.taskCount}>
        {count} {count === 1 ? 'task' : 'tasks'}
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: theme.colors.text, fontSize: 18 }}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={theme.colors.background}
      />
      
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.logo}>
            <Image source={require('../../myremindr_logo.png')} style={styles.logoImage} />
            <Text style={styles.logoText}>myremindr</Text>
          </View>
          <TouchableOpacity style={styles.themeToggle} onPress={toggleTheme}>
            <Text style={styles.themeToggleText}>{isDark ? '☀️' : '🌙'}</Text>
          </TouchableOpacity>
        </View>
        
        <Text style={styles.subtitle}>
          Your tasks, always within reach. Pin your priorities to the notification bar and clear them as you go – because every completed task deserves to be seen and celebrated
        </Text>

        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{pendingTasks.length}</Text>
            <Text style={styles.statLabel}>Pending</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{completedTasks.length}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{tasks.length}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>
        </View>
      </View>

      {tasks.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Image source={require('../../myremindr_logo.png')} style={styles.emptyLogo} />
          <Text style={styles.emptyTitle}>No tasks yet</Text>
          <Text style={styles.emptySubtitle}>
            Tap the + button to add your first task and start organizing your day!
          </Text>
        </View>
      ) : (
        <FlatList
          style={styles.content}
          data={[
            ...(sortedPending.length > 0 ? [{ type: 'header', title: 'Pending Tasks', count: sortedPending.length }] : []),
            ...sortedPending.map(task => ({ type: 'task', task })),
            ...(sortedCompleted.length > 0 ? [{ type: 'header', title: 'Completed Tasks', count: sortedCompleted.length }] : []),
            ...sortedCompleted.map(task => ({ type: 'task', task })),
          ]}
          renderItem={({ item }: any) => {
            if (item.type === 'header') {
              return renderSectionHeader(item.title, item.count);
            }
            return renderTask({ item: item.task });
          }}
          keyExtractor={(item: any, index) => 
            item.type === 'header' ? `header-${index}` : item.task.id
          }
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 100 }}
        />
      )}

      {showNotificationIndicator && (
        <NotificationIndicator
          activeCount={pendingTasks.length}
          onPress={() => {
            Alert.alert(
              'Active Notifications',
              `You have ${pendingTasks.length} pending task${pendingTasks.length !== 1 ? 's' : ''} in your notification bar.\n\nIn a real app, these would appear as persistent notifications that can only be cleared by completing the tasks in the app.`,
              [{ text: 'OK' }]
            );
          }}
        />
      )}

      <FloatingActionButton onPress={() => setIsModalVisible(true)} />

      <AddTaskModal
        visible={isModalVisible}
        onClose={() => setIsModalVisible(false)}
        onSubmit={handleAddTask}
      />
    </View>
  );
};