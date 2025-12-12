import { AppButton } from '@/components/app-button'
import { AppExternalLink } from '@/components/app-external-link'
import { AppImage } from '@/components/app-image'
import { AppText } from '@/components/app-text'
import CustomAlert from '@/components/CustomAlert'
import { ArrowDirectionIcon, CopyIcon, NetworkIcon, SupportIcon, TwitterIcon } from '@/components/icons'
import { usePrivyAuth } from '@/hooks/use-privy-auth'
import { useCustomAlert } from '@/hooks/useCustomAlert'
import { useUserStore } from '@/stores/user-store'
import { ellipsify } from '@/utils/ellipsify'
import * as Clipboard from 'expo-clipboard'
import React, { FC, useMemo } from 'react'
import { Alert, Pressable, StyleSheet, View } from 'react-native'

const EditProfile: FC<EditProfileProps> = ({ onBack }) => {
  const { userProfile } = useUserStore()
  const { logout } = usePrivyAuth()
  const { alertVisible, alertConfig, hideAlert, showSuccess } = useCustomAlert()

  const solanaAddress = useMemo(() => {
    return userProfile?.walletAddresses.find((item) => item.chain === 'solana')?.address || ''
  }, [userProfile])

  const handleCopyAddress = async () => {
    try {
      await Clipboard.setStringAsync(solanaAddress)
      showSuccess('Copy success!')
    } catch (error) {
      console.error('❌ Failed to copy address:', error)
      Alert.alert('Error', 'Failed to copy address')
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
          <AppText style={styles.fieldLabel}>Solana Address</AppText>

          <View style={styles.addressRow}>
            <AppText style={styles.fieldValue}>{ellipsify(solanaAddress, 12, '...')}</AppText>
            <Pressable onPress={handleCopyAddress} style={styles.copyButton}>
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

      <AppButton variant="logout" title="Logout" onPress={logout} />

      <CustomAlert
        visible={alertVisible}
        title={alertConfig.title}
        message={alertConfig.message}
        type={alertConfig.type}
        onClose={hideAlert}
        onConfirm={alertConfig.onConfirm}
        confirmText={alertConfig.confirmText}
        cancelText={alertConfig.cancelText}
        showCancel={alertConfig.showCancel}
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
