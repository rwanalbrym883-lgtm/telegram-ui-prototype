import React, { useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useApp } from '../context/AppContext';

export default function ChannelInfoScreen({ routeParams = {} }) {
  const appState = useApp();
  const { goBack, navigateTo, theme, isRTL } = appState;

  const [muted, setMuted] = useState(false);
  const [leftChannel, setLeftChannel] = useState(false);

  const colors = {
    background: '#F4F6F8',
    surface: '#FFFFFF',
    primary: '#24A1DE',
    textPrimary: '#111827',
    textSecondary: '#6B7280',
    border: '#E5E7EB',
    danger: '#DC2626',
    ...(theme?.colors || {}),
  };

  const params =
    routeParams && Object.keys(routeParams).length > 0
      ? routeParams
      : appState.routeParams || global.__tempChannelParams || {};

  const title = params.title || (isRTL ? 'قناة التحديثات' : 'Updates Channel');
  const handle = params.handle || '@telegram_updates';
  const subscribers = params.subscribers || '1,240';
  const isPrivate = Boolean(params.isPrivate);
  const description =
    params.description ||
    (isRTL
      ? 'قناة بث رسمية لعرض الأخبار والملفات والروابط ضمن النموذج التجريبي.'
      : 'Broadcast channel for announcements, media, and updates in the prototype.');

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.primary,
            flexDirection: isRTL ? 'row-reverse' : 'row',
          },
        ]}
      >
        <TouchableOpacity onPress={goBack} style={styles.headerBtn}>
          <Text style={styles.headerAction}>{isRTL ? '→' : '←'}</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {isRTL ? 'معلومات القناة' : 'Channel Info'}
        </Text>
        <View style={styles.headerBtn} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View
          style={[
            styles.card,
            styles.heroCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <Text style={styles.avatarText}>
              {String(title).trim().charAt(0).toUpperCase() || 'C'}
            </Text>
          </View>
          <Text style={[styles.title, { color: colors.textPrimary }]}>{title}</Text>
          <Text style={[styles.sub, { color: colors.textSecondary }]}>
            {handle} ·{' '}
            {isRTL
              ? `${subscribers} مشترك`
              : `${subscribers} subscribers`}
          </Text>

          <View
            style={[
              styles.actionsRow,
              { flexDirection: isRTL ? 'row-reverse' : 'row' },
            ]}
          >
            <TouchableOpacity
              style={[styles.actionChip, { backgroundColor: colors.background }]}
              onPress={() => setMuted((prev) => !prev)}
            >
              <Text style={[styles.actionText, { color: colors.textPrimary }]}>
                {muted
                  ? isRTL ? 'مكتوم' : 'Muted'
                  : isRTL ? 'إشعارات' : 'Notify'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionChip, { backgroundColor: colors.background }]}
              onPress={() => navigateTo && navigateTo('SharedMedia')}
            >
              <Text style={[styles.actionText, { color: colors.textPrimary }]}>
                {isRTL ? 'الوسائط' : 'Media'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionChip, { backgroundColor: colors.background }]}
              onPress={() => goBack()}
            >
              <Text style={[styles.actionText, { color: colors.primary }]}>
                {isRTL ? 'المحادثة' : 'Feed'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text
            style={[
              styles.label,
              {
                color: colors.primary,
                textAlign: isRTL ? 'right' : 'left',
              },
            ]}
          >
            {isRTL ? 'الوصف' : 'Description'}
          </Text>
          <Text
            style={[
              styles.desc,
              {
                color: colors.textPrimary,
                textAlign: isRTL ? 'right' : 'left',
              },
            ]}
          >
            {description}
          </Text>
          <Text
            style={[
              styles.metaHint,
              {
                color: colors.textSecondary,
                textAlign: isRTL ? 'right' : 'left',
              },
            ]}
          >
            {isRTL
              ? `النوع: ${isPrivate ? 'قناة خاصة' : 'قناة عامة'}`
              : `Type: ${isPrivate ? 'Private Channel' : 'Public Channel'}`}
          </Text>
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View
            style={[
              styles.row,
              { flexDirection: isRTL ? 'row-reverse' : 'row' },
            ]}
          >
            <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>
              {isRTL ? 'كتم الإشعارات' : 'Mute Notifications'}
            </Text>
            <Switch value={muted} onValueChange={setMuted} />
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <TouchableOpacity
            style={[
              styles.row,
              { flexDirection: isRTL ? 'row-reverse' : 'row' },
            ]}
            onPress={() => navigateTo && navigateTo('SharedMedia')}
          >
            <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>
              {isRTL ? 'الوسائط والملفات المشتركة' : 'Shared Media & Files'}
            </Text>
            <Text style={{ color: colors.textSecondary }}>{isRTL ? '←' : '→'}</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[
            styles.card,
            styles.dangerCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
          onPress={() => setLeftChannel((prev) => !prev)}
        >
          <Text style={[styles.dangerText, { color: colors.danger }]}>
            {leftChannel
              ? isRTL ? 'تمت المغادرة (إعادة الانضمام)' : 'Left Channel (Rejoin)'
              : isRTL ? 'مغادرة القناة' : 'Leave Channel'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  headerBtn: { width: 32, alignItems: 'center' },
  headerAction: { color: '#FFFFFF', fontSize: 20, fontWeight: '700' },
  headerTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
  content: { padding: 14, gap: 12 },
  card: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    gap: 8,
  },
  heroCard: { alignItems: 'center' },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#FFFFFF', fontSize: 26, fontWeight: '700' },
  title: { fontSize: 18, fontWeight: '700' },
  sub: { fontSize: 13 },
  actionsRow: {
    width: '100%',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 6,
  },
  actionChip: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: 'center',
  },
  actionText: { fontSize: 13, fontWeight: '600' },
  label: { fontSize: 13, fontWeight: '700' },
  desc: { fontSize: 14, lineHeight: 20 },
  metaHint: { fontSize: 12, marginTop: 2 },
  row: {
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  rowTitle: { fontSize: 15, fontWeight: '500' },
  divider: { height: 1, marginVertical: 4 },
  dangerCard: { alignItems: 'center', paddingVertical: 13 },
  dangerText: { fontSize: 15, fontWeight: '700' },
});