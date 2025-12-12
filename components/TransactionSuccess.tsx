import { TickCircleImage } from '@/assets/images'
import { AppImage } from '@/components/app-image'
import { AppText } from '@/components/app-text'
import { useUserStore } from '@/stores/user-store'
import React, { useEffect } from 'react'
import { StyleSheet, View } from 'react-native'

const TransactionSuccess = () => {
  const { setOpenConfettiEffect } = useUserStore()

  useEffect(() => {
    setOpenConfettiEffect(true)
  }, [])

  return (
    <View>
      <AppText style={styles.statusText}>Success</AppText>
      <View style={styles.content}>
        <AppImage source={TickCircleImage} style={styles.image} />

        <AppText style={styles.messageText}>Successful</AppText>
      </View>
    </View>
  )
}

export default TransactionSuccess

const styles = StyleSheet.create({
  statusText: {
    color: '#2FBB08',
    textAlign: 'center',
  },
  content: {
    padding: 30,
    alignItems: 'center',
    gap: 16,
  },

  image: {
    width: 120,
    height: 120,
  },
  messageText: {
    textAlign: 'center',
    fontSize: 12,
    fontFamily: 'Rubik_400Regular',
    color: '#8C8C8C',
  },
})
