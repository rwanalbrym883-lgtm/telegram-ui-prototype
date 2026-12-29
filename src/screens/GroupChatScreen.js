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

export default function GroupChatScreen() {
  const {
    chats = [],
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

  const group = useMemo(() => {
    return (
      safeChats.find((c) => c.id === activeChatId && c.type === 'group') ||
      safeChats.find((c) => c.type === 'group') ||
      null
    );
  }, [safeChats, activeChatId]);

  const messages = useMemo(() => {
    if (!group) return [];
    if (Array.isArray(group.messages) && group.messages.length > 0) {
      return group.messages;
    }
    return [
      {
        id: 'gm-init-1',
        senderName: 'Dr. Course Instructor',
        text: group.lastMessage || 'Welcome to the course group!',
        time: group.timestamp || '09:15 AM',
        outgoing: false,
      },
    ];
  }, [group]);

  function handleOpenGroupInfo() {
    navigateTo('GroupInfo', {
      chatId: group?.id || activeChatId || 'g1',
    });
  }

  function handleSend() {
    const targetId = group?.id || activeChatId;
    const trimmed = draft.trim();
    if (!targetId || !trimmed) return;
    sendMessage(targetId, trimmed);
    setDraft('');
    requestAnimationFrame(() => {
      listRef.current?.scrollToEnd({ animated: true });
    });
  }

  function renderMessage({ item }) {
    const isOutgoing = Boolean(item.outgoing);
    const senderLabel = item.senderName || item.sender || 'Member';
    const senderInitial = senderLabel.trim().charAt(0).toUpperCase() || '?';
    const isArabic = hasArabic(item.text);

    return (
      <View
        style={[
          styles.msgRow,
          isOutgoing ? styles.outgoingRow : styles.incomingRow,
        ]}
      >
        {!isOutgoing ? (
          <View
            style={[
              styles.miniAvatar,
              { backgroundColor: item.senderColor || colors.primary },
            ]}
          >
            <Text style={styles.miniAvatarText}>{senderInitial}</Text>
          </View>
        ) : null}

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
          {!isOutgoing ? (
            <Text
              style={[
                styles.senderName,
                { color: item.senderColor || colors.primary },
              ]}
            >
              {senderLabel}
            </Text>
          ) : null}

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
                ✓
              </Text>
            ) : null}
          </View>
        </View>
      </View>
    );
  }

  const titleText = group?.title || 'Cross-Platform Mobile App Development';
  const avatarChar = titleText.trim().charAt(0).toUpperCase() || 'G';
  const memberCount = Array.isArray(group?.memberIds) ? group.memberIds.length : 18;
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
          activeOpacity={0.75}
          style={styles.headerInfo}
          onPress={handleOpenGroupInfo}
        >
          <View
            style={[
              styles.avatar,
              { backgroundColor: group?.avatarColor || '#0EA5E9' },
            ]}
          >
            <Text style={styles.avatarText}>{avatarChar}</Text>
          </View>

          <View style={styles.titleCol}>
            <Text numberOfLines={1} style={styles.title}>
              {titleText}
            </Text>
            <Text numberOfLines={1} style={styles.subtitle}>
              {memberCount} members • tap for info
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(item, index) => String(item.id || `gmsg-${index}`)}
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
            placeholder="Message group..."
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
  container: { flex: 1 },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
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
  headerInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 6,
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
  titleCol: { flex: 1 },
  title: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  subtitle: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 12,
  },
  messagesList: {
    paddingHorizontal: 12,
    paddingVertical: 14,
    gap: 8,
  },
  msgRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: 4,
  },
  outgoingRow: { justifyContent: 'flex-end' },
  incomingRow: { justifyContent: 'flex-start' },
  miniAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
  miniAvatarText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  bubble: {
    maxWidth: '76%',
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  senderName: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 2,
  },
  msgText: { lineHeight: 20 },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
    marginTop: 4,
  },
  timeText: { fontSize: 11 },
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