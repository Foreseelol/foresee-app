import { SolanaLinearLogo } from '@/assets/images'
import AppDialog from '@/components/app-dialog'
import { AppImage } from '@/components/app-image'
import { AppQrCode } from '@/components/app-qr-code'
import { AppText } from '@/components/app-text'
import { CopyIcon, SolanaIcon } from '@/components/icons'
import { useUserData } from '@/hooks/use-user-data'
import { useCustomAlert } from '@/hooks/useCustomAlert'
import useFirebaseAnalytics from '@/hooks/useFirebaseAnalytics'
import { SupportedTokenEnum } from '@/models/common.model'
import { userService } from '@/services/user-service'
import { useUserStore } from '@/stores/user-store'
import * as Clipboard from 'expo-clipboard'
import React, { FC, useEffect, useMemo, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import DepositBySeeker from './DepositBySeeker'
import SelectToken from './SelectToken'
import { getLogoToken } from './WalletBalance'

const DepositDialog: FC<DepositDialogProps> = ({ isOpen, onClose }) => {
  const analytics = useFirebaseAnalytics()

  const [isDepositToken, setIsDepositToken] = useState(false)
  const { userProfile } = useUserStore()
  const { refreshWalletBalancesData } = useUserData()
  const { showSuccess } = useCustomAlert()

  const [isDepositBySeeker, setIsDepositBySeeker] = useState(false)
  const [selectedToken, setSelectedToken] = useState<SupportedTokenEnum | undefined>(undefined)

  const walletAddress = useMemo(() => {
    return userProfile?.walletAddresses.find((item) => item.chain === 'solana')?.address || ''
  }, [userProfile])

  const handleCopyAddress = async () => {
    try {
      await Clipboard.setStringAsync(walletAddress)
      showSuccess('Copy success!')

      console.log('✅ Address copied to clipboard:', walletAddress)
    } catch (error) {
      console.error('❌ Failed to copy address:', error)
    }
  }

  const handleClose = async () => {
    setIsDepositToken(false)
    onClose()
    refreshWalletBalancesData()
    userService.fetchCurrentUserStats(true)
    setIsDepositBySeeker(false)
    setSelectedToken(undefined)
  }

  useEffect(() => {
    if (isDepositToken && isOpen) {
      analytics.logUserProfileAction({ currency: 'USDC' }, 'profile_deposit_initiated')
    }
  }, [isDepositToken, isOpen])

  return (
    <>
      <AppDialog isOpen={isOpen} onClose={handleClose}>
        {!selectedToken ? (
          <SelectToken onSelectedToken={(value) => setSelectedToken(value)} action="deposit" />
        ) : (
          <>
            {isDepositBySeeker ? (
              <DepositBySeeker selectedTokenDeposit={selectedToken} />
            ) : (
              <View style={styles.depositTokenContainer}>
                <AppImage source={SolanaLinearLogo} style={styles.solanaLogo} />

                <View style={styles.addressSection}>
                  <AppText>Your Solana Address</AppText>
                  <View style={styles.descriptionWrapper}>
                    <View style={styles.usdcRow}>
                      <AppText style={styles.description}>Deposit</AppText>
                      <AppImage source={getLogoToken(selectedToken)} style={styles.usdcLogo} />
                      <AppText style={styles.description}>{selectedToken}</AppText>
                      <AppText style={styles.description}>
                        <AppText style={{ color: '#FFE58F', fontSize: 12, fontFamily: 'Rubik_600SemiBold' }}>
                          ONLY
                        </AppText>{' '}
                        to add to your cash balance
                      </AppText>
                    </View>
                  </View>
                </View>

                <AppQrCode value={walletAddress} />

                <AppText style={styles.walletAddress}>
                  {walletAddress}
                  <Pressable onPress={handleCopyAddress}>
                    <CopyIcon width={24} height={24} color={'#747475'} />
                  </Pressable>
                </AppText>

                <AppText style={{ fontSize: 12, fontFamily: 'Rubik_400Regular', color: '#A7A7A8', lineHeight: 16 }}>
                  Or
                </AppText>

                <Pressable
                  style={({ pressed }) => [styles.copyButton, pressed && styles.copyButtonPressed]}
                  onPress={() => {
                    setIsDepositBySeeker(true)
                  }}
                >
                  <AppText style={styles.copyButtonText}>Deposit from Seeker</AppText>

                  <SolanaIcon style={{ width: 15, height: 13 }} />
                </Pressable>
              </View>
            )}
          </>
        )}
      </AppDialog>
    </>
  )
}

export default DepositDialog

interface DepositDialogProps {
  isOpen: boolean
  onClose: () => void
}

const styles = StyleSheet.create({
  // Deposit Token Screen
  depositTokenContainer: {
    alignItems: 'center',
    gap: 24,
  },
  solanaLogo: {
    width: 40,
    height: 40,
  },
  addressSection: {
    alignItems: 'center',
    gap: 8,
  },
  descriptionWrapper: {
    alignItems: 'center',
  },
  description: {
    fontSize: 12,
    color: '#A7A7A8',
    fontFamily: 'Rubik_400Regular',
    lineHeight: 16,
  },
  usdcRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  usdcLogo: {
    width: 14,
    height: 14,
  },
  walletAddress: {
    color: '#747475',
    fontFamily: 'Rubik_500Medium',
    maxWidth: '80%',
    textAlign: 'center',
    flexDirection: 'row',
  },
  copyButton: {
    backgroundColor: '#282829',
    borderRadius: 12,
    height: 48,
    width: 230,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  copyButtonPressed: {
    opacity: 0.8,
  },
  copyButtonText: {
    fontFamily: 'Rubik_500Medium',
  },

  // Deposit Options Screen
  depositOptionsContainer: {
    gap: 18,
  },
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
  cryptoOption: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#8D8E8F',
    backgroundColor: '#282829',
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cryptoOptionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cryptoTitle: {
    fontSize: 16,
    fontFamily: 'Rubik_600SemiBold',
    color: '#FFFFFF',
  },
  cryptoDescription: {
    fontSize: 12,
    fontFamily: 'Rubik_400Regular',
    color: '#A7A7A8',
  },
})
