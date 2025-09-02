export interface Task {
  id: string;
  title: string;
  description?: string;
  isCompleted: boolean;
  createdAt: Date;
  completedAt?: Date;
  priority: 'low' | 'medium' | 'high';
  dueAt?: Date;
}

// Data used when creating a task via form (e.g., AddTaskModal)
export interface TaskFormData {
  title: string;
  description?: string;
  priority: 'low' | 'medium' | 'high';
  // Accept several input shapes; converted to Date where used
  dueAt?: Date | number | string;
}export interface Task {
  id: string;
  title: string;
  description?: string;
  isCompleted: boolean;
  createdAt: Date;
  completedAt?: Date;
  priority: 'low' | 'medium' | 'high';
  dueAt?: Date;
}

// Data used when creating a task via form (e.g., AddTaskModal)
export interface TaskFormData {
  title: string;
  description?: string;
  priority: 'low' | 'medium' | 'high';
  // Accept several input shapes; converted to Date where used
  dueAt?: Date | number | string;
}