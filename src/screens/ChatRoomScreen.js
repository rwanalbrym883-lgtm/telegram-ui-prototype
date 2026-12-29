import React, { useMemo, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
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
  incomingBubble: '#F1F5F9',
  outgoingBubble: '#DCF2FF',
};

function hasArabic(text = '') {
  return /[\u0600-\u06FF]/.test(String(text));
}

export default function ChatRoomScreen() {
  const {
    chats = [],
    contacts = [],
    activeChatId,
    sendMessage,
    navigateTo,
    goBack,
    theme,
  } = useApp();

  const [draft, setDraft] = useState('');
  const listRef = useRef(null);

  const colors = { ...FALLBACK_COLORS, ...(theme?.colors || {}) };
  const bodySize = theme?.fontSize?.body ?? 15;

  const safeChats = Array.isArray(chats) ? chats : [];
  const safeContacts = Array.isArray(contacts) ? contacts : [];

  const chat = useMemo(() => {
    return (
      safeChats.find((c) => c.id === activeChatId) ||
      safeChats.find((c) => c.type === 'private') ||
      safeChats[0] ||
      null
    );
  }, [safeChats, activeChatId]);

  const linkedContact = useMemo(() => {
    if (!chat) return null;
    return (
      safeContacts.find(
        (c) =>
          c.id === chat.peerId ||
          c.id === chat.contactId ||
          (c.name || '').toLowerCase() === (chat.title || '').toLowerCase()
      ) || null
    );
  }, [safeContacts, chat]);

  const messages = useMemo(() => {
    if (!chat) return [];
    if (Array.isArray(chat.messages) && chat.messages.length > 0) {
      return chat.messages;
    }
    return [
      {
        id: 'init-msg-1',
        senderName: chat.title || 'Contact',
        text: chat.lastMessage || 'Hey there!',
        time: chat.timestamp || '10:30 AM',
        outgoing: false,
        read: true,
      },
    ];
  }, [chat]);

  function handleOpenProfile() {
    if (!chat) return;
    navigateTo('ContactProfile', {
      chatId: chat.id,
      contactId: linkedContact?.id || chat.peerId || chat.contactId,
    });
  }

  function handleSend() {
    const trimmed = draft.trim();
    if (!chat || !trimmed) return;
    sendMessage(chat.id, trimmed);
    setDraft('');
    requestAnimationFrame(() => {
      listRef.current?.scrollToEnd({ animated: true });
    });
  }

  function renderMessage({ item }) {
    const isOutgoing = Boolean(item.outgoing);
    const isArabic = hasArabic(item.text);

    return (
      <View
        style={[
          styles.msgRow,
          isOutgoing ? styles.outgoingRow : styles.incomingRow,
        ]}
      >
        <View
          style={[
            styles.bubble,
            {
              backgroundColor: isOutgoing
                ? colors.outgoingBubble
                : colors.incomingBubble,
              borderColor: colors.border,
            },
          ]}
        >
          <Text
            style={[
              styles.msgText,
              {
                color: colors.textPrimary,
                fontSize: bodySize,
                textAlign: isArabic ? 'right' : 'left',
              },
            ]}
          >
            {item.text}
          </Text>

          <View style={styles.metaRow}>
            <Text style={[styles.timeText, { color: colors.textSecondary }]}>
              {item.time || 'Just now'}
            </Text>
            {isOutgoing ? (
              <Text style={[styles.readMark, { color: colors.primary }]}>
                {item.read ? '✓✓' : '✓'}
              </Text>
            ) : null}
          </View>
        </View>
      </View>
    );
  }

  const titleText = chat?.title || 'Private Chat';
  const avatarChar = titleText.trim().charAt(0).toUpperCase() || '?';
  const canSend = Boolean(draft.trim());

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <TouchableOpacity onPress={goBack} style={styles.headerBtn}>
          <Text style={styles.headerAction}>←</Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.headerInfo}
          onPress={handleOpenProfile}
        >
          <View
            style={[
              styles.avatar,
              { backgroundColor: chat?.avatarColor || '#31B545' },
            ]}
          >
            <Text style={styles.avatarText}>{avatarChar}</Text>
          </View>

          <View style={styles.titleCol}>
            <Text numberOfLines={1} style={styles.title}>
              {titleText}
            </Text>
            <Text numberOfLines={1} style={styles.subtitle}>
              {linkedContact?.status || 'tap for contact info'}
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity onPress={handleOpenProfile} style={styles.headerBtn}>
          <Text style={styles.infoBadge}>ⓘ</Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(item, index) => String(item.id || `msg-${index}`)}
          renderItem={renderMessage}
          contentContainerStyle={styles.messagesList}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
        />

        <View
          style={[
            styles.inputBar,
            {
              backgroundColor: colors.surfaceElevated,
              borderTopColor: colors.border,
            },
          ]}
        >
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Write a message..."
            placeholderTextColor={colors.textSecondary}
            multiline
            style={[
              styles.input,
              {
                backgroundColor: colors.surface,
                color: colors.textPrimary,
                fontSize: bodySize,
                textAlign: hasArabic(draft) ? 'right' : 'left',
              },
            ]}
          />

          <TouchableOpacity
            activeOpacity={0.8}
            disabled={!canSend}
            style={[
              styles.sendBtn,
              {
                backgroundColor: canSend ? colors.primary : colors.border,
              },
            ]}
            onPress={handleSend}
          >
            <Text style={styles.sendIcon}>➤</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingVertical: 10,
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
  infoBadge: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  headerInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 6,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  avatarText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 16,
  },
  titleCol: {
    flex: 1,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  subtitle: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 12,
  },
  messagesList: {
    paddingHorizontal: 12,
    paddingVertical: 14,
    gap: 8,
  },
  msgRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  outgoingRow: {
    justifyContent: 'flex-end',
  },
  incomingRow: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '78%',
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  msgText: {
    lineHeight: 20,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
    marginTop: 4,
  },
  timeText: {
    fontSize: 11,
  },
  readMark: {
    fontSize: 11,
    fontWeight: '700',
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderTopWidth: 1,
    gap: 8,
  },
  input: {
    flex: 1,
    maxHeight: 110,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendIcon: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});