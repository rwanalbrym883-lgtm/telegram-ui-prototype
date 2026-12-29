import React, { useMemo, useRef, useState } from 'react';
import {
  PanResponder,
  ScrollView,
  StyleSheet,
  Switch,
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

const ACCENT_OPTIONS = [
  { key: 'blue', hex: '#24A1DE' },
  { key: 'teal', hex: '#0D9488' },
  { key: 'purple', hex: '#7C3AED' },
  { key: 'amber', hex: '#D97706' },
];

function InterfaceScaleSlider({ value = 1, onChange, colors, isRTL }) {
  const [trackWidth, setTrackWidth] = useState(220);
  const min = 0.85;
  const max = 1.5;
  const step = 0.05;

  const clampedValue = Math.min(max, Math.max(min, value));
  const ratio = (clampedValue - min) / (max - min);
  const percent = Math.round(clampedValue * 100);

  const widthRef = useRef(trackWidth);
  widthRef.current = trackWidth;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (evt) => {
          const x = evt.nativeEvent.locationX;
          const w = Math.max(1, widthRef.current);
          const nextRatio = Math.min(1, Math.max(0, isRTL ? 1 - x / w : x / w));
          const raw = min + nextRatio * (max - min);
          const snapped = Math.round(raw / step) * step;
          onChangeRef.current?.(Number(snapped.toFixed(2)));
        },
        onPanResponderMove: (evt) => {
          const x = evt.nativeEvent.locationX;
          const w = Math.max(1, widthRef.current);
          const nextRatio = Math.min(1, Math.max(0, isRTL ? 1 - x / w : x / w));
          const raw = min + nextRatio * (max - min);
          const snapped = Math.round(raw / step) * step;
          onChangeRef.current?.(Number(snapped.toFixed(2)));
        },
      }),
    [isRTL]
  );

  const fillWidth = `${Math.round(ratio * 100)}%`;

  return (
    <View style={sliderStyles.wrap}>
      <View
        style={[
          sliderStyles.topRow,
          { flexDirection: isRTL ? 'row-reverse' : 'row' },
        ]}
      >
        <Text style={[sliderStyles.label, { color: colors.textPrimary }]}>
          {isRTL ? 'مقياس الواجهة الافتراضي' : 'Default interface scale'}
        </Text>
        <Text style={[sliderStyles.percent, { color: colors.primary }]}>
          {percent}%
        </Text>
      </View>

      <View
        style={sliderStyles.touchArea}
        onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}
        {...panResponder.panHandlers}
      >
        <View style={[sliderStyles.track, { backgroundColor: colors.border }]}>
          <View
            style={[
              sliderStyles.fill,
              {
                width: fillWidth,
                backgroundColor: colors.primary,
                alignSelf: isRTL ? 'flex-end' : 'flex-start',
              },
            ]}
          />
        </View>
        <View
          pointerEvents="none"
          style={[
            sliderStyles.thumb,
            {
              backgroundColor: colors.primary,
              borderColor: colors.surfaceElevated,
              [isRTL ? 'right' : 'left']: Math.max(
                0,
                Math.min(trackWidth - 18, ratio * (trackWidth - 18))
              ),
            },
          ]}
        />
      </View>
    </View>
  );
}

const sliderStyles = StyleSheet.create({
  wrap: { marginTop: 8, gap: 6 },
  topRow: { justifyContent: 'space-between', alignItems: 'center' },
  label: { fontSize: 13, fontWeight: '600' },
  percent: { fontSize: 13, fontWeight: '700' },
  touchArea: { height: 28, justifyContent: 'center' },
  track: { height: 4, borderRadius: 2, overflow: 'hidden' },
  fill: { height: 4, borderRadius: 2 },
  thumb: {
    position: 'absolute',
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    top: 5,
  },
});

