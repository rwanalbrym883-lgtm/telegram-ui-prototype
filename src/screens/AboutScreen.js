import React, { useState } from 'react';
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

const FAQ_ITEMS = {
  en: [
    {
      q: 'How are groups and channels created?',
      a: 'Use New Group Members + New Group Info for groups, or New Channel for broadcast feeds synced into ChatList.',
    },
    {
      q: 'Does navigation support going back across screens?',
      a: 'Yes, ScreenRouter uses AppContext history and route params so you can inspect all 20 screens in one flow.',
    },
    {
      q: 'Is backend persistence required for this prototype?',
      a: 'No, state is managed in memory inside AppContext with fallback helpers for Expo Web previews.',
    },
  ],
  ar: [
    {
      q: 'كيف يتم إنشاء المجموعات والقنوات؟',
      a: 'استخدمي اختيار الأعضاء ومعلومات المجموعة لإنشاء مجموعة، أو إنشاء قناة لبث المنشورات ومزامنتها في قائمة المحادثات.',
    },
    {
      q: 'هل يدعم التنقل الرجوع بين الشاشات؟',
      a: 'نعم، يعتمد التنقل على سجل AppContext ومعاملات المسار لاستعراض جميع الشاشات الـ 20 في تدفق واحد.',
    },
    {
      q: 'هل يتطلب هذا النموذج قاعدة بيانات أو خادماً خلفياً؟',
      a: 'لا، تُدار الحالة في الذاكرة داخل AppContext مع قيم احتياطية متوافقة مع معاينة Expo Web.',
    },
  ],
};

const COPY = {
  en: {
    header: 'Help & About',
    title: 'Telegram Clone Prototype',
    version: 'Version 1.0.0 • 20-Screen Capstone Build',
    desc: 'Built with React Native & Expo to demonstrate messaging, group setup, channel feeds, settings, and privacy controls.',
    faqTitle: 'Frequently Asked Questions',
    backToChats: 'Back to Chats',
  },
  ar: {
    header: 'المساعدة وحول التطبيق',
    title: 'نموذج تيليجرام التجريبي',
    version: 'الإصدار 1.0.0 • نسخة التخرج (20 شاشة)',
    desc: 'مبني بـ React Native وExpo لاستعراض المراسلة، وإنشاء المجموعات، وتغذية القنوات، والإعدادات، وعناصر التحكم بالخصوصية.',
    faqTitle: 'الأسئلة الشائعة',
    backToChats: 'العودة إلى المحادثات',
  },
};

export default function AboutScreen() {
  const {
    navigateTo,
    goBack,
    theme,
    language = 'en',
    isRTL = false,
  } = useApp();

  const colors = { ...FALLBACK_COLORS, ...(theme?.colors || {}) };
  const langKey = language === 'ar' ? 'ar' : 'en';
  const copy = COPY[langKey];
  const faqs = FAQ_ITEMS[langKey];

  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  const rowDir = { flexDirection: isRTL ? 'row-reverse' : 'row' };
  const textAlignStyle = { textAlign: isRTL ? 'right' : 'left' };

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <View style={[styles.header, rowDir, { backgroundColor: colors.primary }]}>
        <TouchableOpacity onPress={goBack} style={styles.headerBtn}>
          <Text style={styles.headerAction}>{isRTL ? '→' : '←'}</Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>{copy.header}</Text>

        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View
          style={[
            styles.heroCard,
            {
              backgroundColor: colors.surfaceElevated,
              borderColor: colors.border,
            },
          ]}
        >
          <View style={[styles.logoBadge, { backgroundColor: colors.primary }]}>
            <Text style={styles.logoText}>TG</Text>
          </View>

          <Text style={[styles.appTitle, { color: colors.textPrimary }]}>
            {copy.title}
          </Text>
          <Text style={[styles.appVersion, { color: colors.textSecondary }]}>
            {copy.version}
          </Text>
          <Text style={[styles.appDesc, { color: colors.textSecondary }]}>
            {copy.desc}
          </Text>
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
          <Text
            style={[
              styles.sectionTitle,
              textAlignStyle,
              { color: colors.primary },
            ]}
          >
            {copy.faqTitle}
          </Text>

          {faqs.map((item, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <TouchableOpacity
                key={item.q}
                style={[
                  styles.faqItem,
                  idx !== faqs.length - 1 && {
                    borderBottomWidth: 1,
                    borderBottomColor: colors.border,
                  },
                ]}
                onPress={() => setOpenFaqIndex(isOpen ? -1 : idx)}
              >
                <View style={[styles.faqHeaderRow, rowDir]}>
                  <Text
                    style={[
                      styles.faqQuestion,
                      textAlignStyle,
                      { color: colors.textPrimary },
                    ]}
                  >
                    {item.q}
                  </Text>
                  <Text style={[styles.faqToggle, { color: colors.primary }]}>
                    {isOpen ? '−' : '+'}
                  </Text>
                </View>

                {isOpen ? (
                  <Text
                    style={[
                      styles.faqAnswer,
                      textAlignStyle,
                      { color: colors.textSecondary },
                    ]}
                  >
                    {item.a}
                  </Text>
                ) : null}
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity
          style={[styles.primaryBtn, { backgroundColor: colors.primary }]}
          onPress={() => navigateTo('ChatList')}
        >
          <Text style={styles.primaryBtnText}>{copy.backToChats}</Text>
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
  headerSpacer: { width: 34 },
  content: { padding: 12, paddingBottom: 28, gap: 12 },
  heroCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 18,
    alignItems: 'center',
    gap: 6,
  },
  logoBadge: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  logoText: { color: '#FFFFFF', fontSize: 22, fontWeight: '800' },
  appTitle: { fontSize: 18, fontWeight: '700' },
  appVersion: { fontSize: 12, fontWeight: '600' },
  appDesc: { fontSize: 13, textAlign: 'center', lineHeight: 19, marginTop: 4 },
  card: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  sectionTitle: { fontSize: 13, fontWeight: '700', marginBottom: 6 },
  faqItem: { paddingVertical: 10, gap: 6 },
  faqHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  faqQuestion: { flex: 1, fontSize: 14, fontWeight: '600' },
  faqToggle: { fontSize: 18, fontWeight: '700' },
  faqAnswer: { fontSize: 13, lineHeight: 19 },
  primaryBtn: {
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
});