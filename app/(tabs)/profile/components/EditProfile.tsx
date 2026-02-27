import { AppButton } from '@/components/app-button'
import { AppExternalLink } from '@/components/app-external-link'
import { AppImage } from '@/components/app-image'
import { AppText } from '@/components/app-text'
import {
  ArrowDirectionIcon,
  CopyIcon,
  LinkIcon,
  NetworkIcon,
  SupportIcon,
  TwitterIcon,
  UnlinkIcon,
} from '@/components/icons'
import { useMobileWallet } from '@/components/solana/use-mobile-wallet'
import { usePrivyAuth } from '@/hooks/use-privy-auth'
import useConnectSeeker from '@/hooks/useConnectSeeker'
import { useCustomAlert } from '@/hooks/useCustomAlert'
import { GiftStageEnum } from '@/models/campaign.model'
import { userService } from '@/services/user-service'
import { useCampaignStore } from '@/stores/campaign-store'
import { useUserStore } from '@/stores/user-store'
import { ellipsify } from '@/utils/ellipsify'
import * as Clipboard from 'expo-clipboard'
import React, { FC, useMemo } from 'react'
import { Alert, Pressable, StyleSheet, View } from 'react-native'

const EditProfile: FC<EditProfileProps> = ({ onBack }) => {
  const { userProfile } = useUserStore()
  const { logout } = usePrivyAuth()
  const { disconnect } = useMobileWallet()
  const { handleConnectWallet } = useConnectSeeker()
  const { showSuccess } = useCustomAlert()
  const { setCurrentStageGift } = useCampaignStore()

  const solanaAddress = useMemo(() => {
    return userProfile?.walletAddresses.find((item) => item.chain === 'solana')?.address || ''
  }, [userProfile])

  const handleCopyAddress = async (address: string) => {
    try {
      await Clipboard.setStringAsync(address)
      showSuccess('Copy success!')
    } catch (error) {
      console.error('❌ Failed to copy address:', error)
      Alert.alert('Error', 'Failed to copy address')
    }
  }

  const handleUnlinkWallet = async () => {
    const res = await userService.postUnLinkWalletService()

    if (res) {
      await userService.fetchCurrentUser(true)
      disconnect()
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={onBack}>
          <ArrowDirectionIcon width={40} height={40} color="#8D8E8F" />
        </Pressable>

        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.profileSection}>
        <AppImage
          source={`https://unavatar.io/x/${userProfile?.twitterHandle}` || userProfile?.avatarUrl}
          style={styles.avatar}
        />
        <AppText style={styles.displayName}>{userProfile?.displayName}</AppText>
      </View>

      <View style={styles.divider} />

      <View style={styles.section}>
        <View style={styles.fieldGroup}>
          <AppText style={styles.fieldLabel}>Linked accounts (X)</AppText>
          <AppExternalLink href={`https://x.com/${userProfile?.twitterHandle}`}>
            <AppText style={styles.fieldValue}>{`X (Twitter) @${userProfile?.twitterHandle}`}</AppText>
          </AppExternalLink>
        </View>

        <View style={styles.fieldGroup}>
          <AppText style={styles.fieldLabel}>Seeker Wallet</AppText>

          {userProfile?.linkedWallet?.walletAddress ? (
            <View style={styles.addressRow}>
              <AppText style={styles.fieldValue}>
                {ellipsify(userProfile?.linkedWallet?.walletAddress, 12, '...')}
              </AppText>
              <Pressable
                onPress={() => handleCopyAddress(userProfile?.linkedWallet?.walletAddress)}
                style={styles.copyButton}
              >
                <CopyIcon width={24} height={24} color={'#FAFAFC'} />
              </Pressable>

              <Pressable style={styles.copyButton} onPress={handleUnlinkWallet}>
                <UnlinkIcon width={24} height={24} color={'#FAFAFC'} />
              </Pressable>
            </View>
          ) : (
            <Pressable style={styles.addressRow} onPress={handleConnectWallet}>
              <LinkIcon width={20} height={20} color={'#53B1FD'} />
              <AppText style={{ fontSize: 14, fontFamily: 'Rubik_400Regular', color: '#53B1FD' }}>Connect</AppText>
            </Pressable>
          )}
        </View>

        <View style={styles.fieldGroup}>
          <AppText style={styles.fieldLabel}>Foresee Wallet</AppText>

          <View style={styles.addressRow}>
            <AppText style={styles.fieldValue}>{ellipsify(solanaAddress, 12, '...')}</AppText>
            <Pressable onPress={() => handleCopyAddress(solanaAddress)} style={styles.copyButton}>
              <CopyIcon width={24} height={24} color={'#FAFAFC'} />
            </Pressable>
          </View>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.section}>
        <View style={styles.settingsRow}>
          <AppText style={styles.fieldLabel}>Support</AppText>

          <AppExternalLink href={'https://t.me/foresee_lol'}>
            <SupportIcon width={24} height={24} color="#8D8E8F" />
          </AppExternalLink>
        </View>

        <View style={styles.settingsRow}>
          <AppText style={styles.fieldLabel}>Socials</AppText>

          <View style={styles.socialIcons}>
            <AppExternalLink href={'https://foresee.lol/ '}>
              <NetworkIcon width={24} height={24} color="#8D8E8F" />
            </AppExternalLink>

            <AppExternalLink href={'https://x.com/foreseelol'}>
              <TwitterIcon width={24} height={24} color="#8D8E8F" />
            </AppExternalLink>

            {/* <AppExternalLink href={'/'}>
              <DiscordIcon width={24} height={24} color="#8D8E8F" />
            </AppExternalLink> */}
          </View>
        </View>
      </View>

      <AppButton
        variant="logout"
        title="Logout"
        onPress={() => {
          logout()
          setCurrentStageGift(GiftStageEnum.DO_TASK)
        }}
      />
    </View>
  )
}

export default EditProfile

interface EditProfileProps {
  onBack: () => void
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 35,
    width: '100%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  headerSpacer: {
    width: 32,
    height: 32,
  },
  profileSection: {
    alignItems: 'center',
    gap: 16,
  },
  avatar: {
    width: 70,
    height: 70,
    borderRadius: 1000,
  },
  displayName: {
    textAlign: 'center',
    fontSize: 20,
  },
  divider: {
    height: 2,
    backgroundColor: '#282829',
    width: '100%',
  },
  section: {
    gap: 20,
    width: '100%',
  },
  fieldGroup: {
    gap: 8,
  },
  fieldLabel: {
    fontSize: 14,
    fontFamily: 'Rubik_500Medium',
  },
  fieldValue: {
    fontSize: 14,
    fontFamily: 'Rubik_400Regular',
    color: '#5B5B5C',
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  copyButton: {
    padding: 4,
  },
  copyFeedback: {
    fontSize: 12,
    color: '#4CAF50',
    fontFamily: 'Rubik_400Regular',
    marginTop: 4,
  },
  settingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  socialIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
})
