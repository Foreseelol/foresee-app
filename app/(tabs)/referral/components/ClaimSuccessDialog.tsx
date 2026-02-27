import { ClaimSuccessBgImage } from '@/assets/images'
import { AppButton } from '@/components/app-button'
import { AppImage } from '@/components/app-image'
import { AppText } from '@/components/app-text'
import { useReferralStore } from '@/stores/referral-store'
import React, { FC } from 'react'
import { Modal, Pressable, StyleSheet, View } from 'react-native'
import Svg, { Defs, Stop, LinearGradient as SvgLinearGradient, Text as SvgText } from 'react-native-svg'

interface ClaimSuccessDialogProps {
  isOpen: boolean
  onClose: () => void
}

const ClaimSuccessDialog: FC<ClaimSuccessDialogProps> = ({ isOpen, onClose }) => {
  const { rewardReferralStatistic } = useReferralStore()

  return (
    <Modal visible={isOpen} transparent={true}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <View style={styles.modalContainer}>
          <Pressable style={styles.modalView}>
            <AppImage source={ClaimSuccessBgImage} style={StyleSheet.absoluteFillObject} contentFit="fill" />

            <View style={styles.textContainer}>
              <Svg height="30" width="300">
                <Defs>
                  <SvgLinearGradient id="grad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <Stop offset="0%" stopColor="#D98500" stopOpacity="1" />
                    <Stop offset="100%" stopColor="#FFE589" stopOpacity="1" />
                  </SvgLinearGradient>
                </Defs>
                <SvgText fill="url(#grad)" fontSize="25" fontWeight="bold" x="150" y="25" textAnchor="middle">
                  CONGRATULATIONS
                </SvgText>
              </Svg>
              <AppText style={styles.levelText}>{`You've unlocked Level ${2}`}</AppText>
            </View>

            <AppImage source={rewardReferralStatistic?.bonusTierRate?.tierUrl} style={styles.tierImage} />
          </Pressable>

          <AppButton title="Done" style={styles.doneButton} onPress={onClose} />
        </View>
      </Pressable>
    </Modal>
  )
}

export default ClaimSuccessDialog

const styles = StyleSheet.create({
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
    gap: 22,
  },
  modalView: {
    width: 332,
    height: 388,
    position: 'relative',
    paddingVertical: 30,
    paddingHorizontal: 42,
    alignItems: 'center',
    gap: 45,
  },
  textContainer: {
    alignItems: 'center',
    gap: 4,
  },
  levelText: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: 'Rubik_400Regular',
    color: '#DEDFE0',
  },
  tierImage: {
    width: 204,
    height: 204,
  },
  doneButton: {
    width: 130,
  },
})
