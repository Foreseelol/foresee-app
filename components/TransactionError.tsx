import { CloseCircleImage } from '@/assets/images'
import { AppImage } from '@/components/app-image'
import { AppText } from '@/components/app-text'
import { useCustomAlert } from '@/hooks/useCustomAlert'
import * as Clipboard from 'expo-clipboard'
import React, { FC } from 'react'
import { Pressable, StyleSheet, View, ViewProps } from 'react-native'
import { CopyIcon } from './icons'

const TransactionError: FC<TransactionErrorProps> = ({ messageError, style }) => {
  const fullMessage = `An error has occurred.\n${messageError || ''}`
  const { showSuccess } = useCustomAlert()

  const handleCopyAddress = async () => {
    try {
      await Clipboard.setStringAsync(messageError || '')
      showSuccess('Copy success!')
    } catch (error) {
      console.error('❌ Failed to copy address:', error)
    }
  }

  return (
    <View style={[styles.container, style]} pointerEvents="box-none">
      <AppText style={styles.statusText}>Error</AppText>
      <View style={styles.content} pointerEvents="box-none">
        <AppImage source={CloseCircleImage} style={styles.image} />

        <AppText style={styles.messageText} numberOfLines={10} ellipsizeMode="tail">
          {fullMessage}
        </AppText>

        {messageError && (
          <View style={styles.buttonContainer}>
            <Pressable style={styles.button} onPress={handleCopyAddress}>
              <AppText style={styles.buttonText}>Copy error</AppText>
              <CopyIcon width={16} height={16} color="#ffffffc9" />
            </Pressable>
          </View>
        )}
      </View>
    </View>
  )
}

export default TransactionError

interface TransactionErrorProps extends ViewProps {
  messageError?: string
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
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
    lineHeight: 18,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: '#ffffff1a',
    borderRadius: 6,
  },
  buttonText: {
    fontSize: 12,
    fontFamily: 'Rubik_400Regular',
    color: '#ffffffc9',
  },
})
