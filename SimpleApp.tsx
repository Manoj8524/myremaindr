
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  FlatList,
  Alert,
  StatusBar,
  Modal,
  ScrollView,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import notifee, { AndroidImportance } from '@notifee/react-native';

interface Task {
  id: string;
  title: string;
  description?: string;
  isCompleted: boolean;
  createdAt: Date;
}

const SimpleApp: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDescription, setNewTaskDescription] = useState('');
  const [isDark, setIsDark] = useState(false);

  // Notifications: channel id constant
  const CHANNEL_ID = 'note-pin-channel';

  React.useEffect(() => {
    async function setup() {
      try {
        // Android 13+ permission; safe on lower versions
        await notifee.requestPermission();
        await notifee.createChannel({
          id: CHANNEL_ID,
          name: 'myremindr',
          importance: AndroidImportance.HIGH,
        });
      } catch (e) {
        console.error('Failed to sync notification:', e);
      }
    }
    setup();
  }, []);

  React.useEffect(() => {
    async function syncNotification() {
      try {
        const pending = tasks.filter(t => !t.isCompleted);
        if (pending.length > 0) {
          await notifee.displayNotification({
            id: 'note-pin-ongoing',
            title: 'myremindr',
            body: `${pending.length} active task${pending.length !== 1 ? 's' : ''} - open app to view`,
            android: {
              channelId: CHANNEL_ID,
              smallIcon: 'ic_launcher', // uses app icon; replace with custom if available
              largeIcon: 'ic_launcher',
              color: '#FF6B6B',
              ongoing: true, // cannot be swiped away
              autoCancel: false,
              pressAction: { id: 'default' },
            },
          });
        } else {
          await notifee.cancelNotification('note-pin-ongoing');
        }
      } catch (e) {
        // no-op
      }
    }
    syncNotification();
  }, [tasks]);

  const theme = {
    colors: {
      primary: '#FF6B6B',
      background: isDark ? '#1A1A1A' : '#FFFFFF',
      surface: isDark ? '#2D2D2D' : '#F8F9FA',
      text: isDark ? '#FFFFFF' : '#2C3E50',
      textSecondary: isDark ? '#B0B0B0' : '#7F8C8D',
      border: isDark ? '#404040' : '#E9ECEF',
      success: '#2ECC71',
      error: '#E74C3C',
    },
  };

  const addTask = () => {
    if (newTaskTitle.trim()) {
      const newTask: Task = {
        id: Date.now().toString(),
        title: newTaskTitle.trim(),
        description: newTaskDescription.trim() || undefined,
        isCompleted: false,
        createdAt: new Date(),
      };
      setTasks(prev => [...prev, newTask]);
      setNewTaskTitle('');
      setNewTaskDescription('');
      setIsModalVisible(false);
      
      Alert.alert(
        'Task Added!',
        `"${newTask.title}" has been added to your notification bar.\n\nIn a real app, this would appear as a persistent notification.`,
        [{ text: 'OK' }]
      );
    }
  };

  const toggleTask = (taskId: string) => {
    setTasks(prev => prev.map(task => 
      task.id === taskId 
        ? { ...task, isCompleted: !task.isCompleted }
        : task
    ));
    
  const toggleTask = (taskId: string) => {
    // capture the original completion state before updating
    const task = tasks.find(t => t.id === taskId);
    const wasCompleted = task?.isCompleted;
    
    setTasks(prev => prev.map(task => 
      task.id === taskId 
        ? { ...task, isCompleted: !task.isCompleted }
        : task
    ));
    
    // only alert when we’ve just marked an incomplete task as complete
    if (task && !wasCompleted) {
      Alert.alert(
        'Task Completed!',
        `"${task.title}" has been marked as complete and removed from notifications.`,
        [{ text: 'OK' }]
      );
    }
  };

  const deleteTask = (taskId: string) => {
    Alert.alert(
      'Delete Task',
      'Are you sure you want to delete this task?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => setTasks(prev => prev.filter(t => t.id !== taskId)),
        },
      ]
    );
  };

  const pendingTasks = tasks.filter(task => !task.isCompleted);
  const completedTasks = tasks.filter(task => task.isCompleted);

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    header: {
      padding: 20,
      backgroundColor: theme.colors.surface,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    headerTop: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
    },
    logo: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    logoText: {
      fontSize: 28,
      fontWeight: '700',
      color: theme.colors.text,
      marginLeft: 8,
    },
    themeToggle: {
      padding: 8,
      borderRadius: 8,
      backgroundColor: theme.colors.background,
    },
    subtitle: {
      fontSize: 16,
      color: theme.colors.textSecondary,
      lineHeight: 22,
    },
    stats: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      marginTop: 16,
      paddingTop: 16,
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
      marginTop: 4,
    },
    notificationBar: {
      backgroundColor: theme.colors.primary,
      padding: 12,
      margin: 16,
      borderRadius: 12,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    notificationText: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '600',
      flex: 1,
    },
    notificationButton: {
      backgroundColor: 'rgba(255,255,255,0.2)',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 6,
    },
    notificationButtonText: {
      color: '#FFFFFF',
      fontSize: 12,
      fontWeight: '600',
    },
    content: {
      flex: 1,
    },
    emptyContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 32,
    },
    emptyIcon: {
      fontSize: 64,
      marginBottom: 24,
    },
    emptyTitle: {
      fontSize: 24,
      fontWeight: '600',
      color: theme.colors.text,
      marginBottom: 8,
      textAlign: 'center',
    },
    emptySubtitle: {
      fontSize: 16,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      lineHeight: 22,
    },
    taskItem: {
      backgroundColor: theme.colors.surface,
      margin: 16,
      marginVertical: 8,
      padding: 16,
      borderRadius: 12,
      borderLeftWidth: 4,
      borderLeftColor: theme.colors.primary,
    },
    taskHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 8,
    },
    taskTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.colors.text,
      flex: 1,
      marginRight: 8,
    },
    completedTitle: {
      textDecorationLine: 'line-through',
      color: theme.colors.textSecondary,
    },
    taskDescription: {
      fontSize: 14,
      color: theme.colors.textSecondary,
      marginBottom: 12,
    },
    taskActions: {
      flexDirection: 'row',
      gap: 8,
    },
    actionButton: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 8,
      minWidth: 80,
      alignItems: 'center',
    },
    completeButton: {
      backgroundColor: theme.colors.success,
    },
    undoButton: {
      backgroundColor: theme.colors.textSecondary,
    },
    deleteButton: {
      backgroundColor: theme.colors.error,
    },
    actionButtonText: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '600',
    },
    fab: {
      position: 'absolute',
      bottom: 32,
      right: 32,
      width: 60,
      height: 60,
      borderRadius: 30,
      backgroundColor: theme.colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
      elevation: 8,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
    },
    fabText: {
      fontSize: 24,
      color: '#FFFFFF',
      fontWeight: '300',
    },
    modal: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalContent: {
      backgroundColor: theme.colors.background,
      borderRadius: 20,
      padding: 24,
      margin: 24,
      width: '90%',
      maxHeight: '80%',
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 24,
    },
    modalTitle: {
      fontSize: 24,
      fontWeight: '700',
      color: theme.colors.text,
    },
    closeButton: {
      padding: 8,
      borderRadius: 8,
      backgroundColor: theme.colors.surface,
    },
    closeButtonText: {
      fontSize: 18,
      color: theme.colors.textSecondary,
      fontWeight: '600',
    },
    input: {
      borderWidth: 2,
      borderColor: theme.colors.border,
      borderRadius: 8,
      padding: 16,
      fontSize: 16,
      color: theme.colors.text,
      backgroundColor: theme.colors.surface,
      marginBottom: 16,
    },
    textArea: {
      height: 100,
      textAlignVertical: 'top',
    },
    modalActions: {
      flexDirection: 'row',
      gap: 16,
      marginTop: 24,
    },
    modalButton: {
      flex: 1,
      paddingVertical: 16,
      borderRadius: 8,
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 50,
    },
    cancelButton: {
      backgroundColor: theme.colors.surface,
      borderWidth: 2,
      borderColor: theme.colors.border,
    },
    submitButton: {
      backgroundColor: theme.colors.primary,
    },
    modalButtonText: {
      fontSize: 16,
      fontWeight: '600',
    },
    cancelButtonText: {
      color: theme.colors.text,
    },
    submitButtonText: {
      color: '#FFFFFF',
    },
  });

  const renderTask = ({ item }: { item: Task }) => (
    <View style={styles.taskItem}>
      <View style={styles.taskHeader}>
        <Text style={[styles.taskTitle, item.isCompleted && styles.completedTitle]}>
          {item.title}
        </Text>
      </View>
      {item.description && (
        <Text style={styles.taskDescription}>{item.description}</Text>
      )}
      <View style={styles.taskActions}>
        <TouchableOpacity
          style={[styles.actionButton, item.isCompleted ? styles.undoButton : styles.completeButton]}
          onPress={() => toggleTask(item.id)}
        >
          <Text style={styles.actionButtonText}>
            {item.isCompleted ? 'Undo' : 'Complete'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => deleteTask(item.id)}
        >
          <Text style={styles.actionButtonText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <StatusBar
          barStyle={isDark ? 'light-content' : 'dark-content'}
          backgroundColor={theme.colors.background}
        />
        
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View style={styles.logo}>
              <Text style={{ fontSize: 24 }}>📌</Text>
              <Text style={styles.logoText}>myremindr</Text>
            </View>
            <TouchableOpacity 
              style={styles.themeToggle} 
              onPress={() => setIsDark(!isDark)}
            >
              <Text style={{ fontSize: 20 }}>{isDark ? '☀️' : '🌙'}</Text>
            </TouchableOpacity>
          </View>
          
          <Text style={styles.subtitle}>
            Your tasks, always within reach. Pin your priorities to the notification bar and clear them as you go – because every completed task deserves to be seen and celebrated
          </Text>

          <View style={styles.stats}>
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

        {pendingTasks.length > 0 && (
          <TouchableOpacity 
            style={styles.notificationBar}
            onPress={() => Alert.alert(
              'Notification Bar Simulation',
              `${pendingTasks.length} task${pendingTasks.length !== 1 ? 's' : ''} would be shown in your notification bar.\n\nThese notifications persist until you complete the tasks in the app - they cannot be swiped away!`,
              [{ text: 'OK' }]
            )}
          >
            <Text style={styles.notificationText}>
              📌 {pendingTasks.length} active notification{pendingTasks.length !== 1 ? 's' : ''}
            </Text>
            <View style={styles.notificationButton}>
              <Text style={styles.notificationButtonText}>View</Text>
            </View>
          </TouchableOpacity>
        )}

        {tasks.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📝</Text>
            <Text style={styles.emptyTitle}>No tasks yet</Text>
            <Text style={styles.emptySubtitle}>
              Tap the + button to add your first task and start organizing your day!
            </Text>
          </View>
        ) : (
          <FlatList
            style={styles.content}
            data={[...pendingTasks, ...completedTasks]}
            renderItem={renderTask}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 100 }}
          />
        )}

        <TouchableOpacity
          style={styles.fab}
          onPress={() => setIsModalVisible(true)}
        >
          <Text style={styles.fabText}>+</Text>
        </TouchableOpacity>

        <Modal
          visible={isModalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setIsModalVisible(false)}
        >
          <View style={styles.modal}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Add New Task</Text>
                <TouchableOpacity 
                  style={styles.closeButton} 
                  onPress={() => setIsModalVisible(false)}
                >
                  <Text style={styles.closeButtonText}>✕</Text>
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                <TextInput
                  style={styles.input}
                  value={newTaskTitle}
                  onChangeText={setNewTaskTitle}
                  placeholder="Enter task title..."
                  placeholderTextColor={theme.colors.textSecondary}
                  maxLength={100}
                />

                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={newTaskDescription}
                  onChangeText={setNewTaskDescription}
                  placeholder="Enter task description..."
                  placeholderTextColor={theme.colors.textSecondary}
                  multiline
                  maxLength={500}
                />
              </ScrollView>

              <View style={styles.modalActions}>
                <TouchableOpacity 
                  style={[styles.modalButton, styles.cancelButton]} 
                  onPress={() => setIsModalVisible(false)}
                >
                  <Text style={[styles.modalButtonText, styles.cancelButtonText]}>
                    Cancel
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, styles.submitButton]}
                  onPress={addTask}
                  disabled={!newTaskTitle.trim()}
                >
                  <Text style={[styles.modalButtonText, styles.submitButtonText]}>
                    Add Task
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

export default SimpleApp;