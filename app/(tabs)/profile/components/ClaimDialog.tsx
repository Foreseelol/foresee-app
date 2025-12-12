import { ForeseeLogo } from '@/assets/images'
import { AppButton } from '@/components/app-button'
import AppDialog from '@/components/app-dialog'
import { AppImage } from '@/components/app-image'
import { AppText } from '@/components/app-text'
import { PurseIcon } from '@/components/icons'
import TransactionError from '@/components/TransactionError'
import TransactionProcessing from '@/components/TransactionProcessing'
import TransactionSuccess from '@/components/TransactionSuccess'
import React, { FC } from 'react'
import { StyleSheet, View } from 'react-native'

const ClaimDialog: FC<CampaignDialogProps> = ({ isOpen, claimStatus, messageError, claimAmount, onClose, onClaim }) => {
  return (
    <AppDialog isOpen={isOpen} onClose={onClose}>
      {claimStatus === ClaimStatusEnum.Processing ? (
        <TransactionProcessing />
      ) : claimStatus === ClaimStatusEnum.Success ? (
        <TransactionSuccess />
      ) : claimStatus === ClaimStatusEnum.Error ? (
        <TransactionError messageError={messageError} />
      ) : (
        <View style={styles.container}>
          <AppImage source={ForeseeLogo} style={styles.logo} />

          <AppText style={styles.labelText}>You Won!</AppText>

          <View style={styles.receiveContainer}>
            <AppText style={styles.receiveLabel}>Recevie</AppText>

            <View style={styles.receiveAmountRow}>
              <PurseIcon width={32} height={32} />
              <AppText style={styles.receiveAmount}>${claimAmount.toFixed(2)}</AppText>
            </View>
          </View>

          <AppButton title="Claim" style={styles.button} onPress={onClaim} />
        </View>
      )}
    </AppDialog>
  )
}

export default ClaimDialog

interface CampaignDialogProps {
  isOpen: boolean
  claimStatus?: ClaimStatusEnum
  messageError?: string
  onClose: () => void
  claimAmount: number
  onClaim: () => void
}

export enum ClaimStatusEnum {
  Processing = 'Precessing',
  Success = 'Success',
  Error = 'Error',
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 18,
  },
  logo: {
    width: 46,
    height: 46,
  },

  labelText: {
    lineHeight: 20,
    fontSize: 16,
    fontFamily: 'Rubik_600SemiBold',
    color: '#FFFFFF',
  },

  receiveContainer: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    backgroundColor: '#E2EBFF',
    borderRadius: 8,
    alignItems: 'center',
    gap: 12,
    width: '100%',
  },
  receiveLabel: {
    color: '#282829',
    fontSize: 12,
    lineHeight: 16,
  },
  receiveAmountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  receiveAmount: {
    fontSize: 28,
    lineHeight: 28,
    color: '#1C46F5',
  },

  button: {
    height: 48,
  },
})
