import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, Dimensions, StyleSheet, Text, TouchableOpacity, View, Modal, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import UserInfoBg from '../assets/images/userinfobg.svg';
import { getUserProfile, saveUserProfile } from '../utils/userProfileStorage';

const { width, height } = Dimensions.get('window');

export default function DateOfBirthScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const phoneNumber = (params.phoneNumber as string) || '';
  const [selectedDay, setSelectedDay] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('');
  const [selectedYear, setSelectedYear] = useState('');
  const [showDayPicker, setShowDayPicker] = useState(false);
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const [showYearPicker, setShowYearPicker] = useState(false);

  // Load existing profile data if available
  useEffect(() => {
    const loadProfile = async () => {
      if (phoneNumber) {
        const profile = await getUserProfile(phoneNumber);
        if (profile?.dateOfBirth) {
          setSelectedDay(profile.dateOfBirth.day || '');
          setSelectedMonth(profile.dateOfBirth.month || '');
          setSelectedYear(profile.dateOfBirth.year || '');
        }
      }
    };
    loadProfile();
  }, [phoneNumber]);

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 100 }, (_, i) => currentYear - i);

  // Get days in month based on selected month and year
  const getDaysInMonth = () => {
    if (!selectedMonth || !selectedYear) {
      return Array.from({ length: 31 }, (_, i) => i + 1);
    }
    
    const monthIndex = months.indexOf(selectedMonth);
    const year = parseInt(selectedYear);
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    return Array.from({ length: daysInMonth }, (_, i) => i + 1);
  };

  const days = getDaysInMonth();

  const handleContinue = async () => {
    if (!selectedDay || !selectedMonth || !selectedYear) {
      Alert.alert('Required', 'Please select your complete date of birth (day, month, and year) to continue.');
      return;
    }
    // Save date of birth
    if (phoneNumber) {
      await saveUserProfile(phoneNumber, {
        dateOfBirth: {
          day: selectedDay,
          month: selectedMonth,
          year: selectedYear,
        },
      });
    }
    router.push({ pathname: '/gender', params: { phoneNumber } });
  };

  const handleSkip = () => {
    router.push({ pathname: '/gender', params: { phoneNumber } });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.backgroundImage}>
          <UserInfoBg width={width} height={height} preserveAspectRatio="xMidYMid slice" />
        </View>

        {/* Main Content */}
        <View style={styles.contentContainer}>
          <View style={styles.content}>
            {/* Progress Indicator */}
            <View style={styles.progressContainer}>
              <View style={styles.progressDot} />
              <View style={styles.progressDotActive} />
              <View style={styles.progressDot} />
            </View>

            {/* Title Section */}
            <View style={styles.titleSection}>
              <Text style={styles.title}>When were you born?</Text>

              {/* Date Picker Input */}
              <View style={styles.dateInputContainer}>
                <View style={styles.dateInputWrapper}>
                  <TouchableOpacity
                    style={styles.dateButton}
                    onPress={() => setShowDayPicker(true)}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.dateText, !selectedDay && styles.placeholderText]}>
                      {selectedDay || 'Day'}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.dateButton}
                    onPress={() => setShowMonthPicker(true)}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.dateText, !selectedMonth && styles.placeholderText]}>
                      {selectedMonth || 'Month'}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.dateButton}
                    onPress={() => setShowYearPicker(true)}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.dateText, !selectedYear && styles.placeholderText]}>
                      {selectedYear || 'Year'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            {/* Buttons Section */}
            <View style={styles.buttonSection}>
              <TouchableOpacity
                style={[
                  styles.continueButton,
                  (!selectedDay || !selectedMonth || !selectedYear) && styles.continueButtonDisabled,
                ]}
                onPress={handleContinue}
                activeOpacity={0.85}
                disabled={!selectedDay || !selectedMonth || !selectedYear}
              >
                <Text style={styles.continueButtonText}>Continue</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.skipButton} onPress={handleSkip} activeOpacity={0.85}>
                <Text style={styles.skipButtonText}>Skip for now</Text>
              </TouchableOpacity>

              <Text style={styles.privacyText}>
                We use this only to secure your account.
              </Text>
            </View>
          </View>
        </View>

        {/* Day Picker Modal */}
        <Modal
          visible={showDayPicker}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setShowDayPicker(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Select Day</Text>
              <ScrollView style={styles.pickerScroll}>
                {days.map((day) => (
                  <TouchableOpacity
                    key={day}
                    style={styles.pickerItem}
                    onPress={() => {
                      setSelectedDay(day.toString());
                      setShowDayPicker(false);
                    }}
                  >
                    <Text style={styles.pickerItemText}>{day}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              <TouchableOpacity
                style={styles.modalCloseButton}
                onPress={() => setShowDayPicker(false)}
              >
                <Text style={styles.modalCloseText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* Month Picker Modal */}
        <Modal
          visible={showMonthPicker}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setShowMonthPicker(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Select Month</Text>
              <ScrollView style={styles.pickerScroll}>
                {months.map((month) => (
                  <TouchableOpacity
                    key={month}
                    style={styles.pickerItem}
                    onPress={() => {
                      setSelectedMonth(month);
                      setShowMonthPicker(false);
                      // Reset day if it's invalid for the new month
                      const monthIndex = months.indexOf(month);
                      const year = selectedYear ? parseInt(selectedYear) : currentYear;
                      const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
                      if (selectedDay && parseInt(selectedDay) > daysInMonth) {
                        setSelectedDay('');
                      }
                    }}
                  >
                    <Text style={styles.pickerItemText}>{month}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              <TouchableOpacity
                style={styles.modalCloseButton}
                onPress={() => setShowMonthPicker(false)}
              >
                <Text style={styles.modalCloseText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* Year Picker Modal */}
        <Modal
          visible={showYearPicker}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setShowYearPicker(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Select Year</Text>
              <ScrollView style={styles.pickerScroll}>
                {years.map((year) => (
                  <TouchableOpacity
                    key={year}
                    style={styles.pickerItem}
                    onPress={() => {
                      setSelectedYear(year.toString());
                      setShowYearPicker(false);
                      // Reset day if it's invalid for the new year (leap year)
                      if (selectedMonth && selectedDay) {
                        const monthIndex = months.indexOf(selectedMonth);
                        const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
                        if (parseInt(selectedDay) > daysInMonth) {
                          setSelectedDay('');
                        }
                      }
                    }}
                  >
                    <Text style={styles.pickerItemText}>{year}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              <TouchableOpacity
                style={styles.modalCloseButton}
                onPress={() => setShowYearPicker(false)}
              >
                <Text style={styles.modalCloseText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  container: {
    flex: 1,
    borderRadius: 48,
    overflow: 'hidden',
  },
  backgroundImage: {
    ...StyleSheet.absoluteFillObject,
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 24,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderBottomWidth: 0,
    borderColor: 'rgba(0, 0, 0, 0.1)',
    borderRadius: 32,
    zIndex: 1,
  },
  content: {
    width: 345,
    alignSelf: 'center',
    flex: 1,
    justifyContent: 'flex-start',
    gap: 20,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingVertical: 16,
  },
  progressDotActive: {
    width: 64,
    height: 8,
    backgroundColor: '#7A48EC',
    borderRadius: 46,
  },
  progressDot: {
    width: 8,
    height: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.32)',
    borderRadius: 46,
  },
  titleSection: {
    width: 345,
    gap: 16,
    marginTop: height * 0.13,
  },
  title: {
    width: 345,
    fontSize: 48,
    fontWeight: '400',
    lineHeight: 59,
    letterSpacing: -0.914286,
    textTransform: 'capitalize',
    color: '#3B82F6',
    fontFamily: 'Gilroy-SemiBold',
  },
  dateInputContainer: {
    width: 350,
    gap: 13,
  },
  dateInputWrapper: {
    width: 350,
    height: 56,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderWidth: 1,
    borderColor: '#5B6DF7',
    borderRadius: 16,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  dateButton: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 6,
  },
  dateText: {
    fontSize: 17,
    fontWeight: '400',
    lineHeight: 22,
    letterSpacing: -0.43,
    color: '#3B82F6',
    fontFamily: 'SF Pro',
    textAlign: 'center',
  },
  placeholderText: {
    color: '#A5A5A5',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 20,
    paddingBottom: 40,
    maxHeight: '70%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 20,
    color: '#3B82F6',
  },
  pickerScroll: {
    maxHeight: 300,
  },
  pickerItem: {
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  pickerItemText: {
    fontSize: 17,
    color: '#3B82F6',
    textAlign: 'center',
  },
  modalCloseButton: {
    paddingVertical: 15,
    paddingHorizontal: 20,
    marginTop: 10,
  },
  modalCloseText: {
    fontSize: 17,
    color: '#475CFF',
    textAlign: 'center',
    fontWeight: '600',
  },
  buttonSection: {
    width: 345,
    gap: 8,
    marginTop: 16 + height * 0.20,
  },
  continueButton: {
    width: 345,
    height: 56,
    backgroundColor: '#475CFF',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.1)',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.16,
    shadowRadius: 4,
    elevation: 4,
  },
  continueButtonText: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 19,
    letterSpacing: -0.914286,
    color: '#F8F6F2',
    fontFamily: 'Inter',
    textAlign: 'center',
  },
  continueButtonDisabled: {
    backgroundColor: '#CCDAFF',
    opacity: 0.6,
  },
  skipButton: {
    width: 345,
    height: 56,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
    borderWidth: 0.5,
    borderColor: 'rgba(0, 0, 0, 0.1)',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  skipButtonText: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 19,
    letterSpacing: -0.914286,
    color: 'rgba(0, 0, 0, 0.64)',
    fontFamily: 'Inter',
    textAlign: 'center',
  },
  privacyText: {
    width: 345,
    fontFamily: 'Gilroy-Medium',
    fontWeight: '400',
    fontSize: 10,
    lineHeight: 12,
    textAlign: 'center',
    color: '#000000',
  },
});
