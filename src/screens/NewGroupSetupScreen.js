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

const AVATAR_COLORS = ['#31B545', '#54A9EB', '#8E5BF5', '#E56B6F', '#F4A261'];

export default function NewGroupSetupScreen({ routeParams = {} }) {
  const appState = useApp();
  const {
    contacts = [],
    setChats,
    selectedGroupMemberIds,
    setSelectedGroupMemberIds,
    setActiveChatId,
    navigateTo,
    goBack,
    theme,
  } = appState;

  const colors = { ...FALLBACK_COLORS, ...(theme?.colors || {}) };
  const safeContacts = Array.isArray(contacts) ? contacts : [];

  const memberIds = useMemo(() => {
    if (
      typeof window !== 'undefined' &&
      Array.isArray(window.__tgSelectedMemberIds) &&
      window.__tgSelectedMemberIds.length > 0
    ) {
      return window.__tgSelectedMemberIds;
    }
    if (Array.isArray(routeParams?.memberIds) && routeParams.memberIds.length > 0) {
      return routeParams.memberIds;
    }
    if (Array.isArray(selectedGroupMemberIds) && selectedGroupMemberIds.length > 0) {
      return selectedGroupMemberIds;
    }
    if (Array.isArray(appState.selectedMembers) && appState.selectedMembers.length > 0) {
      return appState.selectedMembers;
    }
    return [];
  }, [
    routeParams?.memberIds,
    selectedGroupMemberIds,
    appState.selectedMembers,
  ]);

  const selectedMembers = useMemo(() => {
    return safeContacts.filter((c) => memberIds.includes(c.id));
  }, [safeContacts, memberIds]);

  const [groupName, setGroupName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedColor, setSelectedColor] = useState(AVATAR_COLORS[0]);
  const [errorMsg, setErrorMsg] = useState('');

  const finalTitle = groupName.trim();
  const initial = finalTitle ? finalTitle.charAt(0).toUpperCase() : 'G';

  function handleCreateGroup() {
    if (!finalTitle) {
      setErrorMsg('Please enter a group name first.');
      return;
    }

    const newGroupId = `g-${Date.now()}`;
    const totalMembers = memberIds.length + 1;
    const newGroup = {
      id: newGroupId,
      type: 'group',
      title: finalTitle,
      description:
        description.trim() ||
        'New group created in Telegram React Native prototype.',
      memberIds: ['me', ...memberIds],
      memberCount: totalMembers,
      adminId: 'me',
      avatarColor: selectedColor,
      lastMessage: `Group "${finalTitle}" created`,
      timestamp: 'Just now',
      unreadCount: 0,
      messages: [
        {
          id: `gm-${Date.now()}`,
          senderName: 'System',
          text: `Group "${finalTitle}" created with ${totalMembers} members.`,
          time: 'Just now',
          outgoing: false,
        },
      ],
    };

    if (typeof setChats === 'function') {
      setChats((prev) => [newGroup, ...(Array.isArray(prev) ? prev : [])]);
    }

    if (typeof setSelectedGroupMemberIds === 'function') {
      setSelectedGroupMemberIds([]);
    }
    if (typeof appState.setSelectedMembers === 'function') {
      appState.setSelectedMembers([]);
    }
    if (typeof window !== 'undefined') {
      window.__tgSelectedMemberIds = [];
    }

    if (typeof setActiveChatId === 'function') {
      setActiveChatId(newGroupId);
    }

    navigateTo('GroupChat', { chatId: newGroupId });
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

        <Text style={styles.headerTitle}>New Group Info</Text>

        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.createHeaderBtn}
          onPress={handleCreateGroup}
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
              <Text style={styles.photoHint}>📷</Text>
            </View>

            <View style={styles.inputsCol}>
              <TextInput
                value={groupName}
                onChangeText={(val) => {
                  setGroupName(val);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="Group name (required)"
                placeholderTextColor={colors.textSecondary}
                style={[
                  styles.nameInput,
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
                placeholder="Description (optional)"
                placeholderTextColor={colors.textSecondary}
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
            Group Avatar Color
          </Text>
          <View style={styles.colorsRow}>
            {AVATAR_COLORS.map((color) => {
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
            Selected Members ({selectedMembers.length})
          </Text>

          {selectedMembers.length > 0 ? (
            <View style={styles.chipsWrap}>
              {selectedMembers.map((m, index) => (
                <View
                  key={String(m.id || `sm-${index}`)}
                  style={[
                    styles.memberChip,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.memberChipText, { color: colors.textPrimary }]}>
                    {m.name}
                  </Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={[styles.emptyHint, { color: colors.textSecondary }]}>
              No extra contacts selected — you will be added as group admin.
            </Text>
          )}
        </View>

        <TouchableOpacity
          activeOpacity={0.85}
          style={[styles.createBtn, { backgroundColor: colors.primary }]}
          onPress={handleCreateGroup}
        >
          <Text style={styles.createBtnText}>✓ Create Group</Text>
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
  createHeaderBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  createHeaderText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  content: {
    padding: 12,
    paddingBottom: 28,
    gap: 12,
  },
  card: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarPreview: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '700',
  },
  photoHint: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    fontSize: 15,
  },
  inputsCol: {
    flex: 1,
    gap: 8,
  },
  nameInput: {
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
  },
  errorText: {
    color: '#DC2626',
    fontSize: 12,
    fontWeight: '600',
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
  },
  colorsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  colorDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
  },
  colorDotActive: {
    borderWidth: 3,
    borderColor: '#111827',
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  memberChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  memberChipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  emptyHint: {
    fontSize: 13,
  },
  createBtn: {
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
  },
  createBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});