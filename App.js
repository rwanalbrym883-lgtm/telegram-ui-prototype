import React from 'react';
import { StatusBar, Text, View, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider, useApp } from './src/context/AppContext';
import WelcomeScreen from './src/screens/WelcomeScreen';
import PhoneLoginScreen from './src/screens/PhoneLoginScreen';
import VerificationCodeScreen from './src/screens/VerificationCodeScreen';
import ChatListScreen from './src/screens/ChatListScreen';
import ChatRoomScreen from './src/screens/ChatRoomScreen';
import ChannelViewScreen from './src/screens/ChannelViewScreen';
import ChannelInfoScreen from './src/screens/ChannelInfoScreen';
import GroupChatScreen from './src/screens/GroupChatScreen';
import ChatSearchScreen from './src/screens/ChatSearchScreen';
import ContactsScreen from './src/screens/ContactsScreen';
import NewMessageScreen from './src/screens/NewMessageScreen';
import ContactProfileScreen from './src/screens/ContactProfileScreen';
import SharedMediaScreen from './src/screens/SharedMediaScreen';
import MediaViewerScreen from './src/screens/MediaViewerScreen';
import GroupInfoScreen from './src/screens/GroupInfoScreen';
import NewGroupMembersScreen from './src/screens/NewGroupMembersScreen';
import NewGroupSetupScreen from './src/screens/NewGroupSetupScreen';
import NewChannelScreen from './src/screens/NewChannelScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import PrivacyScreen from './src/screens/PrivacyScreen';
import AboutScreen from './src/screens/AboutScreen';

const FALLBACK_COLORS = {
  background: '#FFFFFF',
  primary: '#24A1DE',
  textPrimary: '#111827',
};

function ScreenRouter() {
  const appState = useApp();
  const { currentScreen, goBack, theme, isDark, isRTL } = appState;
  const params = appState.routeParams || global.__tempGroupParams || {};
  const colors = { ...FALLBACK_COLORS, ...(theme?.colors || {}) };

  if (currentScreen === 'Welcome') return <WelcomeScreen />;
  if (currentScreen === 'PhoneLogin') return <PhoneLoginScreen />;
  if (currentScreen === 'VerificationCode') return <VerificationCodeScreen />;
  if (currentScreen === 'ChatList') return <ChatListScreen />;
  if (currentScreen === 'ChatRoom') return <ChatRoomScreen />;
  if (currentScreen === 'ChannelView') return <ChannelViewScreen routeParams={params} />;
  if (currentScreen === 'ChannelInfo') return <ChannelInfoScreen routeParams={params} />;
  if (currentScreen === 'GroupChat') return <GroupChatScreen />;
  if (currentScreen === 'ChatSearch') return <ChatSearchScreen />;
  if (currentScreen === 'Contacts') return <ContactsScreen />;
  if (currentScreen === 'NewMessage') return <NewMessageScreen />;
  if (currentScreen === 'ContactProfile') return <ContactProfileScreen />;
  if (currentScreen === 'SharedMedia') return <SharedMediaScreen />;
  if (currentScreen === 'MediaViewer') return <MediaViewerScreen />;
  if (currentScreen === 'GroupInfo') return <GroupInfoScreen />;
  if (currentScreen === 'NewGroupMembers') return <NewGroupMembersScreen />;
  if (currentScreen === 'NewGroupSetup') return <NewGroupSetupScreen routeParams={params} />;
  if (currentScreen === 'NewChannel') return <NewChannelScreen />;
  if (currentScreen === 'Settings') return <SettingsScreen />;
  if (currentScreen === 'Privacy') return <PrivacyScreen />;
  if (currentScreen === 'About') return <AboutScreen />;

  return (
    <View style={[styles.placeholder, { backgroundColor: colors.background }]}>
      <Text style={[styles.placeholderText, { color: colors.textPrimary }]}>
        {isRTL ? `الشاشة التالية: ${currentScreen}` : `Next Screen: ${currentScreen}`}
      </Text>
      <TouchableOpacity
        style={[styles.backBtn, { backgroundColor: colors.primary }]}
        onPress={goBack}
      >
        <Text style={styles.backText}>
          {isRTL ? 'رجوع ←' : '← Go Back'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

function AppShell() {
  const { isDark, theme } = useApp();
  const bg = theme?.colors?.primary || FALLBACK_COLORS.primary;

  return (
    <>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={bg}
      />
      <ScreenRouter />
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    gap: 14,
  },
  placeholderText: {
    fontSize: 18,
    fontWeight: '600',
  },
  backBtn: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  backText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});