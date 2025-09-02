---
description: Repository Information Overview
alwaysApply: true
---

# MyApp Information

## Summary
A React Native mobile application project bootstrapped using `@react-native-community/cli`. The app is configured for both Android and iOS platforms, using TypeScript for development.

## Structure
- **android/**: Android platform-specific code and configuration
- **ios/**: iOS platform-specific code and configuration
- **__tests__/**: Test files for the application
- **.bundle/**: Ruby bundler configuration for iOS dependencies
- **App.tsx**: Main application component
- **index.js**: Entry point for the React Native application

## Language & Runtime
**Language**: TypeScript/JavaScript
**Version**: TypeScript 5.8.3
**Runtime**: Node.js >=20
**Framework**: React Native 0.81.1, React 19.1.0
**Build System**: Metro (React Native bundler)
**Package Manager**: npm

## Dependencies
**Main Dependencies**:
- react-native: 0.81.1
- react: 19.1.0
- @react-native/new-app-screen: 0.81.1
- react-native-safe-area-context: ^5.5.2

**Development Dependencies**:
- typescript: ^5.8.3
- jest: ^29.6.3
- eslint: ^8.19.0
- @babel/core: ^7.25.2
- @react-native/typescript-config: 0.81.1
- @types/react: ^19.1.0

## Build & Installation
```bash
# Install dependencies
npm install

# For iOS, install CocoaPods dependencies
bundle install
bundle exec pod install --project-directory=ios

# Start Metro bundler
npm start

# Run on Android
npm run android

# Run on iOS
npm run ios
```

## Platform Configuration
**Android**:
- Build Tools: 36.0.0
- Min SDK: 24
- Target SDK: 36
- Kotlin Version: 2.1.20

**iOS**:
- Uses CocoaPods for dependency management
- Swift-based AppDelegate

## Testing
**Framework**: Jest
**Test Location**: `__tests__/` directory
**Configuration**: jest.config.js with 'react-native' preset
**Run Command**:
```bash
npm test
```