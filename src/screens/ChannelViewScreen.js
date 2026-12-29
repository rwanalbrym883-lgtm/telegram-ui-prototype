import React, { useMemo, useRef, useState } from 'react';
import {
  FlatList,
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

const DEFAULT_CHANNEL_POSTS = [
  {
    id: 'cp-1',
    type: 'text',
    title: 'AI & Prompting Lab',
    text: 'كيف تكتب برومبت واضح يقلل الأخطاء ويوفر وقتك؟ حدّد الدور، السياق، القيود، وشكل المخرجات المطلوب قبل إرسال السؤال.',
    time: 'Sunday',
    views: '980',
    reactions: { '👍': 84, '💡': 31 },
  },
  {
    id: 'cp-2',
    type: 'image',
    text: 'نصيحة عملية: عند تصحيح الأخطاء، أرفق لقطة الـ error stack الفعلية مع اسم الملف ورقم السطر بدل وصف المشكلة بشكل عام.',
    imageLabel: 'Prompt Debugging Checklist',
    time: 'Saturday',
    views: '1.1K',
    reactions: { '🔥': 62, '❤️': 28 },
  },
];

function hasArabic(text = '') {
  return /[\u0600-\u06FF]/.test(String(text));
}

export default function ChannelViewScreen({ routeParams = {} }) {
  const appState = useApp();
  const {
    chats = [],
    setChats,
    activeChatId,
    navigateTo,
    goBack,
    theme,
  } = appState;

  const [postDraft, setPostDraft] = useState('');
  const [userReactions, setUserReactions] = useState({});
  const listRef = useRef(null);

  const colors = { ...FALLBACK_COLORS, ...(theme?.colors || {}) };
  const bodySize = theme?.fontSize?.body ?? 15;
  const safeChats = Array.isArray(chats) ? chats : [];

  const channel = useMemo(() => {
    const targetId = routeParams?.chatId || activeChatId;
    return (
      safeChats.find((c) => c.id === targetId && c.type === 'channel') ||
      safeChats.find((c) => c.type === 'channel') || {
        id: 'ch1',
        type: 'channel',
        title: 'AI & Prompting Lab',
        subscribers: 1280,
        description: 'Practical guides on working with AI tools, prompting, and debugging.',
        avatarColor: '#8E5BF5',
        posts: DEFAULT_CHANNEL_POSTS,
      }
    );
  }, [safeChats, routeParams, activeChatId]);

  const posts = useMemo(() => {
    if (Array.isArray(channel.posts) && channel.posts.length > 0) {
      return channel.posts;
    }
    if (Array.isArray(channel.messages) && channel.messages.length > 0) {
      return channel.messages.map((m, idx) => ({
        id: m.id || `cm-${idx}`,
        type: m.type || 'text',
        title: m.title || '',
        text: m.text || '',
        time: m.time || 'Today',
        views: m.views || '640',
        reactions: m.reactions || { '👍': 12 },
      }));
    }
    return DEFAULT_CHANNEL_POSTS;
  }, [channel]);

  function toggleReaction(postId, emoji) {
    const key = `${postId}__${emoji}`;
    setUserReactions((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  }

  function handlePublishPost() {
    const clean = postDraft.trim();
    if (!clean) return;

    const newPost = {
      id: `cp-${Date.now()}`,
      type: 'text',
      title: '',
      text: clean,
      time: 'Just now',
      views: '1',
      reactions: { '👍': 1 },
    };

    if (typeof setChats === 'function') {
      setChats((prev) =>
        (Array.isArray(prev) ? prev : []).map((c) => {
          if (c.id !== channel.id) return c;
          const existingPosts =
            Array.isArray(c.posts) && c.posts.length > 0
              ? c.posts
              : DEFAULT_CHANNEL_POSTS;
          return {
            ...c,
            posts: [...existingPosts, newPost],
            lastMessage: clean,
            timestamp: 'Just now',
          };
        })
      );
    }

    setPostDraft('');
    requestAnimationFrame(() => {
      listRef.current?.scrollToEnd({ animated: true });
    });
  }

  function renderPost({ item }) {
    const isArabic = hasArabic(item.text);
    const baseReactions =
      item.reactions && typeof item.reactions === 'object'
        ? item.reactions
        : { '👍': 0 };
    const reactionEntries = Object.entries(baseReactions);

    return (
      <View
        style={[
          styles.postCard,
          {
            backgroundColor: colors.surfaceElevated,
            borderColor: colors.border,
          },
        ]}
      >
        {item.title ? (
          <Text style={[styles.postTitle, { color: colors.primary }]}>
            {item.title}
          </Text>
        ) : null}

        {item.type === 'image' && item.imageLabel ? (
          <View style={[styles.previewBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.previewText, { color: colors.textSecondary }]}>
              🖼 {item.imageLabel}
            </Text>
          </View>
        ) : null}

        <Text
          style={[
            styles.postBody,
            {
              color: colors.textPrimary,
              fontSize: bodySize,
              textAlign: isArabic ? 'right' : 'left',
            },
          ]}
        >
          {item.text}
        </Text>

        <View style={[styles.postFooter, { borderTopColor: colors.border }]}>
          <View style={styles.reactionsRow}>
            {reactionEntries.map(([emoji, count]) => {
              const active = Boolean(userReactions[`${item.id}__${emoji}`]);
              const displayCount = (Number(count) || 0) + (active ? 1 : 0);

              return (
                <TouchableOpacity
                  key={emoji}
                  style={[
                    styles.reactionChip,
                    {
                      backgroundColor: active ? `${colors.primary}18` : colors.surface,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                  onPress={() => toggleReaction(item.id, emoji)}
                >
                  <Text
                    style={[
                      styles.reactionText,
                      { color: active ? colors.primary : colors.textPrimary },
                    ]}
                  >
                    {emoji} {displayCount}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.metaGroup}>
            <Text style={[styles.metaText, { color: colors.textSecondary }]}>
              👁 {item.views || '520'}
            </Text>
            <Text style={[styles.metaText, { color: colors.textSecondary }]}>
              {item.time || 'Today'}
            </Text>
          </View>
        </View>
      </View>
    );
  }

  const channelTitle = channel.title || 'AI & Prompting Lab';
  const avatarChar = channelTitle.trim().charAt(0).toUpperCase() || 'C';
  const subscribers = channel.subscribers ?? channel.subscribersCount ?? 1280;
  const canPost = Boolean(postDraft.trim());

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
          onPress={() =>
            navigateTo('ChannelInfo', {
              chatId: channel.id,
            })
          }
        >
          <View
            style={[
              styles.avatar,
              { backgroundColor: channel.avatarColor || '#8E5BF5' },
            ]}
          >
            <Text style={styles.avatarText}>{avatarChar}</Text>
          </View>

          <View style={styles.titleCol}>
            <Text numberOfLines={1} style={styles.title}>
              {channelTitle}
            </Text>
            <Text numberOfLines={1} style={styles.subtitle}>
              {subscribers} subscribers • channel feed
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => navigateTo('ChatSearch', { chatId: channel.id })}
          style={styles.headerBtn}
        >
          <Text style={styles.searchIcon}>🔍</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        ref={listRef}
        data={posts}
        keyExtractor={(item, index) => String(item.id || `cpost-${index}`)}
        renderItem={renderPost}
        contentContainerStyle={styles.feedList}
      />

      <View
        style={[
          styles.composerBar,
          {
            backgroundColor: colors.surfaceElevated,
            borderTopColor: colors.border,
          },
        ]}
      >
        <TextInput
          value={postDraft}
          onChangeText={setPostDraft}
          placeholder="Post an update to channel..."
          placeholderTextColor={colors.textSecondary}
          multiline
          style={[
            styles.input,
            {
              backgroundColor: colors.surface,
              color: colors.textPrimary,
              fontSize: bodySize,
              textAlign: hasArabic(postDraft) ? 'right' : 'left',
            },
          ]}
        />

        <TouchableOpacity
          activeOpacity={0.85}
          disabled={!canPost}
          style={[
            styles.publishBtn,
            {
              backgroundColor: canPost ? colors.primary : colors.border,
            },
          ]}
          onPress={handlePublishPost}
        >
          <Text style={styles.publishText}>Post</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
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
  searchIcon: {
    fontSize: 16,
    color: '#FFFFFF',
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
  feedList: {
    padding: 12,
    paddingBottom: 24,
    gap: 12,
  },
  postCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 8,
  },
  postTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  previewBox: {
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 18,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewText: {
    fontSize: 13,
    fontWeight: '600',
  },
  postBody: {
    lineHeight: 22,
  },
  postFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
    paddingTop: 8,
    marginTop: 4,
    borderTopWidth: 1,
  },
  reactionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  reactionChip: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  reactionText: {
    fontSize: 12,
    fontWeight: '700',
  },
  metaGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  metaText: {
    fontSize: 11,
  },
  composerBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderTopWidth: 1,
    gap: 8,
  },
  input: {
    flex: 1,
    maxHeight: 100,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  publishBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  publishText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
});