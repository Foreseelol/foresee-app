import { SolanaLinearLogo } from '@/assets/images'
import { AppButton } from '@/components/app-button'
import { AppImage } from '@/components/app-image'
import AppInput from '@/components/app-input'
import { AppText } from '@/components/app-text'
import { ArrowDirectionIcon } from '@/components/icons'
import { validateSolWalletAddress } from '@/utils/common.utils'
import { formatNumber } from '@/utils/format.utils'
import React, { FC, Fragment, useMemo } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'

const ConfirmWithdraw: FC<ConfirmWithdrawProps> = ({
  withdrawAmount,
  receiverAddress,
  onChangeReceiverAddress,
  onApprove,
  onBack,
}) => {
  const isValidAddress = useMemo(() => {
    return validateSolWalletAddress(receiverAddress)
  }, [receiverAddress])

  return (
    <View style={styles.container}>
      <Pressable style={styles.backButton} onPress={onBack}>
        <ArrowDirectionIcon width={40} height={40} color="#8D8E8F" />
      </Pressable>

      <AppText style={styles.title}>Confirm</AppText>

      <View style={styles.amountSection}>
        <AppText style={styles.amountLabel}>You will receive</AppText>
        <AppText style={styles.amountValue}>{formatNumber(withdrawAmount)} USDC</AppText>
      </View>

      <View style={styles.detailsSection}>
        <View style={styles.networkRow}>
          <AppText style={styles.detailLabel}>Network</AppText>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <AppImage source={SolanaLinearLogo} style={{ width: 16, height: 16 }} />
            <AppText style={styles.detailValue}>Solana</AppText>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.addressSection}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <AppText style={styles.detailLabel}>Address</AppText>{' '}
            {receiverAddress && !isValidAddress ? (
              <AppText style={{ fontSize: 12, fontFamily: 'Rubik_400Regular', color: '#C71414' }}>
                Invalid Address
              </AppText>
            ) : (
              <Fragment />
            )}
          </View>
          <AppInput
            value={receiverAddress}
            placeholder="Input receiver wallet"
            onChangeText={(e) => onChangeReceiverAddress(e)}
            style={styles.addressInput}
          />

          <AppText
            style={{
              fontSize: 12,
              textAlign: 'center',
              lineHeight: 16,
              fontFamily: 'Rubik_400Regular',
              color: '#FFE58F',
            }}
          >
            {'Please ensure your wallet address is correct.\n After approval, the change is irreversible.'}
          </AppText>
        </View>
      </View>

      <AppButton title="Approve" onPress={onApprove} disabled={!isValidAddress || !receiverAddress} />
    </View>
  )
}

export default ConfirmWithdraw

interface ConfirmWithdrawProps {
  withdrawAmount: number
  receiverAddress: string
  onChangeReceiverAddress: (walletAddress: string) => void
  onApprove: () => void
  onBack: () => void
}

const styles = StyleSheet.create({
  container: {
    alignContent: 'center',
    gap: 30,
    position: 'relative',
  },
  backButton: {
    position: 'absolute',
    top: -10,
    left: 0,
    zIndex: 100,
  },
  title: {
    textAlign: 'center',
  },
  amountSection: {
    alignItems: 'center',
    gap: 8,
  },
  amountLabel: {
    fontSize: 12,
    fontFamily: 'Rubik_400Regular',
    color: '#8D8E8F',
  },
  amountValue: {
    fontSize: 24,
    color: '#71DB20',
  },
  detailsSection: {
    gap: 16,
    marginBottom: 20,
  },
  networkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  detailLabel: {
    fontSize: 12,
    fontFamily: 'Rubik_400Regular',
    color: '#747475',
  },
  detailValue: {
    fontSize: 12,
    fontFamily: 'Rubik_400Regular',
    color: '#C0C0C2',
  },
  divider: {
    height: 1,
    width: 'auto',
    backgroundColor: '#282829',
  },
  addressSection: {
    gap: 8,
  },
  addressInput: {
    fontSize: 12,
    fontFamily: 'Rubik_400Regular',
    color: '#C0C0C2',
  },
})
