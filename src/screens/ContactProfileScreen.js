import React, { useEffect, useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';

const FALLBACK_COLORS = {
  background: '#FFFFFF',
  surface: '#F4F6F8',
  surfaceElevated: '#FFFFFF',
  primary: '#24A1DE',
  textPrimary: '#111827',
  textSecondary: '#6B7280',
  border: '#E5E7EB',
};

function formatUsername(raw) {
  const cleaned = String(raw || 'telegram_user').trim().replace(/^@+/, '');
  return `@${cleaned || 'telegram_user'}`;
}

export default function ContactProfileScreen() {
  const {
    contacts = [],
    chats = [],
    activeChatId,
    selectedContactId,
    routeParams = {},
    userProfile,
    navigateTo,
    goBack,
    theme,
  } = useApp();

  const colors = { ...FALLBACK_COLORS, ...(theme?.colors || {}) };
  const titleSize = theme?.fontSize?.title ?? 22;

  const safeContacts = Array.isArray(contacts) ? contacts : [];
  const safeChats = Array.isArray(chats) ? chats : [];

  const isMyProfile = Boolean(
    routeParams?.isMe ||
      routeParams?.contactId === 'me' ||
      (userProfile?.id && routeParams?.contactId === userProfile.id)
  );

  const activeChat = useMemo(() => {
    return safeChats.find((c) => c.id === activeChatId) || null;
  }, [safeChats, activeChatId]);

  const contact = useMemo(() => {
    if (isMyProfile && userProfile) {
      return {
        id: userProfile.id || 'me',
        name: userProfile.name || 'Rawan Albreem',
        username: userProfile.username || '@rawan_dev',
        phone: userProfile.phone || '+970 59 ••• ••••',
        status: 'online',
        avatarColor: colors.primary,
        muted: false,
      };
    }

    const targetId = routeParams?.contactId || selectedContactId;
    const bySelected = safeContacts.find((c) => c.id === targetId);
    if (bySelected) return bySelected;

    if (activeChat) {
      const byChat = safeContacts.find(
        (c) =>
          c.id === activeChat.peerId ||
          c.id === activeChat.contactId ||
          String(c.name || '').toLowerCase() ===
            String(activeChat.title || '').toLowerCase()
      );
      if (byChat) return byChat;

      const slug = String(activeChat.title || 'contact')
        .toLowerCase()
        .replace(/[^a-z0-9_]+/g, '_')
        .replace(/^_+|_+$/g, '');

      return {
        id: activeChat.peerId || activeChat.contactId || activeChat.id,
        name: activeChat.title || 'Contact',
        username: `@${slug || 'contact'}`,
        phone: '+970 59 000 0000',
        status: activeChat.status || 'last seen recently',
        avatarColor: activeChat.avatarColor || colors.primary,
        muted: Boolean(activeChat.muted),
      };
    }

    return (
      safeContacts[0] || {
        id: 'u1',
        name: 'Lamis Al-Najjar',
        username: '@lamis_ui',
        phone: '+970 59 111 2233',
        status: 'last seen recently',
        avatarColor: '#24A1DE',
        muted: false,
      }
    );
  }, [
    isMyProfile,
    userProfile,
    routeParams?.contactId,
    safeContacts,
    selectedContactId,
    activeChat,
    colors.primary,
  ]);

  const [notificationsOn, setNotificationsOn] = useState(!contact?.muted);

  useEffect(() => {
    setNotificationsOn(!contact?.muted);
  }, [contact?.id, contact?.muted]);

  const initial = contact?.name ? contact.name.trim().charAt(0).toUpperCase() : '?';
  const displayUsername = formatUsername(contact?.username);

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <TouchableOpacity onPress={goBack} style={styles.headerBtn}>
          <Text style={styles.headerAction}>←</Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>
          {isMyProfile ? 'My Profile' : 'Contact Info'}
        </Text>

        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View
          style={[
            styles.profileCard,
            {
              backgroundColor: colors.surfaceElevated,
              borderBottomColor: colors.border,
            },
          ]}
        >
          <View
            style={[
              styles.avatarLarge,
              { backgroundColor: contact?.avatarColor || colors.primary },
            ]}
          >
            <Text style={styles.avatarLargeText}>{initial}</Text>
          </View>

          <Text
            style={[
              styles.nameText,
              { color: colors.textPrimary, fontSize: titleSize },
            ]}
          >
            {contact?.name}
          </Text>

          <Text style={[styles.statusText, { color: colors.textSecondary }]}>
            {contact?.status || 'last seen recently'}
          </Text>

          {!isMyProfile ? (
            <View style={styles.actionButtonsRow}>
              <TouchableOpacity
                style={[styles.primaryActionBtn, { backgroundColor: colors.primary }]}
                onPress={() =>
                  activeChatId
                    ? navigateTo('ChatRoom', {
                        chatId: activeChatId,
                        contactId: contact?.id,
                      })
                    : goBack()
                }
              >
                <Text style={styles.primaryActionText}>💬 Back to Chat</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.secondaryActionBtn,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
                onPress={() =>
                  navigateTo('SharedMedia', {
                    chatId: activeChatId,
                    contactId: contact?.id,
                    mediaTab: 'photos',
                  })
                }
              >
                <Text
                  style={[
                    styles.secondaryActionText,
                    { color: colors.textPrimary },
                  ]}
                >
                  🖼️ Shared Media
                </Text>
              </TouchableOpacity>
            </View>
          ) : null}
        </View>

        <View
          style={[
            styles.infoSection,
            {
              backgroundColor: colors.surfaceElevated,
              borderColor: colors.border,
            },
          ]}
        >
          <Text style={[styles.sectionLabel, { color: colors.primary }]}>Info</Text>

          <View style={[styles.infoRow, { borderBottomColor: colors.border }]}>
            <Text
              selectable
              style={[styles.infoTitle, { color: colors.textPrimary }]}
            >
              {contact?.phone || '+970 59 111 2233'}
            </Text>
            <Text style={[styles.infoSub, { color: colors.textSecondary }]}>
              Phone
            </Text>
          </View>

          <View style={[styles.infoRow, { borderBottomColor: colors.border }]}>
            <Text
              selectable
              style={[styles.infoTitle, { color: colors.textPrimary }]}
            >
              {displayUsername}
            </Text>
            <Text style={[styles.infoSub, { color: colors.textSecondary }]}>
              Username
            </Text>
          </View>

          {!isMyProfile ? (
            <View style={styles.switchRow}>
              <View style={styles.switchTextWrap}>
                <Text style={[styles.infoTitle, { color: colors.textPrimary }]}>
                  Notifications
                </Text>
                <Text style={[styles.infoSub, { color: colors.textSecondary }]}>
                  {notificationsOn ? 'Enabled for this chat' : 'Muted'}
                </Text>
              </View>
              <Switch
                value={notificationsOn}
                onValueChange={setNotificationsOn}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#FFFFFF"
              />
            </View>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingVertical: 12,
  },
  headerBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  headerAction: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  headerSpacer: {
    width: 34,
  },
  content: {
    paddingBottom: 28,
    gap: 12,
  },
  profileCard: {
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    gap: 6,
  },
  avatarLarge: {
    width: 82,
    height: 82,
    borderRadius: 41,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  avatarLargeText: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '700',
  },
  nameText: {
    fontWeight: '700',
  },
  statusText: {
    fontSize: 14,
  },
  actionButtonsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  primaryActionBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  primaryActionText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  secondaryActionBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  secondaryActionText: {
    fontWeight: '700',
    fontSize: 14,
  },
  infoSection: {
    marginHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    gap: 4,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 4,
  },
  infoRow: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 2,
  },
  infoTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  infoSub: {
    fontSize: 12,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    gap: 12,
  },
  switchTextWrap: {
    flex: 1,
    gap: 2,
  },
});