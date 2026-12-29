import React, { useEffect, useMemo, useState } from 'react';
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';

const FALLBACK_PRIMARY = '#24A1DE';

const SAMPLE_PHOTOS = [
  {
    id: 'ph1',
    title: 'Graduation Frontend Mock',
    uri: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1080',
    badgeColor: '#24A1DE',
    sender: 'Lamis Al-Najjar',
    date: 'Dec 20, 2026',
    caption: 'Responsive layout and header spacing',
  },
  {
    id: 'ph2',
    title: 'Research Outline Draft',
    uri: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=1080',
    badgeColor: '#16A34A',
    sender: 'Iman Al-Agha',
    date: 'Dec 22, 2026',
    caption: 'Chapters and methodology notes',
  },
  {
    id: 'ph3',
    title: 'Course Rubric Card',
    uri: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=1080',
    badgeColor: '#0EA5E9',
    sender: 'Dr. Course Instructor',
    date: 'Dec 24, 2026',
    caption: 'Final submission checklist',
  },
];

export default function MediaViewerScreen({ routeParams = {} }) {
  const { sharedMedia, goBack, theme } = useApp();

  const photos = useMemo(() => {
    if (Array.isArray(routeParams?.photos) && routeParams.photos.length > 0) {
      return routeParams.photos;
    }
    if (
      sharedMedia &&
      Array.isArray(sharedMedia.photos) &&
      sharedMedia.photos.length > 0
    ) {
      return sharedMedia.photos;
    }
    return SAMPLE_PHOTOS;
  }, [routeParams?.photos, sharedMedia]);

  const startIndex = useMemo(() => {
    const idx = routeParams?.mediaIndex;
    if (typeof idx === 'number' && idx >= 0 && idx < photos.length) {
      return idx;
    }
    return 0;
  }, [routeParams?.mediaIndex, photos.length]);

  const [currentIndex, setCurrentIndex] = useState(startIndex);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setCurrentIndex(startIndex);
    setImageFailed(false);
  }, [startIndex, photos.length]);

  const currentPhoto = photos[currentIndex] || SAMPLE_PHOTOS[0];
  const primaryColor = theme?.colors?.primary || FALLBACK_PRIMARY;

  function handlePrev() {
    setImageFailed(false);
    setCurrentIndex((prev) => (prev - 1 + photos.length) % photos.length);
  }

  function handleNext() {
    setImageFailed(false);
    setCurrentIndex((prev) => (prev + 1) % photos.length);
  }

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={goBack} style={styles.headerBtn}>
          <Text style={styles.headerAction}>←</Text>
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text numberOfLines={1} style={styles.senderTitle}>
            {currentPhoto.sender || 'Shared Photo'}
          </Text>
          <Text style={styles.dateSubtitle}>
            {currentPhoto.date || 'Dec 20, 2026'} • {currentIndex + 1} / {photos.length}
          </Text>
        </View>

        <TouchableOpacity onPress={goBack} style={styles.galleryBtn}>
          <Text style={styles.galleryText}>Gallery</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.stage}>
        <View
          style={[
            styles.photoBox,
            { backgroundColor: currentPhoto.badgeColor || primaryColor },
          ]}
        >
          {!imageFailed && currentPhoto.uri ? (
            <Image
              source={{ uri: currentPhoto.uri }}
              style={styles.fullImage}
              resizeMode="contain"
              onError={() => setImageFailed(true)}
            />
          ) : null}

          {imageFailed || !currentPhoto.uri ? (
            <View style={styles.fallbackBox}>
              <Text style={styles.fallbackIcon}>🖼️</Text>
              <Text style={styles.fallbackTitle}>
                {currentPhoto.title || `Sample Image ${currentIndex + 1}`}
              </Text>
              <Text style={styles.fallbackMeta}>
                Sent by {currentPhoto.sender || 'Contact'} • {currentPhoto.date || 'Today'}
              </Text>
            </View>
          ) : null}
        </View>
      </View>

      <View style={styles.footer}>
        {currentPhoto.caption ? (
          <Text style={styles.captionText}>{currentPhoto.caption}</Text>
        ) : null}

        <View style={styles.controlsRow}>
          <TouchableOpacity style={styles.navBtn} onPress={handlePrev}>
            <Text style={styles.navBtnText}>‹ Previous</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.navBtn} onPress={handleNext}>
            <Text style={styles.navBtnText}>Next ›</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingVertical: 12,
    backgroundColor: '#1F2937',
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
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  senderTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  dateSubtitle: {
    color: '#D1D5DB',
    fontSize: 12,
    marginTop: 2,
  },
  galleryBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.14)',
  },
  galleryText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  stage: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  photoBox: {
    width: '100%',
    height: '82%',
    borderRadius: 16,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullImage: {
    width: '100%',
    height: '100%',
  },
  fallbackBox: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 8,
  },
  fallbackIcon: {
    fontSize: 42,
  },
  fallbackTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  fallbackMeta: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 13,
    textAlign: 'center',
  },
  footer: {
    backgroundColor: '#1F2937',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  captionText: {
    color: '#F3F4F6',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  navBtn: {
    flex: 1,
    backgroundColor: '#374151',
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  navBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});