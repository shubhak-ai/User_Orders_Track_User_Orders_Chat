import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

export default function FlightBookingScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safeArea}>
      <LinearGradient
        colors={['#0E6E98', '#F6F8FA']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={styles.gradientBackground}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
            activeOpacity={0.7}
          >
            <MaterialIcons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Flight Booking</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
          {/* Service Info */}
          <View style={styles.servicePanel}>
            <View style={styles.iconContainer}>
              <MaterialIcons name="flight" size={64} color="#0E6E98" />
            </View>
            <Text style={styles.serviceTitle}>Flight Booking</Text>
            <Text style={styles.serviceDescription}>
              Book flights to your destination
            </Text>

            <View style={styles.infoCard}>
              <Text style={styles.infoTitle}>Service Details</Text>
              <Text style={styles.infoDescription}>
                This service will be available soon. We are working on bringing
                you the best experience.
              </Text>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Service:</Text>
                <Text style={styles.infoValue}>Flight Booking</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Category:</Text>
                <Text style={styles.infoValue}>Mobility & Travel</Text>
              </View>
            </View>

            {/* Coming Soon Badge */}
            <View style={styles.comingSoonBadge}>
              <MaterialIcons name="schedule" size={20} color="#FF7858" />
              <Text style={styles.comingSoonText}>Coming Soon</Text>
            </View>
          </View>
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F6F8FA',
  },
  gradientBackground: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: 'Gilroy-Bold',
    color: '#FFFFFF',
    flex: 1,
    textAlign: 'center',
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 24,
    paddingTop: 16,
  },
  servicePanel: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  serviceTitle: {
    fontSize: 28,
    fontFamily: 'Gilroy-Bold',
    color: '#1E1E1E',
    textAlign: 'center',
    marginBottom: 8,
  },
  serviceDescription: {
    fontSize: 16,
    fontFamily: 'Gilroy-Medium',
    color: '#666666',
    textAlign: 'center',
    marginBottom: 24,
  },
  infoCard: {
    backgroundColor: '#F6F8FA',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
  },
  infoTitle: {
    fontSize: 18,
    fontFamily: 'Gilroy-Bold',
    color: '#1E1E1E',
    marginBottom: 12,
  },
  infoDescription: {
    fontSize: 14,
    fontFamily: 'Gilroy-Medium',
    color: '#666666',
    lineHeight: 20,
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 14,
    fontFamily: 'Gilroy-Medium',
    color: '#666666',
  },
  infoValue: {
    fontSize: 14,
    fontFamily: 'Gilroy-Bold',
    color: '#0E6E98',
  },
  comingSoonBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF5F3',
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignSelf: 'center',
  },
  comingSoonText: {
    fontSize: 14,
    fontFamily: 'Gilroy-Bold',
    color: '#FF7858',
    marginLeft: 8,
  },
});
