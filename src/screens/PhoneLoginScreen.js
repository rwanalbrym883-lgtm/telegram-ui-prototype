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

const DEFAULT_COUNTRY = { name: 'Palestine', code: 'PS', dialCode: '+970' };
const SAMPLE_PHONE = '0567328855';

function validateLocalPhone(rawPhone) {
  const digitsOnly = String(rawPhone || '').replace(/\D/g, '');
  const isTenWithZero = /^0\d{9}$/.test(digitsOnly);
  const isNineWithoutZero = /^[1-9]\d{8}$/.test(digitsOnly);

  if (!isTenWithZero && !isNineWithoutZero) {
    return {
      valid: false,
      digits: digitsOnly,
      normalized: digitsOnly,
      error:
        'Enter 10 digits starting with 0 (e.g. 0598968370) or 9 digits without 0 (e.g. 567328855).',
    };
  }

  return {
    valid: true,
    digits: digitsOnly,
    normalized: isTenWithZero ? digitsOnly.slice(1) : digitsOnly,
    error: '',
  };
}

export default function PhoneLoginScreen() {
  const {
    countries = [DEFAULT_COUNTRY],
    selectedCountry = DEFAULT_COUNTRY,
    setSelectedCountry,
    phoneInput = '',
    setPhoneInput,
    setPendingPhone,
    navigateTo,
    goBack,
    theme,
  } = useApp();

  const [errorMessage, setErrorMessage] = useState('');

  const activeCountry = selectedCountry || DEFAULT_COUNTRY;
  const countryList =
    Array.isArray(countries) && countries.length > 0
      ? countries
      : [DEFAULT_COUNTRY];

  function handleCountryCycle() {
    if (typeof setSelectedCountry !== 'function') return;
    const currentIndex = countryList.findIndex(
      (c) => c.code === activeCountry.code
    );
    const nextCountry = countryList[(currentIndex + 1) % countryList.length];
    setSelectedCountry(nextCountry);
  }

  function handleUseSample() {
    setErrorMessage('');
    setPhoneInput(SAMPLE_PHONE);
  }

  function handlePhoneChange(text) {
    const digitsOnly = String(text || '').replace(/\D/g, '').slice(0, 10);
    if (errorMessage) setErrorMessage('');
    setPhoneInput(digitsOnly);
  }

  function handleContinue() {
    const result = validateLocalPhone(phoneInput);
    if (!result.valid) {
      setErrorMessage(result.error);
      return;
    }

    setErrorMessage('');
    setPendingPhone(`${activeCountry.dialCode} ${result.normalized}`);
    navigateTo('VerificationCode');
  }

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <View style={styles.topBar}>
        <TouchableOpacity onPress={goBack} style={styles.backBtn}>
          <Text style={[styles.backText, { color: theme.colors.primary }]}>
            ← Back
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.body}>
        <Text
          style={[
            styles.heading,
            {
              color: theme.colors.textPrimary,
              fontSize: theme.fontSize?.title ?? 24,
            },
          ]}
        >
          Your Phone
        </Text>
        <Text
          style={[
            styles.helper,
            {
              color: theme.colors.textSecondary,
              fontSize: theme.fontSize?.body ?? 15,
            },
          ]}
        >
          Please confirm your country code and enter your phone number.
        </Text>

        <TouchableOpacity
          style={[
            styles.countryRow,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
          ]}
          onPress={handleCountryCycle}
        >
          <Text style={[styles.countryName, { color: theme.colors.textPrimary }]}>
            {activeCountry.name} ({activeCountry.code})
          </Text>
          <Text style={[styles.dialCode, { color: theme.colors.primary }]}>
            {activeCountry.dialCode} ↻
          </Text>
        </TouchableOpacity>

        <View style={styles.phoneRow}>
          <View
            style={[
              styles.codeBox,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <Text style={[styles.codeText, { color: theme.colors.textPrimary }]}>
              {activeCountry.dialCode}
            </Text>
          </View>

          <TextInput
            value={phoneInput}
            onChangeText={handlePhoneChange}
            placeholder={SAMPLE_PHONE}
            placeholderTextColor={theme.colors.textSecondary}
            keyboardType="phone-pad"
            maxLength={10}
            style={[
              styles.phoneInput,
              {
                backgroundColor: theme.colors.surface,
                borderColor: errorMessage
                  ? theme.colors.danger
                  : theme.colors.border,
                color: theme.colors.textPrimary,
              },
            ]}
          />
        </View>

        <TouchableOpacity onPress={handleUseSample} style={styles.sampleBtn}>
          <Text style={[styles.sampleText, { color: theme.colors.primary }]}>
            Use sample number ({SAMPLE_PHONE})
          </Text>
        </TouchableOpacity>

        {errorMessage ? (
          <Text style={[styles.errorText, { color: theme.colors.danger }]}>
            {errorMessage}
          </Text>
        ) : null}
      </View>

      <TouchableOpacity
        style={[styles.nextButton, { backgroundColor: theme.colors.primary }]}
        onPress={handleContinue}
      >
        <Text style={styles.nextButtonText}>Next</Text>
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
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backBtn: {
    paddingVertical: 6,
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
    marginBottom: 24,
    lineHeight: 21,
  },
  countryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  countryName: {
    fontSize: 15,
    fontWeight: '500',
  },
  dialCode: {
    fontSize: 15,
    fontWeight: '600',
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  codeBox: {
    paddingHorizontal: 14,
    paddingVertical: 13,
    justifyContent: 'center',
    borderRadius: 12,
    borderWidth: 1,
    marginRight: 10,
  },
  codeText: {
    fontSize: 15,
    fontWeight: '600',
  },
  phoneInput: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1,
    fontSize: 15,
  },
  sampleBtn: {
    alignSelf: 'flex-start',
    marginTop: 10,
    paddingVertical: 4,
  },
  sampleText: {
    fontSize: 13,
    fontWeight: '600',
  },
  errorText: {
    marginTop: 8,
    fontSize: 13,
  },
  nextButton: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  nextButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});