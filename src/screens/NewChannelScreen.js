import React, { useState } from 'react';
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

const CHANNEL_COLORS = ['#54A9EB', '#31B545', '#8E5BF5', '#E56B6F', '#F4A261'];

export default function NewChannelScreen() {
  const appState = useApp();
  const {
    setChats,
    setActiveChatId,
    navigateTo,
    goBack,
    theme,
  } = appState;

  const colors = { ...FALLBACK_COLORS, ...(theme?.colors || {}) };

  const [channelName, setChannelName] = useState('');
  const [description, setDescription] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [selectedColor, setSelectedColor] = useState(CHANNEL_COLORS[0]);
  const [errorMsg, setErrorMsg] = useState('');

  const cleanTitle = channelName.trim();
  const initial = cleanTitle ? cleanTitle.charAt(0).toUpperCase() : 'C';

  function handleCreateChannel() {
    if (!cleanTitle) {
      setErrorMsg('Please enter a channel name first.');
      return;
    }

    const newChannelId = `c-${Date.now()}`;
    const newChannel = {
      id: newChannelId,
      type: 'channel',
      title: cleanTitle,
      description:
        description.trim() || 'Official channel updates and announcements.',
      isPublic,
      subscribersCount: 1,
      avatarColor: selectedColor,
      lastMessage: `Channel "${cleanTitle}" created`,
      timestamp: 'Just now',
      unreadCount: 0,
      posts: [
        {
          id: `cp-${Date.now()}`,
          title: 'Welcome to the Channel',
          text: description.trim() || `Channel "${cleanTitle}" is now live.`,
          time: 'Just now',
          views: '1',
          author: cleanTitle,
        },
      ],
    };

    if (typeof setChats === 'function') {
      setChats((prev) => [newChannel, ...(Array.isArray(prev) ? prev : [])]);
    }

    if (typeof setActiveChatId === 'function') {
      setActiveChatId(newChannelId);
    }

    navigateTo('ChannelView', { chatId: newChannelId });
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

        <Text style={styles.headerTitle}>New Channel</Text>

        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.createHeaderBtn}
          onPress={handleCreateChannel}
        >
          <Text style={styles.createHeaderText}>Create</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surfaceElevated,
              borderColor: colors.border,
            },
          ]}
        >
          <View style={styles.topRow}>
            <View style={[styles.avatarPreview, { backgroundColor: selectedColor }]}>
              <Text style={styles.avatarText}>{initial}</Text>
            </View>

            <View style={styles.inputsCol}>
              <TextInput
                value={channelName}
                onChangeText={(val) => {
                  setChannelName(val);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="Channel name (required)"
                placeholderTextColor={colors.textSecondary}
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.surface,
                    color: colors.textPrimary,
                    borderColor: colors.border,
                  },
                ]}
              />

              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder="Description (you can add it later)"
                placeholderTextColor={colors.textSecondary}
                multiline
                style={[
                  styles.descInput,
                  {
                    backgroundColor: colors.surface,
                    color: colors.textPrimary,
                    borderColor: colors.border,
                  },
                ]}
              />
            </View>
          </View>

          {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

          <Text style={[styles.label, { color: colors.textSecondary }]}>
            Channel Color
          </Text>
          <View style={styles.colorsRow}>
            {CHANNEL_COLORS.map((color) => {
              const active = selectedColor === color;
              return (
                <TouchableOpacity
                  key={color}
                  style={[
                    styles.colorDot,
                    { backgroundColor: color },
                    active && styles.colorDotActive,
                  ]}
                  onPress={() => setSelectedColor(color)}
                />
              );
            })}
          </View>
        </View>

        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surfaceElevated,
              borderColor: colors.border,
            },
          ]}
        >
          <Text style={[styles.label, { color: colors.primary }]}>
            Channel Type
          </Text>

          <TouchableOpacity
            style={[
              styles.typeOption,
              {
                backgroundColor: isPublic ? colors.surface : 'transparent',
                borderColor: isPublic ? colors.primary : colors.border,
              },
            ]}
            onPress={() => setIsPublic(true)}
          >
            <Text style={[styles.typeTitle, { color: colors.textPrimary }]}>
              Public Channel
            </Text>
            <Text style={[styles.typeDesc, { color: colors.textSecondary }]}>
              Anyone can find the channel in search and join.
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.typeOption,
              {
                backgroundColor: !isPublic ? colors.surface : 'transparent',
                borderColor: !isPublic ? colors.primary : colors.border,
              },
            ]}
            onPress={() => setIsPublic(false)}
          >
            <Text style={[styles.typeTitle, { color: colors.textPrimary }]}>
              Private Channel
            </Text>
            <Text style={[styles.typeDesc, { color: colors.textSecondary }]}>
              Subscribers can only join via invite link.
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          activeOpacity={0.85}
          style={[styles.createBtn, { backgroundColor: colors.primary }]}
          onPress={handleCreateChannel}
        >
          <Text style={styles.createBtnText}>✓ Create Channel</Text>
        </TouchableOpacity>
      </ScrollView>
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
    paddingVertical: 12,
  },
  headerBtn: { paddingHorizontal: 8, paddingVertical: 4 },
  headerAction: { color: '#FFFFFF', fontSize: 20, fontWeight: '700' },
  headerTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
  createHeaderBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  createHeaderText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  content: { padding: 12, paddingBottom: 28, gap: 12 },
  card: { borderRadius: 12, borderWidth: 1, padding: 14, gap: 10 },
  topRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  avatarPreview: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  avatarText: { color: '#FFFFFF', fontSize: 26, fontWeight: '700' },
  inputsCol: { flex: 1, gap: 8 },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
  },
  descInput: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    minHeight: 64,
  },
  errorText: { color: '#DC2626', fontSize: 12, fontWeight: '600' },
  label: { fontSize: 13, fontWeight: '700' },
  colorsRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  colorDot: { width: 30, height: 30, borderRadius: 15 },
  colorDotActive: { borderWidth: 3, borderColor: '#111827' },
  typeOption: { borderWidth: 1, borderRadius: 10, padding: 12, gap: 3 },
  typeTitle: { fontSize: 14, fontWeight: '700' },
  typeDesc: { fontSize: 12 },
  createBtn: { paddingVertical: 13, borderRadius: 12, alignItems: 'center' },
  createBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
});