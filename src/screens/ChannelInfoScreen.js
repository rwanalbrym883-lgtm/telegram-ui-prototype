import React from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useApp } from '../context/AppContext';

export default function ChannelInfoScreen({ routeParams = {} }) {
  const { goBack, theme, isRTL } = useApp();
  const colors = {
    background: '#FFFFFF',
    surface: '#F4F6F8',
    primary: '#24A1DE',
    textPrimary: '#111827',
    textSecondary: '#6B7280',
    border: '#E5E7EB',
    ...(theme?.colors || {}),
  };

  const title = routeParams.title || (isRTL ? 'معلومات القناة' : 'Channel Info');
  const subscribers = routeParams.subscribers || '1,240';
  const description =
    routeParams.description ||
    (isRTL
      ? 'قناة تجريبية لعرض المنشورات والتحديثات ضمن نموذج تليجرام.'
      : 'Broadcast channel for updates and announcements in the Telegram prototype.');

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <TouchableOpacity onPress={goBack}>
          <Text style={styles.headerAction}>{isRTL ? '→' : '←'}</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{isRTL ? 'معلومات القناة' : 'Channel Info'}</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <Text style={styles.avatarText}>{title.charAt(0).toUpperCase()}</Text>
          </View>
          <Text style={[styles.title, { color: colors.textPrimary }]}>{title}</Text>
          <Text style={[styles.sub, { color: colors.textSecondary }]}>
            {isRTL ? `${subscribers} مشترك` : `${subscribers} subscribers`}
          </Text>
        </View>

        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.label, { color: colors.primary }]}>
            {isRTL ? 'الوصف' : 'Description'}
          </Text>
          <Text style={[styles.desc, { color: colors.textPrimary }]}>{description}</Text>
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
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  headerAction: { color: '#FFFFFF', fontSize: 20, fontWeight: '700' },
  headerTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
  content: { padding: 16, gap: 12 },
  card: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    gap: 8,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#FFFFFF', fontSize: 24, fontWeight: '700' },
  title: { fontSize: 18, fontWeight: '700' },
  sub: { fontSize: 13 },
  label: { alignSelf: 'flex-start', fontSize: 13, fontWeight: '700' },
  desc: { alignSelf: 'flex-start', fontSize: 14, lineHeight: 20 },
});