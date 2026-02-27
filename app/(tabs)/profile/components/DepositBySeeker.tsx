import { AppButton } from '@/components/app-button'
import { AppImage } from '@/components/app-image'
import { AppText } from '@/components/app-text'
import { useAuth } from '@/components/auth/auth-provider'
import { useAuthorization } from '@/components/solana/use-authorization'
import { useMobileWallet } from '@/components/solana/use-mobile-wallet'
import TransactionError from '@/components/TransactionError'
import TransactionProcessing from '@/components/TransactionProcessing'
import TransactionSuccess from '@/components/TransactionSuccess'
import useConnectSeeker from '@/hooks/useConnectSeeker'
import { SupportedTokenEnum } from '@/models/common.model'
import { userService } from '@/services/user-service'
import { useUserStore } from '@/stores/user-store'
import { formatNumber } from '@/utils/format.utils'
import { PublicKey } from '@solana/web3.js'
import React, { FC, Fragment, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import ActionBalance from './ActionBalance'
import AmountInput from './AmountInput'
import { getLogoToken } from './WalletBalance'

interface DepositBySeekerProps {
  selectedTokenDeposit: SupportedTokenEnum
}

const DepositBySeeker: FC<DepositBySeekerProps> = ({ selectedTokenDeposit }) => {
  const { accounts } = useAuthorization()
  const { isAuthenticated } = useAuth()
  const { signAndSendTransaction } = useMobileWallet()
  const { seekerBalance, userProfile, assets } = useUserStore()
  const { handleConnectWallet } = useConnectSeeker()

  const [depositAmount, setDepositAmount] = useState(0)
  const [depositStatus, setDepositStatus] = useState(StatusEnum.ENTRY_DATA)

  const handleDeposit = async () => {
    setDepositStatus(StatusEnum.PROCESSING)
    try {
      if (!accounts || !userProfile?.walletAddresses[0].address || !assets) return
      const fromAddress = accounts[0].publicKey
      const toAddress = new PublicKey(userProfile?.walletAddresses[0].address)
      const transaction = await userService.createTransferTransaction(
        fromAddress,
        toAddress,
        selectedTokenDeposit,
        depositAmount,
        assets,
      )

      if (transaction) {
        const res = await signAndSendTransaction(transaction)
        if (res) {
          setDepositStatus(StatusEnum.SUCCESS)
        } else {
          setDepositStatus(StatusEnum.ERROR)
        }
      } else {
        setDepositStatus(StatusEnum.ERROR)
      }
    } catch (error) {
      console.log('error', error)
      setDepositStatus(StatusEnum.ERROR)
    }
  }

  if (!isAuthenticated || !userProfile?.linkedWallet?.walletAddress) {
    return (
      <View style={{ alignItems: 'center', gap: 32 }}>
        <AppText>Deposit</AppText>

        <AppButton title="Connect Wallet" onPress={handleConnectWallet}></AppButton>
      </View>
    )
  }

  return depositStatus === StatusEnum.ENTRY_DATA ? (
    <View style={{ alignItems: 'center', gap: 32 }}>
      <View style={styles.headerSection}>
        <AppText style={styles.headerTitle}>Deposit</AppText>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
          <AppText
            style={styles.balanceText}
          >{`Wallet Balance: $${seekerBalance ? formatNumber(seekerBalance.get(selectedTokenDeposit)?.balance || 0) : 0}`}</AppText>
          <AppImage source={getLogoToken(selectedTokenDeposit)} style={{ width: 14, height: 14 }} />
        </View>
      </View>

      <View style={{ gap: 12, alignItems: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <AmountInput
            value={depositAmount}
            onChangeValue={(value) => setDepositAmount(Number(value))}
            autoFocus={true}
          />
          <AppText
            style={{
              color: '#FFFFFF',
              fontSize: 40,
              textAlign: 'center',
              fontFamily: 'Rubik_700Bold',
              lineHeight: 48,
            }}
          >
            {selectedTokenDeposit}
          </AppText>
        </View>
        {!seekerBalance ||
        seekerBalance.get(selectedTokenDeposit)?.balance === 0 ||
        depositAmount > (seekerBalance.get(selectedTokenDeposit)?.balance || 0) ? (
          <AppText style={{ fontSize: 12, fontFamily: 'Rubik_400Regular', color: '#C71414' }}>
            Insufficient balance
          </AppText>
        ) : userProfile.walletAddresses[0].address &&
          accounts &&
          accounts[0].publicKey.toString() !== userProfile.linkedWallet.walletAddress ? (
          <AppText style={{ fontSize: 12, fontFamily: 'Rubik_400Regular', color: '#C71414', textAlign: 'center' }}>
            The Seeker Wallet isn’t the one linked to your account.
          </AppText>
        ) : (
          <Fragment />
        )}
      </View>

      <ActionBalance
        token={selectedTokenDeposit}
        balance={seekerBalance?.get(selectedTokenDeposit)?.balance || 0}
        onAction={(value) => setDepositAmount(value)}
      />

      <AppButton
        disabled={
          !seekerBalance ||
          depositAmount <= 0 ||
          depositAmount > (seekerBalance.get(selectedTokenDeposit)?.balance || 0)
        }
        title={'Continue'}
        onPress={handleDeposit}
      />
    </View>
  ) : depositStatus === StatusEnum.PROCESSING ? (
    <TransactionProcessing />
  ) : depositStatus === StatusEnum.SUCCESS ? (
    <TransactionSuccess />
  ) : (
    <TransactionError />
  )
}

export default DepositBySeeker

export enum StatusEnum {
  ENTRY_DATA = 'ENTRY_DATA',
  PROCESSING = 'PROCESSING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}

const styles = StyleSheet.create({
  headerSection: {
    alignItems: 'center',
    gap: 4,
  },
  headerTitle: {
    fontSize: 16,
    fontFamily: 'Rubik_600SemiBold',
  },
  balanceText: {
    fontSize: 12,
    fontFamily: 'Rubik_400Regular',
    color: '#A7A7A8',
  },
})
