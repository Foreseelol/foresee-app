import { IcoImage } from '@/assets/images'
import { useCountdownByTimestamp } from '@/hooks/useCountdown'
import React, { FC, useEffect, useMemo, useRef, useState } from 'react'
import { Animated, Linking, Pressable, StyleSheet, TouchableOpacity, View } from 'react-native'
import { Modal } from 'react-native-paper'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { AppImage } from './app-image'
import { AppText } from './app-text'
import { CloseIcon } from './icons'

const START_TIME = '2026-02-06T09:00:00Z'
const END_TIME = '2026-02-09T09:00:00Z'

interface IcoComingButtonProps {
  bannerIco: string
}

const IcoComingButton: FC<IcoComingButtonProps> = ({ bannerIco }) => {
  const insets = useSafeAreaInsets()

  const floatAnim = useRef(new Animated.Value(0)).current

  const [isShowBox, setIsShowBox] = useState(true)
  const [isOpenDialog, setIsOpenDialog] = useState(false)

  const startTimestamp = new Date(START_TIME).getTime() / 1000
  const endTimestamp = new Date(END_TIME).getTime() / 1000
  const currentTime = new Date().getTime() / 1000

  const timeRemain =
    useCountdownByTimestamp(currentTime < startTimestamp ? startTimestamp : endTimestamp, () => {
      return
    }) || 0

  const isBeforeStart = currentTime < startTimestamp

  const time = useMemo(() => {
    const days = Math.floor(timeRemain / (24 * 3600)) || 0
    const hours = Math.floor((timeRemain % (24 * 3600)) / 3600) || 0
    const minutes = Math.floor((timeRemain % 3600) / 60) || 0
    const seconds = Math.floor(timeRemain % 60) || 0

    const totalHours = days * 24 + hours

    return `${totalHours.toString().padStart(2, '0')}h ${minutes.toString().padStart(2, '0')}m ${seconds.toString().padStart(2, '0')}s`
  }, [timeRemain])

  const handleClickJoinNow = async () => {
    const dappUrl = 'solanadappstore://details?id=com.sagapad.app'
    await Linking.openURL(dappUrl)
  }

  useEffect(() => {
    if (isOpenDialog) return
    const animation = Animated.loop(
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
    )
    animation.start()

    return () => animation.stop()
  }, [isOpenDialog, floatAnim])

  return currentTime < endTimestamp ? (
    <>
      {isShowBox && !isOpenDialog ? (
        <View style={[styles.floatingContainer, { bottom: insets.bottom + 90 }]}>
          <View style={styles.floatingWrapper}>
            <TouchableOpacity style={styles.floatingButton} activeOpacity={0.8} onPress={() => setIsOpenDialog(true)}>
              <Animated.View
                style={[
                  styles.animatedContainer,
                  {
                    transform: [{ translateY: floatAnim }],
                  },
                ]}
              >
                <TouchableOpacity style={styles.closeButtonSmall} onPress={() => setIsShowBox(false)}>
                  <CloseIcon width={16} height={16} color="#FAFAFC" />
                </TouchableOpacity>

                <AppImage source={IcoImage} style={styles.icoImage} />

                <AppText style={[styles.timeLabel, isBeforeStart ? styles.timeLabelStart : styles.timeLabelEnd]}>
                  {`${isBeforeStart ? 'Start' : 'End in'}: ${time}`}
                </AppText>
              </Animated.View>
            </TouchableOpacity>
          </View>
        </View>
      ) : null}

      <Modal visible={isOpenDialog} contentContainerStyle={styles.modalContentContainer}>
        <Pressable style={styles.overlay} onPress={() => setIsOpenDialog(false)}>
          <View style={styles.modalContainer}>
            <Pressable style={styles.modalView}>
              <View style={styles.header}>
                <Pressable onPress={() => setIsOpenDialog(false)} style={styles.closeButtonContainer}>
                  <CloseIcon style={styles.closeButton} />
                </Pressable>
              </View>

              <AppImage
                source={bannerIco}
                style={[StyleSheet.absoluteFillObject, styles.bannerImage]}
                contentFit="fill"
              />

              <Pressable onPress={handleClickJoinNow} style={styles.joinButton}>
                <AppText style={styles.joinButtonText}>Join now</AppText>
              </Pressable>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </>
  ) : null
}

export default IcoComingButton

const styles = StyleSheet.create({
  floatingContainer: {
    position: 'absolute',
    left: -5,
    zIndex: 50,
  },
  floatingWrapper: {
    position: 'relative',
  },
  floatingButton: {
    width: 119,
    height: 82,
    alignItems: 'center',
  },
  animatedContainer: {
    position: 'relative',
    width: 80,
    height: 80,
  },
  closeButtonSmall: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#424242',
    zIndex: 60,
    right: -12,
    top: 8,
    position: 'absolute',
  },
  icoImage: {
    width: 99,
    height: 62,
  },
  timeLabel: {
    fontSize: 10,
    lineHeight: 13,
    fontFamily: 'Rubik_500Medium',
    backgroundColor: '#1C46F5',
    textAlign: 'center',
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: -15,
  },
  timeLabelStart: {
    width: 106,
  },
  timeLabelEnd: {
    width: 112,
  },
  modalContentContainer: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  modalView: {
    width: 342,
    height: 376,
    position: 'relative',
    borderRadius: 8,
  },
  header: {
    position: 'absolute',
    top: 0,
    right: 0,
    zIndex: 100,
  },
  closeButtonContainer: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButton: {
    width: 24,
    height: 24,
    color: '#FAFAFC',
  },
  bannerImage: {
    borderRadius: 10,
  },
  joinButton: {
    backgroundColor: '#FFFFFF',
    width: 90,
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderRadius: 10,
    position: 'absolute',
    left: 20,
    bottom: 80,
  },
  joinButtonText: {
    color: '#1C46F5',
    fontFamily: 'Rubik_600SemiBold',
  },
})
