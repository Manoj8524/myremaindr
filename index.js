/**
 * @format
 */

import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';
import notifee from '@notifee/react-native';

// Register a foreground service to keep notifications non-dismissible
notifee.registerForegroundService(() => {
  return new Promise(() => {
    // Keep service alive; stop only when app decides
    // You can resolve this promise when all tasks complete
  });
});

AppRegistry.registerComponent(appName, () => App);
