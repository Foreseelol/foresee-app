import React, { FC } from 'react'

import { useKeyboard } from '@/hooks/useKeyboard'
import { LinearGradient } from 'expo-linear-gradient'
import { Modal, ModalProps, Pressable, ScrollView, StyleSheet, View } from 'react-native'
import { CloseIcon } from './icons'

const AppDialog: FC<AppDialogProps> = ({ isOpen, style, children, isShowClose = true, onClose, ...otherProps }) => {
  const { keyboardHeight } = useKeyboard()

  return (
    <Modal animationType="fade" transparent={true} visible={isOpen} onRequestClose={onClose} {...otherProps}>
      <Pressable
        style={[styles.overlay, { marginBottom: keyboardHeight > 0 ? keyboardHeight - 20 : 0 }]}
        onPress={() =>
          isShowClose
            ? onClose()
            : () => {
                return
              }
        }
      >
        <View style={styles.overlay}>
          <View style={styles.modalContainer}>
            <LinearGradient
              colors={['rgba(28, 70, 245, 0)', 'rgba(28, 70, 245, 0.3)']}
              locations={[0.5, 1]}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={{
                width: '100%',
                height: 100,
                position: 'absolute',
                left: 0,
                top: -100,
              }}
            />
            <Pressable style={[styles.modalView, style]}>
              {isShowClose && (
                <View style={styles.header}>
                  <Pressable onPress={onClose}>
                    <CloseIcon style={styles.closeButton} />
                  </Pressable>
                </View>
              )}

              <ScrollView>{children}</ScrollView>
            </Pressable>
          </View>
        </View>
      </Pressable>
    </Modal>
  )
}

export default AppDialog

interface AppDialogProps extends ModalProps {
  isOpen: boolean
  onClose: () => void
  isShowClose?: boolean
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    justifyContent: 'flex-end',
    position: 'relative',
  },
  modalView: {
    backgroundColor: '#0F0F0F',
    position: 'relative',
    paddingHorizontal: 20,
    paddingTop: 30,
    paddingBottom: 60,
  },
  header: {
    position: 'absolute',
    top: 20,
    right: 20,
    zIndex: 100,
  },

  closeButton: {
    width: 24,
    height: 24,
    color: '#FAFAFC',
  },
})
