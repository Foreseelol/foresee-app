import { ForeseeLogo } from '@/assets/images'
import React, { useEffect, useRef } from 'react'
import { Animated, Easing, StyleSheet } from 'react-native'
import { AppImage } from './app-image'

const LogoAnimation = () => {
  const bounceAnim = useRef(new Animated.Value(0)).current

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(bounceAnim, {
          toValue: -25,
          duration: 500,
          easing: Easing.bezier(0.8, 0, 1, 1),
          useNativeDriver: true,
        }),
        Animated.timing(bounceAnim, {
          toValue: 0,
          duration: 500,
          easing: Easing.bezier(0, 0, 0.2, 1),
          useNativeDriver: true,
        }),
      ]),
    )

    animation.start()

    return () => {
      animation.stop()
    }
  }, [bounceAnim])

  return (
    <Animated.View
      style={{
        transform: [{ translateY: bounceAnim }],
      }}
    >
      <AppImage source={ForeseeLogo} style={styles.logo} />
    </Animated.View>
  )
}

export default LogoAnimation

const styles = StyleSheet.create({
  logo: {
    width: 56,
    height: 56,
  },
})
