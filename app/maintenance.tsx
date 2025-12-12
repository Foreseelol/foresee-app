import animationData from '@/assets/lottie-animation/Maintenance.json'
import { AppText } from '@/components/app-text'
import LottieView from 'lottie-react-native'
import React from 'react'
import { StyleSheet, View } from 'react-native'

export default function MaintenanceScreen() {
  return (
    <View style={styles.container}>
      <LottieView source={animationData} autoPlay loop style={styles.lottieView} resizeMode="contain" />

      <AppText style={{ fontSize: 24 }}> We’ll be right back!</AppText>

      <AppText style={styles.message}>
        {
          ' We’re doing a quick maintenance upgrade. \n Come back in a bit and follow us on socials for the latest news.'
        }
      </AppText>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    gap: 20,
  },
  lottieView: {
    width: 250,
    height: 250,
  },
  message: {
    fontFamily: 'Rubik_400Regular',
    fontSize: 14,
    color: '#C0C0C2',
    textAlign: 'center',
  },
})
