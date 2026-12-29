import React, { useMemo } from 'react';
import {
  ScrollView,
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

export default function GroupInfoScreen() {
  const {
    chats = [],
    contacts = [],
    userProfile,
    activeChatId,
    navigateTo,
    goBack,
    theme,
  } = useApp();

  const colors = { ...FALLBACK_COLORS, ...(theme?.colors || {}) };
  const titleSize = theme?.fontSize?.title ?? 22;
  const bodySize = theme?.fontSize?.body ?? 15;

  const safeChats = Array.isArray(chats) ? chats : [];
  const safeContacts = Array.isArray(contacts) ? contacts : [];

  const group = useMemo(() => {
    return (
      safeChats.find((c) => c.id === activeChatId && c.type === 'group') ||
      safeChats.find((c) => c.type === 'group') || {
        id: 'g1',
        type: 'group',
        title: 'Cross-Platform Mobile App Development',
        description:
          'Course group for final project specifications, UI review, and submission updates.',
        memberIds: ['me', 'u1', 'u2', 'u3'],
        adminId: 'u4',
        avatarColor: '#0EA5E9',
      }
    );
  }, [safeChats, activeChatId]);

  const membersList = useMemo(() => {
    const ids = Array.isArray(group.memberIds) ? group.memberIds : [];
    const list = [];

    if (ids.includes('me') || ids.length === 0) {
      list.push({
        id: 'me',
        name: `${userProfile?.name || 'Rawan Albreem'} (You)`,
        status: 'online',
        avatarColor: colors.primary,
        isAdmin: group.adminId === 'me',
      });
    }

    safeContacts.forEach((c) => {
      if (ids.length === 0 || ids.includes(c.id)) {
        list.push({
          id: c.id,
          name: c.name,
          status: c.status || 'last seen recently',
          avatarColor: c.avatarColor || '#0EA5E9',
          isAdmin:
            group.adminId === c.id ||
            (!group.adminId && list.length === 1 && /instructor|dr\./i.test(c.name || '')),
        });
      }
    });

    if (list.length === 1) {
      list.push({
        id: 'admin-default',
        name: 'Dr. Course Instructor',
        status: 'last seen 14m ago',
        avatarColor: '#0EA5E9',
        isAdmin: true,
      });
    }

    return list;
  }, [group, safeContacts, userProfile, colors.primary]);

  const totalMembersCount =
    typeof group.memberCount === 'number'
      ? group.memberCount
      : Math.max(membersList.length, 4);

  const initial = group.title ? group.title.trim().charAt(0).toUpperCase() : 'G';

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <TouchableOpacity onPress={goBack} style={styles.headerBtn}>
          <Text style={styles.headerAction}>←</Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Group Info</Text>

        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View
          style={[
            styles.topCard,
            {
              backgroundColor: colors.surfaceElevated,
              borderBottomColor: colors.border,
            },
          ]}
        >
          <View
            style={[
              styles.avatarLarge,
              { backgroundColor: group.avatarColor || '#0EA5E9' },
            ]}
          >
            <Text style={styles.avatarLargeText}>{initial}</Text>
          </View>

          <Text
            style={[
              styles.groupName,
              { color: colors.textPrimary, fontSize: titleSize },
            ]}
          >
            {group.title}
          </Text>

          <Text style={[styles.memberCountText, { color: colors.textSecondary }]}>
            {totalMembersCount} members
          </Text>

          <TouchableOpacity
            style={[styles.mediaBtn, { backgroundColor: colors.primary }]}
            onPress={() =>
              navigateTo('SharedMedia', {
                chatId: group.id,
                mediaTab: 'photos',
              })
            }
          >
            <Text style={styles.mediaBtnText}>🖼️ Shared Media</Text>
          </TouchableOpacity>
        </View>

        <View
          style={[
            styles.sectionCard,
            {
              backgroundColor: colors.surfaceElevated,
              borderColor: colors.border,
            },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.primary }]}>
            Description
          </Text>
          <Text
            style={[
              styles.descText,
              { color: colors.textPrimary, fontSize: bodySize },
            ]}
          >
            {group.description ||
              'Study group for building and testing Telegram UI screens.'}
          </Text>
        </View>

        <View
          style={[
            styles.sectionCard,
            {
              backgroundColor: colors.surfaceElevated,
              borderColor: colors.border,
            },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.primary }]}>
            Members ({membersList.length})
          </Text>

          {membersList.map((member, index) => (
            <View
              key={String(member.id || `m-${index}`)}
              style={[
                styles.memberRow,
                index < membersList.length - 1 && {
                  borderBottomWidth: 1,
                  borderBottomColor: colors.border,
                },
              ]}
            >
              <View
                style={[
                  styles.memberAvatar,
                  { backgroundColor: member.avatarColor || colors.primary },
                ]}
              >
                <Text style={styles.memberAvatarText}>
                  {member.name ? member.name.trim().charAt(0).toUpperCase() : 'M'}
                </Text>
              </View>

              <View style={styles.memberInfo}>
                <View style={styles.memberNameLine}>
                  <Text
                    numberOfLines={1}
                    style={[styles.memberName, { color: colors.textPrimary }]}
                  >
                    {member.name}
                  </Text>
                  {member.isAdmin ? (
                    <View
                      style={[
                        styles.adminBadge,
                        { backgroundColor: colors.surface },
                      ]}
                    >
                      <Text style={[styles.adminText, { color: colors.primary }]}>
                        Admin
                      </Text>
                    </View>
                  ) : null}
                </View>
                <Text style={[styles.memberStatus, { color: colors.textSecondary }]}>
                  {member.status}
                </Text>
              </View>
            </View>
          ))}
        </View>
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
  headerSpacer: {
    width: 34,
  },
  content: {
    paddingBottom: 28,
    gap: 12,
  },
  topCard: {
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
  groupName: {
    fontWeight: '700',
    textAlign: 'center',
  },
  memberCountText: {
    fontSize: 14,
  },
  mediaBtn: {
    marginTop: 12,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  mediaBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  sectionCard: {
    marginHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  descText: {
    lineHeight: 20,
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
    gap: 12,
  },
  memberAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  memberAvatarText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
  memberInfo: {
    flex: 1,
    gap: 2,
  },
  memberNameLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  memberName: {
    fontSize: 15,
    fontWeight: '600',
    flex: 1,
  },
  adminBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  adminText: {
    fontSize: 11,
    fontWeight: '700',
  },
  memberStatus: {
    fontSize: 12,
  },
});