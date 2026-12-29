import React, { useMemo } from 'react';
import {
  FlatList,
  StyleSheet,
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

export default function NewMessageScreen() {
  const {
    contacts = [],
    chats = [],
    setChats,
    navigateTo,
    goBack,
    theme,
  } = useApp();

  const colors = { ...FALLBACK_COLORS, ...(theme?.colors || {}) };
  const bodySize = theme?.fontSize?.body ?? 15;

  const safeContacts = Array.isArray(contacts) ? contacts : [];
  const safeChats = Array.isArray(chats) ? chats : [];

  const sortedContacts = useMemo(() => {
    const list = [...safeContacts];
    return list.sort((a, b) =>
      String(a.name || '').localeCompare(String(b.name || ''), undefined, {
        sensitivity: 'base',
      })
    );
  }, [safeContacts]);

  function handleOpenContactChat(contact) {
    if (!contact) return;

    const existingChat = safeChats.find(
      (c) =>
        c.type === 'private' &&
        (c.peerId === contact.id ||
          c.contactId === contact.id ||
          String(c.title || '').toLowerCase() ===
            String(contact.name || '').toLowerCase())
    );

    if (existingChat) {
      navigateTo('ChatRoom', { chatId: existingChat.id, contactId: contact.id });
      return;
    }

    const newChatId = `c-${contact.id || Date.now()}`;
    const newPrivateChat = {
      id: newChatId,
      type: 'private',
      peerId: contact.id,
      contactId: contact.id,
      title: contact.name,
      avatarColor: contact.avatarColor || colors.primary,
      lastMessage: contact.status || 'Start a conversation',
      timestamp: 'Now',
      unreadCount: 0,
      pinned: false,
      muted: false,
      messages: [
        {
          id: `m-${Date.now()}`,
          senderId: contact.id,
          senderName: contact.name,
          text: contact.status || `Hi, I'm ${contact.name}.`,
          time: 'Now',
          outgoing: false,
          read: true,
        },
      ],
    };

    if (typeof setChats === 'function') {
      setChats((prev) => [newPrivateChat, ...(Array.isArray(prev) ? prev : [])]);
    }
    navigateTo('ChatRoom', { chatId: newChatId, contactId: contact.id });
  }

  function renderHeaderActions() {
    return (
      <View style={styles.actionsBlock}>
        <TouchableOpacity
          style={[
            styles.actionRow,
            {
              backgroundColor: colors.surfaceElevated,
              borderBottomColor: colors.border,
            },
          ]}
          onPress={() => navigateTo('NewGroupMembers')}
        >
          <View style={[styles.actionIconBox, { backgroundColor: colors.primary }]}>
            <Text style={styles.actionIconText}>👥</Text>
          </View>
          <Text
            style={[
              styles.actionLabel,
              { color: colors.textPrimary, fontSize: bodySize },
            ]}
          >
            New Group
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.actionRow,
            {
              backgroundColor: colors.surfaceElevated,
              borderBottomColor: colors.border,
            },
          ]}
          onPress={() => navigateTo('NewChannel')}
        >
          <View style={[styles.actionIconBox, { backgroundColor: '#0EA5E9' }]}>
            <Text style={styles.actionIconText}>📢</Text>
          </View>
          <Text
            style={[
              styles.actionLabel,
              { color: colors.textPrimary, fontSize: bodySize },
            ]}
          >
            New Channel
          </Text>
        </TouchableOpacity>

        <View
          style={[
            styles.sectionHeader,
            {
              backgroundColor: colors.surface,
              borderBottomColor: colors.border,
            },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            Contacts
          </Text>
        </View>
      </View>
    );
  }

  function renderContact({ item }) {
    return (
      <TouchableOpacity
        style={[
          styles.row,
          {
            backgroundColor: colors.surfaceElevated,
            borderBottomColor: colors.border,
          },
        ]}
        onPress={() => handleOpenContactChat(item)}
      >
        <View
          style={[
            styles.avatar,
            { backgroundColor: item.avatarColor || colors.primary },
          ]}
        >
          <Text style={styles.avatarText}>
            {item.name ? item.name.trim().charAt(0).toUpperCase() : '?'}
          </Text>
        </View>

        <View style={styles.info}>
          <Text
            numberOfLines={1}
            style={[
              styles.name,
              { color: colors.textPrimary, fontSize: bodySize },
            ]}
          >
            {item.name}
          </Text>
          <Text
            numberOfLines={1}
            style={[styles.status, { color: colors.textSecondary }]}
          >
            {item.status || item.phone || 'last seen recently'}
          </Text>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <TouchableOpacity onPress={goBack} style={styles.headerBtn}>
          <Text style={styles.headerAction}>←</Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>New Message</Text>

        <View style={styles.headerSpacer} />
      </View>

      <FlatList
        data={sortedContacts}
        keyExtractor={(item, index) => String(item.id || `nm-contact-${index}`)}
        ListHeaderComponent={renderHeaderActions}
        renderItem={renderContact}
        contentContainerStyle={styles.list}
      />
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
  list: {
    paddingBottom: 24,
  },
  actionsBlock: {
    marginBottom: 4,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    gap: 14,
  },
  actionIconBox: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionIconText: {
    fontSize: 17,
  },
  actionLabel: {
    fontWeight: '600',
  },
  sectionHeader: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderBottomWidth: 1,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderBottomWidth: 1,
    gap: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  info: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontWeight: '700',
  },
  status: {
    fontSize: 13,
  },
});