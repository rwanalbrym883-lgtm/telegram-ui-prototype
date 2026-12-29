import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Image,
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
  primary: '#24A1DE',
  textPrimary: '#111827',
  textSecondary: '#6B7280',
  border: '#E5E7EB',
  badgeBg: '#24A1DE',
};

function hasArabic(text = '') {
  return /[\u0600-\u06FF]/.test(String(text));
}

export default function ChatListScreen() {
  const { chats = [], navigateTo, theme } = useApp();
  const [searchText, setSearchText] = useState('');

  const colors = { ...FALLBACK_COLORS, ...(theme?.colors || {}) };
  const fontSize = theme?.fontSize || { subtitle: 16, body: 14 };

  const safeChats = Array.isArray(chats) ? chats : [];

  const filteredChats = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return safeChats;
    return safeChats.filter(
      (item) =>
        String(item.title || '').toLowerCase().includes(q) ||
        String(item.lastMessage || '').toLowerCase().includes(q)
    );
  }, [safeChats, searchText]);

  function openChatItem(item) {
    if (item.type === 'group') {
      navigateTo('GroupChat', { chatId: item.id });
    } else if (item.type === 'channel') {
      navigateTo('ChannelView', { chatId: item.id });
    } else {
      navigateTo('ChatRoom', { chatId: item.id });
    }
  }

  function renderAvatar(item) {
    const initial = item.title ? item.title.trim().charAt(0).toUpperCase() : '?';
    const typeBadge =
      item.type === 'group' ? '👥' : item.type === 'channel' ? '📢' : null;

    return (
      <View style={styles.avatarWrap}>
        {item.avatarUri ? (
          <Image source={{ uri: item.avatarUri }} style={styles.avatarImage} />
        ) : (
          <View
            style={[
              styles.avatar,
              { backgroundColor: item.avatarColor || colors.primary },
            ]}
          >
            <Text style={styles.avatarText}>{initial}</Text>
          </View>
        )}

        {typeBadge ? (
          <View style={[styles.typePill, { backgroundColor: colors.background }]}>
            <Text style={styles.typePillText}>{typeBadge}</Text>
          </View>
        ) : null}
      </View>
    );
  }

  function renderChatRow({ item }) {
    const msgIsArabic = hasArabic(item.lastMessage);

    return (
      <TouchableOpacity
        activeOpacity={0.75}
        style={[
          styles.chatRow,
          {
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
          },
        ]}
        onPress={() => openChatItem(item)}
      >
        {renderAvatar(item)}

        <View style={styles.chatInfo}>
          <View style={styles.topLine}>
            <View style={styles.titleRow}>
              <Text
                numberOfLines={1}
                style={[
                  styles.chatTitle,
                  { color: colors.textPrimary, fontSize: fontSize.subtitle },
                ]}
              >
                {item.title}
              </Text>
              {item.pinned ? (
                <Text style={[styles.pinIcon, { color: colors.textSecondary }]}>📌</Text>
              ) : null}
            </View>

            <Text style={[styles.timeText, { color: colors.textSecondary }]}>
              {item.timestamp}
            </Text>
          </View>

          <View style={styles.bottomLine}>
            <Text
              numberOfLines={1}
              style={[
                styles.lastMsg,
                {
                  color: colors.textSecondary,
                  fontSize: fontSize.body,
                  textAlign: msgIsArabic ? 'right' : 'left',
                },
              ]}
            >
              {item.lastMessage}
            </Text>

            {item.unreadCount > 0 ? (
              <View style={[styles.badge, { backgroundColor: colors.badgeBg }]}>
                <Text style={styles.badgeText}>{item.unreadCount}</Text>
              </View>
            ) : null}
          </View>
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
        <TouchableOpacity onPress={() => navigateTo('Settings')} style={styles.menuBtn}>
          <Text style={styles.menuIcon}>☰</Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Telegram</Text>

        <View style={styles.headerActions}>
          <TouchableOpacity onPress={() => navigateTo('ChatSearch')} style={styles.menuBtn}>
            <Text style={styles.menuIcon}>🔍</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigateTo('NewMessage')} style={styles.menuBtn}>
            <Text style={styles.menuIcon}>✎</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={[styles.searchBoxWrap, { backgroundColor: colors.surface }]}>
        <TextInput
          value={searchText}
          onChangeText={setSearchText}
          placeholder="Search chats..."
          placeholderTextColor={colors.textSecondary}
          style={[
            styles.searchInput,
            {
              backgroundColor: colors.background,
              color: colors.textPrimary,
              borderColor: colors.border,
            },
          ]}
        />
      </View>

      <FlatList
        data={filteredChats}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderChatRow}
        contentContainerStyle={styles.listContent}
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
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  menuBtn: {
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  menuIcon: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '700',
  },
  searchBoxWrap: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchInput: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
  },
  listContent: {
    paddingBottom: 24,
  },
  chatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  avatarWrap: {
    position: 'relative',
    marginRight: 12,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    width: 52,
    height: 52,
    borderRadius: 26,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: '700',
  },
  typePill: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  typePillText: {
    fontSize: 10,
  },
  chatInfo: {
    flex: 1,
  },
  topLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
    gap: 6,
  },
  chatTitle: {
    fontWeight: '600',
    flexShrink: 1,
  },
  pinIcon: {
    fontSize: 12,
  },
  timeText: {
    fontSize: 12,
  },
  bottomLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  lastMsg: {
    flex: 1,
    lineHeight: 20,
  },
  badge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
});