import notifee, { AndroidImportance, TimestampTrigger, TriggerType } from '@notifee/react-native';
import { Platform } from 'react-native';
import { Task } from '../types/Task';
import { StorageService } from './storage';

const CHANNEL_ID = 'note-pin-channel';
// Cache latest task data for re-posting after user clears notification
const cachedTasks: Map<string, Task> = new Map();

class NotificationServiceClass {
  private activeNotifications: Set<string> = new Set();
  private pollTimer: ReturnType<typeof setInterval> | null = null;

  async configure() {
    try {
      await notifee.requestPermission();
      await notifee.createChannel({
        id: CHANNEL_ID,
        name: 'myremindr',
        importance: AndroidImportance.HIGH,
      });
    } catch (e) {
      // no-op: best effort
    }

    // Start 1-second poller to ensure active tasks stay pinned
    if (!this.pollTimer) {
      this.pollTimer = setInterval(async () => {
        try {
          const tasks = await StorageService.getTasks();
          const pending = tasks.filter(t => !t.isCompleted);

          // Ensure notifications for all pending tasks
          for (const t of pending) {
            // keep cache up to date for swipe-to-clear re-posting
            cachedTasks.set(t.id, t);
            const shown = await this.isDisplayed(t.id);
            if (!shown) {
              await this.showTaskNotification(t);
            } else {
              // keep internal active set in sync if we detect it displayed
              this.activeNotifications.add(t.id);
            }
          }

          // Cancel notifications for tasks that are now completed or deleted
          const activeIds = new Set(this.activeNotifications);
          for (const id of activeIds) {
            const task = tasks.find(t => t.id === id);
            if (!task || task.isCompleted) {
              await this.cancelTaskNotification(id);
            }
          }
        } catch (err) {
          // ignore transient storage/notifee errors
        }
      }, 1000);
    }
  }

  private async isDisplayed(id: string): Promise<boolean> {
    try {
      const displayed: any = await (notifee as any).getDisplayedNotifications?.();
      if (Array.isArray(displayed)) {
        return displayed.some((n: any) => {
          const nid = String(n?.id ?? n?.notification?.id ?? '');
          return nid === id;
        });
      }
    } catch {
      // ignore; fall back to internal set
    }
    return this.activeNotifications.has(id);
  }

  async showTaskNotification(task: Task) {
    try {
      this.activeNotifications.add(task.id);
      cachedTasks.set(task.id, task);

      await notifee.displayNotification({
        id: task.id,
        title: `📌 ${task.title}`,
        body: task.description || 'Tap to view',
        android: {
          channelId: CHANNEL_ID,
          smallIcon: 'ic_launcher',
          largeIcon: 'ic_launcher',
          color: '#FF6B6B',
          ongoing: true,
          autoCancel: false,
          // Remove foreground service to allow multiple ongoing notifications
          // asForegroundService: true,
          pressAction: { id: 'default' },
        },
      });

      // Optional: schedule a reminder at due time if provided (foreground-only reminder)
      if (task.dueAt && Platform.OS === 'android') {
        const trigger: TimestampTrigger = {
          type: TriggerType.TIMESTAMP,
          timestamp: task.dueAt.getTime(),
          alarmManager: true,
        };
        await notifee.createTriggerNotification(
          {
            id: `${task.id}-due`,
            title: `⏰ Due: ${task.title}`,
            body: 'Your task is due now.',
            android: {
              channelId: CHANNEL_ID,
              smallIcon: 'ic_launcher',
              color: '#FF6B6B',
              ongoing: true,
              autoCancel: false,
              // asForegroundService: true,
              pressAction: { id: 'default' },
            },
          },
          trigger,
        );
      }
    } catch (e) {
      // fail silently in demo
    }
  }

  async cancelTaskNotification(taskId: string) {
    try {
      this.activeNotifications.delete(taskId);
      cachedTasks.delete(taskId);
      await notifee.cancelNotification(taskId);
      await notifee.cancelNotification(`${taskId}-due`);
    } catch (e) {
      // no-op
    }
  }

  async cancelAllNotifications() {
    try {
      this.activeNotifications.clear();
      cachedTasks.clear();
      await notifee.cancelAllNotifications();
    } catch (e) {
      // no-op
    }
  }

  getActiveNotifications(): string[] {
    return Array.from(this.activeNotifications);
  }

  hasActiveNotification(taskId: string): boolean {
    return this.activeNotifications.has(taskId);
  }
}

export const NotificationService = new NotificationServiceClass();

// Foreground + background events: re-post if user clears notification
notifee.onForegroundEvent(async ({ type, detail }) => {
  if (type === (notifee as any).EventType.DISMISSED) {
    const id = String(detail.notification?.id || '');
    if (!id) return;
    // Only re-post if still active in our set (not completed)
    if (NotificationService.hasActiveNotification(id)) {
      // brief delay so user sees it reappear
      setTimeout(() => {
        const t = cachedTasks.get(id);
        if (t) NotificationService.showTaskNotification(t);
      }, 1200);
    }
  }
});

notifee.onBackgroundEvent(async ({ type, detail }) => {
  if (type === (notifee as any).EventType.DISMISSED) {
    const id = String(detail.notification?.id || '');
    if (!id) return;
    if (NotificationService.hasActiveNotification(id)) {
      const t = cachedTasks.get(id);
      if (t) await NotificationService.showTaskNotification(t);
    }
  }
});