import { GiftImage } from '@/assets/images'
import { useUserStore } from '@/stores/user-store'
import { useEffect, useRef } from 'react'
import { Animated, StyleSheet, TouchableOpacity, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { AppImage } from './app-image'
import { CloseIcon } from './icons'

const AnimatedGiftBox = () => {
  const insets = useSafeAreaInsets()
  const { setIsOpenFreeTicketDialog, setIsShowingFreeTicketButton } = useUserStore()

  const floatAnim = useRef(new Animated.Value(0)).current

  useEffect(() => {
    // Float animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -10,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ]),
    ).start()
  }, [])

  return (
    <View
      style={{
        position: 'absolute',
        bottom: insets.bottom + 90,
        right: 0,
        zIndex: 50,
      }}
    >
      <View style={{ position: 'relative' }}>
        <TouchableOpacity
          style={{ marginRight: 15 }}
          onPress={() => setIsOpenFreeTicketDialog(true)}
          activeOpacity={0.8}
        >
          <Animated.View
            style={[
              styles.container,
              {
                transform: [{ translateY: floatAnim }],
              },
            ]}
          >
            <TouchableOpacity
              style={{
                width: 16,
                height: 16,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#FFFFFFCC',
                zIndex: 60,
                right: 4,
                position: 'absolute',
              }}
              onPress={() => {
                setIsShowingFreeTicketButton(false)
              }}
            >
              <CloseIcon width={12} height={12} color="#00000080" />
            </TouchableOpacity>
            <AppImage style={styles.giftImage} source={GiftImage} />
          </Animated.View>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    width: 80,
    height: 80,
  },
  giftImage: {
    width: 80,
    height: 80,
  },
})

export default AnimatedGiftBox
