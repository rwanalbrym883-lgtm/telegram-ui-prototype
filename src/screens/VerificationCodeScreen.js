import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';

export default function VerificationCodeScreen() {
  const {
    pendingPhone,
    demoCode = '12345',
    setIsAuthenticated,
    navigateTo,
    goBack,
    theme,
  } = useApp();

  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const colors = theme?.colors || {
    background: '#FFFFFF',
    surface: '#F4F6F8',
    primary: '#24A1DE',
    textPrimary: '#111827',
    textSecondary: '#6B7280',
    border: '#E5E7EB',
    danger: '#EF4444',
  };

  function handleUseDemoCode() {
    setError('');
    setCode(String(demoCode));
  }

  function handleVerify() {
    const cleanedCode = code.replace(/\D/g, '').trim();
    const expectedCode = String(demoCode || '').trim();

    if (cleanedCode === expectedCode) {
      setError('');
      setIsAuthenticated(true);
      navigateTo('ChatList');
    } else {
      setError(`Invalid code. Use demo code: ${expectedCode}`);
    }
  }

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <TouchableOpacity onPress={goBack} style={styles.backBtn}>
        <Text style={[styles.backText, { color: colors.primary }]}>← Back</Text>
      </TouchableOpacity>

      <View style={styles.body}>
        <Text
          style={[
            styles.heading,
            { color: colors.textPrimary, fontSize: theme?.fontSize?.title ?? 24 },
          ]}
        >
          Verification Code
        </Text>
        <Text
          style={[
            styles.helper,
            { color: colors.textSecondary, fontSize: theme?.fontSize?.body ?? 15 },
          ]}
        >
          We sent a demo code to {pendingPhone || 'your number'}.
        </Text>

        <TouchableOpacity onPress={handleUseDemoCode} style={styles.hintBtn}>
          <Text style={[styles.hint, { color: colors.primary }]}>
            Demo Code: {demoCode} (Tap to fill)
          </Text>
        </TouchableOpacity>

        <TextInput
          value={code}
          onChangeText={(val) => {
            setCode(val.replace(/\D/g, ''));
            if (error) setError('');
          }}
          placeholder="12345"
          placeholderTextColor={colors.textSecondary}
          keyboardType="number-pad"
          maxLength={6}
          style={[
            styles.codeInput,
            {
              backgroundColor: colors.surface,
              borderColor: error ? colors.danger : colors.border,
              color: colors.textPrimary,
            },
          ]}
        />

        {error ? (
          <Text style={[styles.errorText, { color: colors.danger }]}>{error}</Text>
        ) : null}
      </View>

      <TouchableOpacity
        style={[styles.verifyBtn, { backgroundColor: colors.primary }]}
        onPress={handleVerify}
      >
        <Text style={styles.verifyBtnText}>Verify & Continue</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 20,
  },
  backBtn: {
    paddingVertical: 6,
    alignSelf: 'flex-start',
  },
  backText: {
    fontSize: 16,
    fontWeight: '600',
  },
  body: {
    flex: 1,
    marginTop: 24,
  },
  heading: {
    fontWeight: '700',
    marginBottom: 8,
  },
  helper: {
    marginBottom: 8,
    lineHeight: 21,
  },
  hintBtn: {
    alignSelf: 'flex-start',
    marginBottom: 20,
    paddingVertical: 2,
  },
  hint: {
    fontSize: 14,
    fontWeight: '600',
  },
  codeInput: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 20,
    letterSpacing: 6,
    textAlign: 'center',
    fontWeight: '700',
  },
  errorText: {
    marginTop: 10,
    fontSize: 13,
  },
  verifyBtn: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  verifyBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});