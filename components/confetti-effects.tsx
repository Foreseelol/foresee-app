import animationData from '@/assets/lottie-animation/ConfettiEffects.json'
import { useUserStore } from '@/stores/user-store'
import LottieView from 'lottie-react-native'
import React, { Fragment, useEffect } from 'react'
import { Dimensions, StyleSheet, View } from 'react-native'

const { width, height } = Dimensions.get('window')

const ConfettiEffects = () => {
  const { openConfettiEffect, setOpenConfettiEffect } = useUserStore()

  useEffect(() => {
    if (openConfettiEffect) {
      setTimeout(() => {
        setOpenConfettiEffect(false)
      }, 3000)
    }
  }, [openConfettiEffect])

  if (!openConfettiEffect) {
    return <Fragment />
  }

  return (
    <View style={styles.container} pointerEvents="none">
      <LottieView source={animationData} autoPlay loop={true} speed={1} style={styles.lottie} resizeMode="cover" />
    </View>
  )
}

export default ConfettiEffects

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: width,
    height: height,
    zIndex: 19999,
  },
  lottie: {
    width: width,
    height: height,
  },
})
