import { CloseCircleImage } from '@/assets/images'
import { AppImage } from '@/components/app-image'
import { AppText } from '@/components/app-text'
import React, { FC } from 'react'
import { StyleSheet, View } from 'react-native'

const TransactionError: FC<TransactionErrorProps> = ({ messageError }) => {
  return (
    <View>
      <AppText style={styles.statusText}>Error</AppText>
      <View style={styles.content}>
        <AppImage source={CloseCircleImage} style={styles.image} />

        <AppText style={styles.messageText}>{`An error has occurred.\n ${messageError || ''}`}</AppText>
      </View>
    </View>
  )
}

export default TransactionError

interface TransactionErrorProps {
  messageError?: string
}

const styles = StyleSheet.create({
  statusText: {
    color: '#C71414',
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