export default function SettingsScreen() {
  const {
    userProfile,
    navigateTo,
    goBack,
    theme,
    themeMode,
    setThemeMode,
    accentKey = 'blue',
    setAccentKey,
    textScale = 1,
    setTextScale,
    language = 'en',
    setLanguage,
    isRTL = false,
    t = (k) => k,
  } = useApp();

  const colors = { ...FALLBACK_COLORS, ...(theme?.colors || {}) };

  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [soundsEnabled, setSoundsEnabled] = useState(true);
  const [autoDownloadMedia, setAutoDownloadMedia] = useState(true);
  const [statusMessage, setStatusMessage] = useState('');

  const isDark = themeMode === 'dark' || theme?.mode === 'dark';
  const displayName = userProfile?.name || 'Rawan Albreem';
  const initial = displayName.trim().charAt(0).toUpperCase() || 'R';

  const rowDir = { flexDirection: isRTL ? 'row-reverse' : 'row' };
  const textAlignStyle = { textAlign: isRTL ? 'right' : 'left' };
  const previewFontSize = Math.round(14 * textScale);

  function handleToggleTheme(nextDark) {
    if (typeof setThemeMode === 'function') {
      setThemeMode(nextDark ? 'dark' : 'light');
    }
    setStatusMessage(nextDark ? t('darkEnabled') : t('lightEnabled'));
  }

  function handleSelectAccent(nextKey) {
    if (typeof setAccentKey === 'function') {
      setAccentKey(nextKey);
    }
    setStatusMessage(
      isRTL ? `تم تغيير لون التمييز إلى ${nextKey}` : `Accent color set to ${nextKey}.`
    );
  }

  function handleToggleLanguage() {
    const nextLang = language === 'en' ? 'ar' : 'en';
    if (typeof setLanguage === 'function') {
      setLanguage(nextLang);
    }
    setStatusMessage(nextLang === 'ar' ? t('langArabic') : t('langEnglish'));
  }

  const switchTrackColor = {
    false: colors.border,
    true: colors.primary,
  };

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <View style={[styles.header, rowDir, { backgroundColor: colors.primary }]}>
        <TouchableOpacity onPress={goBack} style={styles.headerBtn}>
          <Text style={styles.headerAction}>{isRTL ? '→' : '←'}</Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>{t('settings')}</Text>

        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View
          style={[
            styles.profileCard,
            rowDir,
            {
              backgroundColor: colors.surfaceElevated,
              borderColor: colors.border,
            },
          ]}
        >
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <Text style={styles.avatarText}>{initial}</Text>
          </View>

          <View style={styles.profileInfo}>
            <Text
              style={[
                styles.userName,
                textAlignStyle,
                { color: colors.textPrimary },
              ]}
            >
              {displayName}
            </Text>
            <Text
              style={[
                styles.userMeta,
                textAlignStyle,
                { color: colors.textSecondary },
              ]}
            >
              {userProfile?.phone || '+970 59 ••• ••••'} •{' '}
              {userProfile?.username || '@rawan_dev'}
            </Text>
          </View>

          <TouchableOpacity
            style={[styles.editBtn, { borderColor: colors.border }]}
            onPress={() =>
              navigateTo('ContactProfile', {
                contactId: userProfile?.id || 'me',
                isMe: true,
              })
            }
          >
            <Text style={[styles.editBtnText, { color: colors.primary }]}>
              {t('profile')}
            </Text>
          </TouchableOpacity>
        </View>

        {statusMessage ? (
          <View
            style={[
              styles.banner,
              {
                backgroundColor: colors.surface,
                borderColor: colors.primary,
              },
            ]}
          >
            <Text
              style={[
                styles.bannerText,
                textAlignStyle,
                { color: colors.primary },
              ]}
            >
              {statusMessage}
            </Text>
          </View>
        ) : null}

        <View
          style={[
            styles.sectionCard,
            {
              backgroundColor: colors.surfaceElevated,
              borderColor: colors.border,
            },
          ]}
        >
          <Text
            style={[
              styles.sectionTitle,
              textAlignStyle,
              { color: colors.primary },
            ]}
          >
            {t('preferences')}
          </Text>

          <View style={[styles.row, rowDir, { borderBottomColor: colors.border }]}>
            <View style={styles.rowTextCol}>
              <Text
                style={[
                  styles.rowTitle,
                  textAlignStyle,
                  { color: colors.textPrimary },
                ]}
              >
                {t('pushNotifications')}
              </Text>
              <Text
                style={[
                  styles.rowSubtitle,
                  textAlignStyle,
                  { color: colors.textSecondary },
                ]}
              >
                {t('pushNotificationsSub')}
              </Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={switchTrackColor}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={[styles.row, rowDir, { borderBottomColor: colors.border }]}>
            <View style={styles.rowTextCol}>
              <Text
                style={[
                  styles.rowTitle,
                  textAlignStyle,
                  { color: colors.textPrimary },
                ]}
              >
                {t('inAppSounds')}
              </Text>
              <Text
                style={[
                  styles.rowSubtitle,
                  textAlignStyle,
                  { color: colors.textSecondary },
                ]}
              >
                {t('inAppSoundsSub')}
              </Text>
            </View>
            <Switch
              value={soundsEnabled}
              onValueChange={setSoundsEnabled}
              trackColor={switchTrackColor}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={[styles.row, rowDir, { borderBottomColor: colors.border }]}>
            <View style={styles.rowTextCol}>
              <Text
                style={[
                  styles.rowTitle,
                  textAlignStyle,
                  { color: colors.textPrimary },
                ]}
              >
                {t('autoDownload')}
              </Text>
              <Text
                style={[
                  styles.rowSubtitle,
                  textAlignStyle,
                  { color: colors.textSecondary },
                ]}
              >
                {t('autoDownloadSub')}
              </Text>
            </View>
            <Switch
              value={autoDownloadMedia}
              onValueChange={setAutoDownloadMedia}
              trackColor={switchTrackColor}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={[styles.row, rowDir, { borderBottomColor: colors.border }]}>
            <View style={styles.rowTextCol}>
              <Text
                style={[
                  styles.rowTitle,
                  textAlignStyle,
                  { color: colors.textPrimary },
                ]}
              >
                {t('darkMode')}
              </Text>
              <Text
                style={[
                  styles.rowSubtitle,
                  textAlignStyle,
                  { color: colors.textSecondary },
                ]}
              >
                {t('darkModeSub')}
              </Text>
            </View>
            <Switch
              value={isDark}
              onValueChange={handleToggleTheme}
              trackColor={switchTrackColor}
              thumbColor="#FFFFFF"
            />
          </View>

          <TouchableOpacity
            style={[styles.rowLast, rowDir]}
            onPress={handleToggleLanguage}
          >
            <View style={styles.rowTextCol}>
              <Text
                style={[
                  styles.rowTitle,
                  textAlignStyle,
                  { color: colors.textPrimary },
                ]}
              >
                {t('language')}
              </Text>
              <Text
                style={[
                  styles.rowSubtitle,
                  textAlignStyle,
                  { color: colors.textSecondary },
                ]}
              >
                {t('languageSub')}
              </Text>
            </View>
            <Text style={[styles.valueBadge, { color: colors.primary }]}>
              {language === 'ar' ? 'AR' : 'EN'}
            </Text>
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
          <Text
            style={[
              styles.sectionTitle,
              textAlignStyle,
              { color: colors.primary },
            ]}
          >
            {isRTL ? 'مظهر الدردشة' : 'Chat Appearance'}
          </Text>

          <View style={[styles.appearanceRow, rowDir]}>
            {['light', 'dark'].map((mode) => {
              const active = isDark ? mode === 'dark' : mode === 'light';
              return (
                <TouchableOpacity
                  key={mode}
                  style={[
                    styles.chip,
                    {
                      borderColor: active ? colors.primary : colors.border,
                      backgroundColor: active ? colors.primary : colors.surface,
                    },
                  ]}
                  onPress={() => handleToggleTheme(mode === 'dark')}
                >
                  <Text
                    style={{
                      color: active ? '#FFFFFF' : colors.textPrimary,
                      fontWeight: '700',
                      fontSize: 13,
                    }}
                  >
                    {mode === 'dark'
                      ? isRTL
                        ? 'داكن'
                        : 'Dark'
                      : isRTL
                      ? 'فاتح'
                      : 'Light'}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text
            style={[
              styles.rowSubtitle,
              textAlignStyle,
              { color: colors.textSecondary, marginTop: 10 },
            ]}
          >
            {isRTL ? 'لون التمييز' : 'Accent Color'}
          </Text>
          <View style={[styles.appearanceRow, rowDir]}>
            {ACCENT_OPTIONS.map((item) => {
              const selected = accentKey === item.key;
              return (
                <TouchableOpacity
                  key={item.key}
                  style={[
                    styles.colorDot,
                    {
                      backgroundColor: item.hex,
                      borderWidth: selected ? 3 : 1,
                      borderColor: selected ? colors.textPrimary : colors.border,
                    },
                  ]}
                  onPress={() => handleSelectAccent(item.key)}
                />
              );
            })}
          </View>

          <InterfaceScaleSlider
            value={textScale}
            onChange={(nextScale) => {
              setTextScale?.(nextScale);
              setStatusMessage(
                isRTL
                  ? `مقياس الواجهة: ${Math.round(nextScale * 100)}%`
                  : `Default interface scale: ${Math.round(nextScale * 100)}%.`
              );
            }}
            colors={colors}
            isRTL={isRTL}
          />

          <View
            style={[
              styles.previewBox,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                marginVertical: 12,
              },
            ]}
          >
            <View
              style={[
                styles.previewBubbleIncoming,
                {
                  backgroundColor: colors.surfaceElevated,
                  borderColor: colors.border,
                  alignSelf: isRTL ? 'flex-end' : 'flex-start',
                },
              ]}
            >
              <Text
                style={{
                  color: colors.textPrimary,
                  fontSize: previewFontSize,
                  textAlign: isRTL ? 'right' : 'left',
                }}
              >
                {isRTL ? 'جاهزة للتسليم؟' : 'Ready for submission?'}
              </Text>
            </View>
            <View
              style={[
                styles.previewBubbleOutgoing,
                {
                  backgroundColor: colors.primary,
                  alignSelf: isRTL ? 'flex-start' : 'flex-end',
                },
              ]}
            >
              <Text
                style={{
                  color: '#FFFFFF',
                  fontSize: previewFontSize,
                  textAlign: isRTL ? 'right' : 'left',
                }}
              >
                {isRTL ? 'آه، المعاينة بتتحدث فوراً.' : 'Yes, preview updates live.'}
              </Text>
            </View>
          </View>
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
          <Text
            style={[
              styles.sectionTitle,
              textAlignStyle,
              { color: colors.primary },
            ]}
          >
            {t('accountInfo')}
          </Text>

          <TouchableOpacity
            style={[styles.row, rowDir, { borderBottomColor: colors.border }]}
            onPress={() => navigateTo('Privacy')}
          >
            <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>
              {t('privacySecurity')}
            </Text>
            <Text style={[styles.chevron, { color: colors.textSecondary }]}>
              {isRTL ? '‹' : '›'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.rowLast, rowDir]}
            onPress={() => navigateTo('About')}
          >
            <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>
              {t('helpAbout')}
            </Text>
            <Text style={[styles.chevron, { color: colors.textSecondary }]}>
              {isRTL ? '‹' : '›'}
            </Text>
          </TouchableOpacity>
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
  headerBtn: { paddingHorizontal: 8, paddingVertical: 4 },
  headerAction: { color: '#FFFFFF', fontSize: 20, fontWeight: '700' },
  headerTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
  headerSpacer: { width: 34 },
  content: { padding: 12, paddingBottom: 28, gap: 12 },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    gap: 12,
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#FFFFFF', fontSize: 22, fontWeight: '700' },
  profileInfo: { flex: 1, gap: 2 },
  userName: { fontSize: 16, fontWeight: '700' },
  userMeta: { fontSize: 12 },
  editBtn: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  editBtnText: { fontSize: 12, fontWeight: '700' },
  banner: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  bannerText: { fontSize: 12, fontWeight: '600' },
  sectionCard: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 4,
  },
  sectionTitle: { fontSize: 13, fontWeight: '700', marginBottom: 6 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
    borderBottomWidth: 1,
    gap: 10,
  },
  rowLast: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
    gap: 10,
  },
  rowTextCol: { flex: 1, gap: 2 },
  rowTitle: { fontSize: 14, fontWeight: '600' },
  rowSubtitle: { fontSize: 12 },
  valueBadge: { fontSize: 13, fontWeight: '700' },
  chevron: { fontSize: 20, fontWeight: '600' },
  appearanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
    flexWrap: 'wrap',
  },
  chip: {
    borderWidth: 1,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  colorDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
  },
  previewBox: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    gap: 8,
  },
  previewBubbleIncoming: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    maxWidth: '82%',
  },
  previewBubbleOutgoing: {
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    maxWidth: '82%',
  },
});