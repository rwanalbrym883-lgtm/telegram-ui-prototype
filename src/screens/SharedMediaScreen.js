import React, { useMemo, useState } from 'react';
import {
  Image,
  Linking,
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

const DEFAULT_MEDIA = {
  photos: [
    {
      id: 'ph1',
      title: 'Graduation Frontend Mock',
      uri: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800',
      badgeColor: '#24A1DE',
      sender: 'Lamis Al-Najjar',
      date: 'Dec 20, 2026',
      caption: 'Responsive layout and header spacing',
    },
    {
      id: 'ph2',
      title: 'Research Outline Draft',
      uri: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800',
      badgeColor: '#16A34A',
      sender: 'Iman Al-Agha',
      date: 'Dec 22, 2026',
      caption: 'Chapters and methodology notes',
    },
    {
      id: 'ph3',
      title: 'Course Rubric Card',
      uri: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800',
      badgeColor: '#0EA5E9',
      sender: 'Dr. Course Instructor',
      date: 'Dec 24, 2026',
      caption: 'Final submission checklist',
    },
  ],
  files: [
    {
      id: 'f1',
      name: 'graduation_frontend_notes.pdf',
      size: '420 KB',
      date: 'Dec 20, 2026',
      sender: 'Lamis Al-Najjar',
    },
    {
      id: 'f2',
      name: 'final_project_specs.pdf',
      size: '610 KB',
      date: 'Dec 24, 2026',
      sender: 'Dr. Course Instructor',
    },
  ],
  links: [
    {
      id: 'l1',
      title: 'React Native Core Components',
      url: 'https://reactnative.dev/docs/components-and-apis',
      domain: 'reactnative.dev',
      date: 'Dec 20, 2026',
    },
    {
      id: 'l2',
      title: 'Expo Documentation',
      url: 'https://docs.expo.dev/',
      domain: 'docs.expo.dev',
      date: 'Dec 22, 2026',
    },
  ],
};

export default function SharedMediaScreen() {
  const {
    sharedMedia,
    activeMediaTab,
    setActiveMediaTab,
    navigateTo,
    goBack,
    theme,
  } = useApp();

  const colors = { ...FALLBACK_COLORS, ...(theme?.colors || {}) };

  const initialTab =
    activeMediaTab === 'files' || activeMediaTab === 'links'
      ? activeMediaTab
      : 'media';

  const [activeTab, setActiveTab] = useState(initialTab);
  const [failedImages, setFailedImages] = useState({});

  const mediaData = useMemo(() => {
    const source =
      sharedMedia && typeof sharedMedia === 'object' ? sharedMedia : {};
    return {
      photos:
        Array.isArray(source.photos) && source.photos.length > 0
          ? source.photos
          : DEFAULT_MEDIA.photos,
      files:
        Array.isArray(source.files) && source.files.length > 0
          ? source.files
          : DEFAULT_MEDIA.files,
      links:
        Array.isArray(source.links) && source.links.length > 0
          ? source.links
          : DEFAULT_MEDIA.links,
    };
  }, [sharedMedia]);

  function handleTabChange(tabKey) {
    setActiveTab(tabKey);
    if (typeof setActiveMediaTab === 'function') {
      setActiveMediaTab(tabKey === 'media' ? 'photos' : tabKey);
    }
  }

  function handleOpenViewer(index) {
    navigateTo('MediaViewer', {
      mediaIndex: index,
      photos: mediaData.photos,
    });
  }

  function handleOpenLink(url) {
    if (!url) return;
    Linking.openURL(url).catch(() => {});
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

        <Text style={styles.headerTitle}>Shared Media</Text>

        <View style={styles.headerSpacer} />
      </View>

      <View
        style={[
          styles.tabsBar,
          {
            backgroundColor: colors.surfaceElevated,
            borderBottomColor: colors.border,
          },
        ]}
      >
        {[
          { key: 'media', label: 'Media' },
          { key: 'files', label: 'Files' },
          { key: 'links', label: 'Links' },
        ].map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={[
                styles.tabBtn,
                isActive && {
                  borderBottomColor: colors.primary,
                  borderBottomWidth: 3,
                },
              ]}
              onPress={() => handleTabChange(tab.key)}
            >
              <Text
                style={[
                  styles.tabText,
                  {
                    color: isActive ? colors.primary : colors.textSecondary,
                  },
                ]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {activeTab === 'media' ? (
          <View style={styles.grid}>
            {mediaData.photos.map((photo, index) => {
              const key = String(photo.id || `ph-${index}`);
              const hasFailed = Boolean(failedImages[key]) || !photo.uri;
              const accent = photo.badgeColor || colors.primary;

              return (
                <TouchableOpacity
                  key={key}
                  activeOpacity={0.85}
                  style={[
                    styles.thumbCard,
                    {
                      backgroundColor: colors.surfaceElevated,
                      borderColor: colors.border,
                    },
                  ]}
                  onPress={() => handleOpenViewer(index)}
                >
                  {!hasFailed ? (
                    <Image
                      source={{ uri: photo.uri }}
                      style={styles.thumbImage}
                      resizeMode="cover"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [key]: true }))
                      }
                    />
                  ) : null}

                  <View
                    style={[
                      styles.thumbOverlay,
                      hasFailed
                        ? { backgroundColor: accent }
                        : { backgroundColor: 'rgba(15, 23, 42, 0.52)' },
                    ]}
                  >
                    <Text style={styles.thumbIcon}>🖼️</Text>
                    <Text numberOfLines={2} style={styles.thumbTitle}>
                      {photo.title || `Photo ${index + 1}`}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        ) : null}

        {activeTab === 'files' ? (
          <View style={styles.listCol}>
            {mediaData.files.map((file, index) => (
              <View
                key={String(file.id || `f-${index}`)}
                style={[
                  styles.fileCard,
                  {
                    backgroundColor: colors.surfaceElevated,
                    borderColor: colors.border,
                  },
                ]}
              >
                <View style={[styles.fileIconBox, { backgroundColor: colors.primary }]}>
                  <Text style={styles.fileIconText}>📄</Text>
                </View>
                <View style={styles.itemBody}>
                  <Text
                    numberOfLines={1}
                    style={[styles.itemTitle, { color: colors.textPrimary }]}
                  >
                    {file.name || file.title}
                  </Text>
                  <Text style={[styles.itemMeta, { color: colors.textSecondary }]}>
                    {file.size || '512 KB'} • {file.date || 'Recently'}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        ) : null}

        {activeTab === 'links' ? (
          <View style={styles.listCol}>
            {mediaData.links.map((link, index) => (
              <TouchableOpacity
                key={String(link.id || `l-${index}`)}
                activeOpacity={0.8}
                onPress={() => handleOpenLink(link.url)}
                style={[
                  styles.linkCard,
                  {
                    backgroundColor: colors.surfaceElevated,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text
                  numberOfLines={1}
                  style={[styles.linkDomain, { color: colors.primary }]}
                >
                  {link.domain || 'link'}
                </Text>
                <Text
                  numberOfLines={1}
                  style={[styles.itemTitle, { color: colors.textPrimary }]}
                >
                  {link.title || link.url}
                </Text>
                <Text
                  numberOfLines={1}
                  style={[styles.itemMeta, { color: colors.textSecondary }]}
                >
                  {link.url}
                </Text>
              </TouchableOpacity>
            ))}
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
  tabsBar: {
    flexDirection: 'row',
    borderBottomWidth: 1,
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '700',
  },
  content: {
    padding: 12,
    paddingBottom: 28,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  thumbCard: {
    flexBasis: '31%',
    flexGrow: 1,
    minWidth: 110,
    aspectRatio: 1,
    borderRadius: 8,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  thumbImage: {
    width: '100%',
    height: '100%',
  },
  thumbOverlay: {
    ...StyleSheet.create({
      overlay: {
        position: 'absolute',
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
      },
    }).overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
    gap: 4,
  },
  thumbIcon: {
    fontSize: 20,
  },
  thumbTitle: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  listCol: {
    gap: 10,
  },
  fileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
  },
  fileIconBox: {
    width: 42,
    height: 42,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fileIconText: {
    fontSize: 18,
  },
  linkCard: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 4,
  },
  linkDomain: {
    fontSize: 12,
    fontWeight: '700',
  },
  itemBody: {
    flex: 1,
    gap: 3,
  },
  itemTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  itemMeta: {
    fontSize: 12,
  },
});