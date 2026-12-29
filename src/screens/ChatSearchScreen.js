import React, { useMemo, useState } from 'react';
import {
  ScrollView,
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
};

function hasArabic(text = '') {
  return /[\u0600-\u06FF]/.test(String(text));
}

export default function ChatSearchScreen() {
  const { chats = [], navigateTo, goBack, theme } = useApp();
  const [query, setQuery] = useState('');

  const colors = { ...FALLBACK_COLORS, ...(theme?.colors || {}) };
  const bodySize = theme?.fontSize?.body ?? 15;
  const safeChats = Array.isArray(chats) ? chats : [];
  const trimmed = query.trim().toLowerCase();

  const { matchingChats, matchingMessages } = useMemo(() => {
    if (!trimmed) {
      return { matchingChats: [], matchingMessages: [] };
    }

    const foundChats = safeChats.filter((chat) => {
      const title = String(chat.title || '').toLowerCase();
      const lastMsg = String(chat.lastMessage || '').toLowerCase();
      return title.includes(trimmed) || lastMsg.includes(trimmed);
    });

    const foundMessages = [];
    safeChats.forEach((chat) => {
      const msgs = Array.isArray(chat.messages) ? chat.messages : [];
      msgs.forEach((msg, idx) => {
        const text = String(msg.text || '');
        const sender = String(msg.senderName || msg.sender || '');
        if (
          text.toLowerCase().includes(trimmed) ||
          sender.toLowerCase().includes(trimmed)
        ) {
          foundMessages.push({
            id: msg.id || `${chat.id}-msg-${idx}`,
            chat,
            text,
            senderName: sender || chat.title,
            time: msg.time || chat.time || chat.timestamp || '',
          });
        }
      });

      const posts = Array.isArray(chat.posts) ? chat.posts : [];
      posts.forEach((post, idx) => {
        const text = String(post.text || post.title || '');
        if (text.toLowerCase().includes(trimmed)) {
          foundMessages.push({
            id: post.id || `${chat.id}-post-${idx}`,
            chat,
            text,
            senderName: chat.title || 'Channel',
            time: post.time || chat.timestamp || '',
          });
        }
      });
    });

    return { matchingChats: foundChats, matchingMessages: foundMessages };
  }, [safeChats, trimmed]);

  function handleSelectChat(chat) {
    if (!chat) return;
    const params = { chatId: chat.id };
    if (chat.type === 'channel') {
      navigateTo('ChannelView', params);
    } else if (chat.type === 'group') {
      navigateTo('GroupChat', params);
    } else {
      navigateTo('ChatRoom', params);
    }
  }

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <View
        style={[
          styles.searchHeader,
          { backgroundColor: colors.primary },
        ]}
      >
        <TouchableOpacity onPress={goBack} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>

        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search chats and messages..."
          placeholderTextColor="rgba(255,255,255,0.75)"
          autoFocus
          style={[
            styles.input,
            {
              color: '#FFFFFF',
              fontSize: bodySize,
              textAlign: hasArabic(query) ? 'right' : 'left',
            },
          ]}
        />

        {query.length > 0 ? (
          <TouchableOpacity onPress={() => setQuery('')} style={styles.clearBtn}>
            <Text style={styles.clearText}>✕</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {!trimmed ? (
          <View style={styles.emptyState}>
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
              Search Telegram
            </Text>
            <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
              Type a chat name, group, channel, or message keyword to filter results.
            </Text>
          </View>
        ) : null}

        {trimmed && matchingChats.length === 0 && matchingMessages.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
              No results for "{query}"
            </Text>
            <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
              Try another keyword like Lamis, Iman, or AI.
            </Text>
          </View>
        ) : null}

        {matchingChats.length > 0 ? (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.primary }]}>
              Chats
            </Text>
            {matchingChats.map((chat) => {
              const lastMsg = chat.lastMessage || '';
              return (
                <TouchableOpacity
                  key={chat.id}
                  style={[
                    styles.row,
                    {
                      backgroundColor: colors.surfaceElevated,
                      borderBottomColor: colors.border,
                    },
                  ]}
                  onPress={() => handleSelectChat(chat)}
                >
                  <View
                    style={[
                      styles.avatar,
                      { backgroundColor: chat.avatarColor || '#31B545' },
                    ]}
                  >
                    <Text style={styles.avatarText}>
                      {chat.title ? chat.title.trim().charAt(0).toUpperCase() : '?'}
                    </Text>
                  </View>

                  <View style={styles.rowBody}>
                    <View style={styles.rowTop}>
                      <Text
                        numberOfLines={1}
                        style={[
                          styles.rowTitle,
                          { color: colors.textPrimary, fontSize: bodySize },
                        ]}
                      >
                        {chat.title}
                      </Text>
                      <Text style={[styles.timeText, { color: colors.textSecondary }]}>
                        {chat.time || chat.timestamp || ''}
                      </Text>
                    </View>
                    <Text
                      numberOfLines={1}
                      style={[
                        styles.rowSub,
                        {
                          color: colors.textSecondary,
                          textAlign: hasArabic(lastMsg) ? 'right' : 'left',
                        },
                      ]}
                    >
                      {lastMsg}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        ) : null}

        {matchingMessages.length > 0 ? (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.primary }]}>
              Messages
            </Text>
            {matchingMessages.map((item) => {
              const combinedText = `${item.senderName}: ${item.text}`;
              return (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.row,
                    {
                      backgroundColor: colors.surfaceElevated,
                      borderBottomColor: colors.border,
                    },
                  ]}
                  onPress={() => handleSelectChat(item.chat)}
                >
                  <View
                    style={[
                      styles.avatar,
                      { backgroundColor: item.chat.avatarColor || '#54A9EB' },
                    ]}
                  >
                    <Text style={styles.avatarText}>
                      {item.chat.title
                        ? item.chat.title.trim().charAt(0).toUpperCase()
                        : 'M'}
                    </Text>
                  </View>

                  <View style={styles.rowBody}>
                    <View style={styles.rowTop}>
                      <Text
                        numberOfLines={1}
                        style={[styles.rowTitle, { color: colors.textPrimary }]}
                      >
                        {item.chat.title}
                      </Text>
                      <Text style={[styles.timeText, { color: colors.textSecondary }]}>
                        {item.time}
                      </Text>
                    </View>
                    <Text
                      numberOfLines={2}
                      style={[
                        styles.rowSub,
                        {
                          color: colors.textSecondary,
                          textAlign: hasArabic(combinedText) ? 'right' : 'left',
                        },
                      ]}
                    >
                      {combinedText}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 10,
    gap: 8,
  },
  backBtn: {
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  backIcon: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
  },
  input: {
    flex: 1,
    paddingVertical: 6,
    paddingHorizontal: 6,
  },
  clearBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  clearText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  content: {
    paddingBottom: 24,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingTop: 64,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  emptySub: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  section: {
    marginTop: 12,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    paddingHorizontal: 16,
    paddingVertical: 6,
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
  rowBody: {
    flex: 1,
    gap: 3,
  },
  rowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  rowTitle: {
    fontWeight: '700',
    flex: 1,
  },
  timeText: {
    fontSize: 12,
  },
  rowSub: {
    fontSize: 13,
    lineHeight: 18,
  },
});