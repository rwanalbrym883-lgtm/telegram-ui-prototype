import React, { useMemo, useState } from 'react';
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

function writeSharedSelection(ids) {
  const safeIds = Array.isArray(ids) ? [...ids] : [];
  if (typeof window !== 'undefined') {
    window.__tgSelectedMemberIds = safeIds;
  }
  return safeIds;
}

export default function NewGroupMembersScreen({ routeParams = {} }) {
  const appState = useApp();
  const {
    contacts = [],
    selectedGroupMemberIds,
    setSelectedGroupMemberIds,
    navigateTo,
    goBack,
    theme,
  } = appState;

  const colors = { ...FALLBACK_COLORS, ...(theme?.colors || {}) };
  const safeContacts = Array.isArray(contacts) ? contacts : [];

  const initialSelected = useMemo(() => {
    if (Array.isArray(routeParams?.memberIds) && routeParams.memberIds.length > 0) {
      return [...routeParams.memberIds];
    }
    if (Array.isArray(selectedGroupMemberIds) && selectedGroupMemberIds.length > 0) {
      return [...selectedGroupMemberIds];
    }
    if (Array.isArray(appState.selectedMembers) && appState.selectedMembers.length > 0) {
      return [...appState.selectedMembers];
    }
    if (
      typeof window !== 'undefined' &&
      Array.isArray(window.__tgSelectedMemberIds)
    ) {
      return [...window.__tgSelectedMemberIds];
    }
    return [];
  }, [
    routeParams?.memberIds,
    selectedGroupMemberIds,
    appState.selectedMembers,
  ]);

  const [selectedIds, setSelectedIds] = useState(initialSelected);
  const [query, setQuery] = useState('');

  const filteredContacts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return safeContacts;
    return safeContacts.filter(
      (c) =>
        String(c?.name || '').toLowerCase().includes(q) ||
        String(c?.username || '').toLowerCase().includes(q)
    );
  }, [safeContacts, query]);

  function syncSelection(nextIds) {
    const safeNext = writeSharedSelection(nextIds);
    if (typeof setSelectedGroupMemberIds === 'function') {
      setSelectedGroupMemberIds(safeNext);
    }
    if (typeof appState.setSelectedMembers === 'function') {
      appState.setSelectedMembers(safeNext);
    }
  }

  function toggleMember(id) {
    setSelectedIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((item) => item !== id) : [...prev, id];
      syncSelection(next);
      return next;
    });
  }

  function handleNext() {
    const safeIds = writeSharedSelection(selectedIds);
    syncSelection(safeIds);
    navigateTo('NewGroupSetup', {
      memberIds: safeIds,
      selectedMemberIds: safeIds,
    });
  }

  function renderContact({ item }) {
    const isSelected = selectedIds.includes(item.id);
    const initial = item?.name ? item.name.trim().charAt(0).toUpperCase() : '?';

    return (
      <TouchableOpacity
        activeOpacity={0.75}
        style={[
          styles.row,
          {
            backgroundColor: isSelected ? colors.surface : colors.background,
            borderBottomColor: colors.border,
          },
        ]}
        onPress={() => toggleMember(item.id)}
      >
        <View
          style={[
            styles.avatar,
            { backgroundColor: item.avatarColor || colors.primary },
          ]}
        >
          <Text style={styles.avatarText}>{initial}</Text>
        </View>

        <View style={styles.infoCol}>
          <Text
            numberOfLines={1}
            style={[styles.nameText, { color: colors.textPrimary }]}
          >
            {item.name}
          </Text>
          <Text style={[styles.statusText, { color: colors.textSecondary }]}>
            {item.status || 'last seen recently'}
          </Text>
        </View>

        <View
          style={[
            styles.checkCircle,
            {
              backgroundColor: isSelected ? colors.primary : 'transparent',
              borderColor: isSelected ? colors.primary : colors.border,
            },
          ]}
        >
          {isSelected ? <Text style={styles.checkMark}>✓</Text> : null}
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

        <View style={styles.headerTitleCol}>
          <Text style={styles.headerTitle}>New Group</Text>
          <Text style={styles.headerSubtitle}>
            {selectedIds.length} of {safeContacts.length} selected
          </Text>
        </View>

        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.nextHeaderBtn}
          onPress={handleNext}
        >
          <Text style={styles.nextHeaderText}>Next →</Text>
        </TouchableOpacity>
      </View>

      <View
        style={[
          styles.searchWrap,
          {
            backgroundColor: colors.surfaceElevated,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Who would you like to add?"
          placeholderTextColor={colors.textSecondary}
          style={[
            styles.searchInput,
            {
              backgroundColor: colors.surface,
              color: colors.textPrimary,
              borderColor: colors.border,
            },
          ]}
        />
      </View>

      <FlatList
        data={filteredContacts}
        keyExtractor={(item, index) => String(item?.id || `member-${index}`)}
        renderItem={renderContact}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Text style={{ color: colors.textSecondary }}>No contacts found.</Text>
          </View>
        }
      />

      {selectedIds.length > 0 ? (
        <View
          style={[
            styles.bottomBar,
            {
              backgroundColor: colors.surfaceElevated,
              borderTopColor: colors.border,
            },
          ]}
        >
          <Text style={[styles.selectedSummary, { color: colors.textPrimary }]}>
            Selected ({selectedIds.length})
          </Text>

          <TouchableOpacity
            style={[styles.primaryNextBtn, { backgroundColor: colors.primary }]}
            onPress={handleNext}
          >
            <Text style={styles.primaryNextText}>Continue →</Text>
          </TouchableOpacity>
        </View>
      ) : null}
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
    paddingVertical: 11,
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
  headerTitleCol: {
    flex: 1,
    marginLeft: 6,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  headerSubtitle: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 12,
  },
  nextHeaderBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  nextHeaderText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  searchWrap: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderBottomWidth: 1,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  infoCol: {
    flex: 1,
    gap: 2,
  },
  nameText: {
    fontSize: 15,
    fontWeight: '600',
  },
  statusText: {
    fontSize: 12,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkMark: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  emptyWrap: {
    paddingTop: 48,
    alignItems: 'center',
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderTopWidth: 1,
  },
  selectedSummary: {
    fontSize: 14,
    fontWeight: '700',
  },
  primaryNextBtn: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  primaryNextText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});