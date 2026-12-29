import React, { useState } from 'react';
import {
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

const VISIBILITY_OPTIONS = ['Everybody', 'Contacts', 'Nobody'];

const VISIBILITY_LABELS_AR = {
  Everybody: 'الجميع',
  Contacts: 'جهات الاتصال',
  Nobody: 'لا أحد',
};

const TRANSLATIONS = {
  en: {
    title: 'Privacy & Security',
    privacy: 'Privacy',
    lastSeen: 'Last Seen & Online',
    lastSeenSub: 'Tap to cycle visibility',
    phoneNumber: 'Phone Number',
    phoneSub: 'Who can see your number',
    security: 'Security',
    twoStep: 'Two-Step Verification',
    twoStepSub: 'Extra password on new logins',
    passcodeLock: 'Passcode Lock',
    passcodeSub: 'Require lock when reopening app',
    blockedUsers: 'Blocked Users',
    unblock: 'Unblock',
    block: 'Block',
    continueAbout: 'Continue to Help & About',
    twoStepOn: 'Two-step verification enabled.',
    twoStepOff: 'Two-step verification paused.',
    passcodeOn: 'Passcode lock enabled.',
    passcodeOff: 'Passcode lock disabled.',
  },
  ar: {
    title: 'الخصوصية والأمان',
    privacy: 'الخصوصية',
    lastSeen: 'آخر ظهور ومتصل الآن',
    lastSeenSub: 'اضغط لتغيير مستوى الظهور',
    phoneNumber: 'رقم الهاتف',
    phoneSub: 'من يمكنه رؤية رقمك',
    security: 'الأمان',
    twoStep: 'التحقق بخطوتين',
    twoStepSub: 'كلمة مرور إضافية عند تسجيل الدخول',
    passcodeLock: 'قفل برمز المرور',
    passcodeSub: 'طلب القفل عند إعادة فتح التطبيق',
    blockedUsers: 'المحظورون',
    unblock: 'إلغاء الحظر',
    block: 'حظر',
    continueAbout: 'الانتقال إلى المساعدة وحول التطبيق',
    twoStepOn: 'تم تفعيل التحقق بخطوتين.',
    twoStepOff: 'تم إيقاف التحقق بخطوتين مؤقتاً.',
    passcodeOn: 'تم تفعيل قفل رمز المرور.',
    passcodeOff: 'تم تعطيل قفل رمز المرور.',
  },
};

export default function PrivacyScreen() {
  const {
    goBack,
    navigateTo,
    theme,
    language = 'en',
    isRTL = false,
  } = useApp();

  const colors = { ...FALLBACK_COLORS, ...(theme?.colors || {}) };
  const dict = TRANSLATIONS[language === 'ar' ? 'ar' : 'en'];

  const [lastSeen, setLastSeen] = useState('Contacts');
  const [phoneVisibility, setPhoneVisibility] = useState('Nobody');
  const [twoStepEnabled, setTwoStepEnabled] = useState(true);
  const [passcodeLock, setPasscodeLock] = useState(false);
  const [blockedUsers, setBlockedUsers] = useState([
    { id: 'u-1', name: 'Spam Bot', reason: 'Promotional messages', blocked: true },
    { id: 'u-2', name: 'Unknown Sender', reason: 'Unverified invite', blocked: true },
  ]);
  const [feedback, setFeedback] = useState('');

  const rowDir = { flexDirection: isRTL ? 'row-reverse' : 'row' };
  const textAlignStyle = { textAlign: isRTL ? 'right' : 'left' };

  function formatVisibility(value) {
    if (language === 'ar') return VISIBILITY_LABELS_AR[value] || value;
    return value;
  }

  function cycleVisibility(current, setter, label) {
    const idx = VISIBILITY_OPTIONS.indexOf(current);
    const next = VISIBILITY_OPTIONS[(idx + 1) % VISIBILITY_OPTIONS.length];
    setter(next);
    setFeedback(
      language === 'ar'
        ? `تم تحديث "${label}" إلى "${formatVisibility(next)}".`
        : `${label} updated to "${next}".`
    );
  }

  function toggleBlockUser(userId) {
    const target = blockedUsers.find((u) => u.id === userId);
    if (!target) return;

    const nextBlocked = !target.blocked;
    setBlockedUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, blocked: nextBlocked } : u))
    );
    setFeedback(
      language === 'ar'
        ? nextBlocked
          ? `تم حظر ${target.name}.`
          : `تم إلغاء حظر ${target.name}.`
        : nextBlocked
          ? `${target.name} blocked.`
          : `${target.name} unblocked.`
    );
  }

  const activeBlockedCount = blockedUsers.filter((u) => u.blocked).length;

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

        <Text style={styles.headerTitle}>{dict.title}</Text>

        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {feedback ? (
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
              {feedback}
            </Text>
          </View>
        ) : null}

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
            {dict.privacy}
          </Text>

          <TouchableOpacity
            style={[styles.row, rowDir, { borderBottomColor: colors.border }]}
            onPress={() => cycleVisibility(lastSeen, setLastSeen, dict.lastSeen)}
          >
            <View style={styles.rowTextCol}>
              <Text
                style={[
                  styles.rowTitle,
                  textAlignStyle,
                  { color: colors.textPrimary },
                ]}
              >
                {dict.lastSeen}
              </Text>
              <Text
                style={[
                  styles.rowSub,
                  textAlignStyle,
                  { color: colors.textSecondary },
                ]}
              >
                {dict.lastSeenSub}
              </Text>
            </View>
            <Text style={[styles.badge, { color: colors.primary }]}>
              {formatVisibility(lastSeen)}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.rowLast, rowDir]}
            onPress={() =>
              cycleVisibility(phoneVisibility, setPhoneVisibility, dict.phoneNumber)
            }
          >
            <View style={styles.rowTextCol}>
              <Text
                style={[
                  styles.rowTitle,
                  textAlignStyle,
                  { color: colors.textPrimary },
                ]}
              >
                {dict.phoneNumber}
              </Text>
              <Text
                style={[
                  styles.rowSub,
                  textAlignStyle,
                  { color: colors.textSecondary },
                ]}
              >
                {dict.phoneSub}
              </Text>
            </View>
            <Text style={[styles.badge, { color: colors.primary }]}>
              {formatVisibility(phoneVisibility)}
            </Text>
          </TouchableOpacity>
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
            {dict.security}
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
                {dict.twoStep}
              </Text>
              <Text
                style={[
                  styles.rowSub,
                  textAlignStyle,
                  { color: colors.textSecondary },
                ]}
              >
                {dict.twoStepSub}
              </Text>
            </View>
            <Switch
              value={twoStepEnabled}
              trackColor={switchTrackColor}
              thumbColor="#FFFFFF"
              onValueChange={(v) => {
                setTwoStepEnabled(v);
                setFeedback(v ? dict.twoStepOn : dict.twoStepOff);
              }}
            />
          </View>

          <View style={[styles.rowLast, rowDir]}>
            <View style={styles.rowTextCol}>
              <Text
                style={[
                  styles.rowTitle,
                  textAlignStyle,
                  { color: colors.textPrimary },
                ]}
              >
                {dict.passcodeLock}
              </Text>
              <Text
                style={[
                  styles.rowSub,
                  textAlignStyle,
                  { color: colors.textSecondary },
                ]}
              >
                {dict.passcodeSub}
              </Text>
            </View>
            <Switch
              value={passcodeLock}
              trackColor={switchTrackColor}
              thumbColor="#FFFFFF"
              onValueChange={(v) => {
                setPasscodeLock(v);
                setFeedback(v ? dict.passcodeOn : dict.passcodeOff);
              }}
            />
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
          <Text
            style={[
              styles.sectionTitle,
              textAlignStyle,
              { color: colors.primary },
            ]}
          >
            {dict.blockedUsers} ({activeBlockedCount})
          </Text>

          {blockedUsers.map((user, index) => (
            <View
              key={user.id}
              style={[
                index === blockedUsers.length - 1 ? styles.rowLast : styles.row,
                rowDir,
                index !== blockedUsers.length - 1 && {
                  borderBottomColor: colors.border,
                },
              ]}
            >
              <View style={styles.rowTextCol}>
                <Text
                  style={[
                    styles.rowTitle,
                    textAlignStyle,
                    { color: colors.textPrimary },
                  ]}
                >
                  {user.name}
                </Text>
                <Text
                  style={[
                    styles.rowSub,
                    textAlignStyle,
                    { color: colors.textSecondary },
                  ]}
                >
                  {user.reason}
                </Text>
              </View>

              <TouchableOpacity
                style={[
                  styles.actionChip,
                  {
                    backgroundColor: user.blocked
                      ? colors.surface
                      : colors.primary,
                    borderColor: user.blocked
                      ? colors.border
                      : colors.primary,
                  },
                ]}
                onPress={() => toggleBlockUser(user.id)}
              >
                <Text
                  style={[
                    styles.actionChipText,
                    { color: user.blocked ? colors.textPrimary : '#FFFFFF' },
                  ]}
                >
                  {user.blocked ? dict.unblock : dict.block}
                </Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        <TouchableOpacity
          style={[styles.secondaryBtn, { borderColor: colors.primary }]}
          onPress={() => navigateTo('About')}
        >
          <Text style={[styles.secondaryBtnText, { color: colors.primary }]}>
            {isRTL ? `← ${dict.continueAbout}` : `${dict.continueAbout} →`}
          </Text>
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
  banner: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  bannerText: { fontSize: 12, fontWeight: '600' },
  card: {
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
  rowSub: { fontSize: 12 },
  badge: { fontSize: 13, fontWeight: '700' },
  actionChip: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  actionChipText: { fontSize: 12, fontWeight: '700' },
  secondaryBtn: {
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  secondaryBtnText: { fontSize: 14, fontWeight: '700' },
});