import { AppButton } from '@/components/app-button'
import { AppExternalLink } from '@/components/app-external-link'
import { AppText } from '@/components/app-text'
import { DownloadIcon, UploadIcon, UserIcon, XIcon } from '@/components/icons'
import useFirebaseAnalytics from '@/hooks/useFirebaseAnalytics'
import { PositionSummaryTabsEnum } from '@/models/common.model'
import { userService } from '@/services/user-service'
import { useUserStore } from '@/stores/user-store'
import { formatNumber } from '@/utils/format.utils'
import { useEffect, useMemo, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import CampaignHistory from './components/CampaignHistory'
import EditProfile from './components/EditProfile'
import OpenOrdersHistory from './components/OpenOrdersHistory'
import PositionsHistory from './components/PositionsHistory'
import ProfileStatistic from './components/ProfileStatistic'
import WithdrawDialog from './components/WithdrawDialog'

export default function Profile() {
  const analytics = useFirebaseAnalytics()
  const {
    userProfile,
    setIsOpenDepositDialog,
    walletBalances,
    userStats,
    setSelectedPositionTab,
    selectedPositionTab,
  } = useUserStore()

  const [isEditPrfile, setIsEditProfile] = useState(false)
  const [isOpenWithdrawDialog, setIsOpenWithdrawDialog] = useState(false)

  const usdcBalance = useMemo(() => {
    return walletBalances?.balances?.find((item) => item.assetSymbol === 'USDC')?.totalBalance || 0
  }, [walletBalances])

  const handleGetBalance = async () => {
    await userService.fetchWalletBalances()
  }

  useEffect(() => {
    analytics.logNavigationButtonAction({ screen_name: 'profile' }, 'screen_view')
    handleGetBalance()
  }, [])

  useEffect(() => {
    userService.fetchCurrentUserStats(true)
  }, [])

  if (isEditPrfile) {
    return (
      <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 60 }}>
        <EditProfile onBack={() => setIsEditProfile(false)} />
      </View>
    )
  }

  return (
    <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 60, gap: 16 }}>
      <View style={styles.header}>
        <AppExternalLink href={`https://x.com/${userProfile?.twitterHandle}`}>
          <View style={styles.usernameSection}>
            <View style={styles.usernameWrapper}>
              <AppText style={styles.atSymbol}>@</AppText>

              <AppText style={styles.username}>{userProfile?.twitterHandle}</AppText>
            </View>
            <View style={styles.iconBadge}>
              <XIcon width={10} height={10} color="#F0F0F0" />
            </View>
          </View>
        </AppExternalLink>

        <Pressable
          onPress={() => {
            analytics.logNavigationButtonAction({ button_name: 'Edit Profile' }, 'button_click')
            setIsEditProfile(true)
          }}
        >
          <UserIcon width={32} height={32} color="#C0C0C2" />
        </Pressable>
      </View>

      <ProfileStatistic />

      <View style={styles.wrapperAction}>
        <AppButton
          title="Deposit"
          suffix={<DownloadIcon width={18} height={18} color="#FAFAFC" />}
          style={{ height: 48, flex: 1 }}
          onPress={() => {
            analytics.logNavigationButtonAction({ button_name: 'Deposit button' }, 'button_click')
            setIsOpenDepositDialog(true)
          }}
        />
        <AppButton
          variant="outline"
          title="Withdraw"
          suffix={<UploadIcon width={18} height={18} color="#1C46F5" />}
          style={{ height: 48, flex: 1 }}
          onPress={() => {
            analytics.logNavigationButtonAction({ button_name: 'Withdraw button' }, 'button_click')
            setIsOpenWithdrawDialog(true)
          }}
        />
      </View>

      <View>
        <AppText style={{ fontSize: 18, lineHeight: 24 }}>Portfolio</AppText>
        <AppText style={{ fontSize: 32, lineHeight: 38, fontFamily: 'Rubik_600SemiBold', marginBottom: 12 }}>
          ${formatNumber(userStats?.currentPortfolioValue, 2, 2)}
        </AppText>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <AppText style={{ fontSize: 16 }}>Cash Balance</AppText>
        <AppText style={{ fontSize: 18 }}>${formatNumber(usdcBalance, 2, 2)}</AppText>
      </View>

      <View style={styles.separator} />

      <View style={{ width: '100%', gap: 12 }}>
        <AppText style={{ fontSize: 18 }}>Position Summary </AppText>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          {Object.values(PositionSummaryTabsEnum).map((item, index) => (
            <Pressable
              key={index}
              style={{
                paddingVertical: 4,
                paddingHorizontal: 8,
                borderRadius: 4,
                backgroundColor: item === selectedPositionTab ? '#DEDFE0' : 'transparent',
              }}
              onPress={() => {
                analytics.logNavigationButtonAction({ button_name: `${item} tab` }, 'button_click')
                setSelectedPositionTab(item)
              }}
            >
              <AppText
                style={{
                  fontSize: 14,
                  lineHeight: 16,
                  fontFamily: 'Rubik_500Medium',
                  color: item === selectedPositionTab ? '#282829' : '#5B5B5C',
                }}
              >
                {item}
              </AppText>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={{ flex: 1 }}>
        {selectedPositionTab === PositionSummaryTabsEnum.Positions ? (
          <PositionsHistory />
        ) : selectedPositionTab === PositionSummaryTabsEnum.Campaigns ? (
          <CampaignHistory />
        ) : (
          <OpenOrdersHistory />
        )}
      </View>

      <WithdrawDialog isOpen={isOpenWithdrawDialog} onClose={() => setIsOpenWithdrawDialog(false)} />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
    alignItems: 'flex-start',
  },
  header: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  usernameSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  usernameWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  atSymbol: {
    fontSize: 14,
    fontFamily: 'Rubik_500Medium',
    color: '#747475',
  },
  username: {
    fontSize: 14,
    fontFamily: 'Rubik_500Medium',
  },
  iconBadge: {
    width: 20,
    height: 20,
    backgroundColor: '#282829',
    borderRadius: 1000,
    alignItems: 'center',
    justifyContent: 'center',
  },

  separator: {
    height: 1,
    backgroundColor: '#5B5B5C',
    width: '100%',
  },

  wrapperAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    justifyContent: 'space-between',
  },
})
