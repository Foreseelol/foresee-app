import { AppButton } from '@/components/app-button'
import { AppExternalLink } from '@/components/app-external-link'
import { AppText } from '@/components/app-text'
import { useAuth } from '@/components/auth/auth-provider'
import {
  ArrowIcon,
  DownloadIcon,
  HistoryIcon,
  RefreshBalanceIcon,
  SwapIcon,
  UploadIcon,
  UserIcon,
  XIcon,
} from '@/components/icons'
import { useAuthorization } from '@/components/solana/use-authorization'
import useFirebaseAnalytics from '@/hooks/useFirebaseAnalytics'
import { PositionSummaryTabsEnum, SupportedTokenEnum } from '@/models/common.model'
import { userService } from '@/services/user-service'
import { BalanceInterface, useUserStore } from '@/stores/user-store'
import { getConnection, retry } from '@/utils/common.utils'
import { formatNumber } from '@/utils/format.utils'
import { router, usePathname } from 'expo-router'
import { useEffect, useRef, useState } from 'react'
import { Animated, Pressable, StyleSheet, View } from 'react-native'
import CampaignHistory from './components/CampaignHistory'
import EditProfile from './components/EditProfile'
import OpenOrdersHistory from './components/OpenOrdersHistory'
import PositionsHistory from './components/PositionsHistory'
import ProfileStatistic from './components/ProfileStatistic'
import WithdrawDialog from './components/WithdrawDialog'

import { AppConstant } from '@/constants'
import { useUserData } from '@/hooks/use-user-data'
import * as splToken from '@solana/spl-token'
import * as web3 from '@solana/web3.js'
import SwapDialog from './components/SwapDialog'
import WalletBalance from './components/WalletBalance'

export default function Profile() {
  const pathname = usePathname()
  const analytics = useFirebaseAnalytics()
  const {
    assets,
    userProfile,
    setIsOpenDepositDialog,
    walletBalances,
    userStats,
    setSelectedPositionTab,
    selectedPositionTab,
    setSeekerBalance,
    isOpenSwapDialog,
    setIsOpenSwapDialog,
  } = useUserStore()
  const { refreshWalletBalancesData } = useUserData()

  const { isAuthenticated } = useAuth()
  const { accounts } = useAuthorization()

  const [isEditPrfile, setIsEditProfile] = useState(false)
  const [isOpenWithdrawDialog, setIsOpenWithdrawDialog] = useState(false)
  const [cashBalance, setCashBalance] = useState(0)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [isShowBalances, setIsShowBalance] = useState(false)

  const rotateAnim = useRef(new Animated.Value(0)).current
  const arrowRotateAnim = useRef(new Animated.Value(0)).current
  const balanceScaleAnim = useRef(new Animated.Value(0)).current
  const balanceOpacityAnim = useRef(new Animated.Value(0)).current
  const balanceHeightAnim = useRef(new Animated.Value(0)).current

  const handleCalculateCashBalance = async () => {
    if (!walletBalances?.balances) return

    let cashBalance = 0

    const usdcMintAddress = AppConstant.USDC_TOKEN_MINT

    for (const item of walletBalances?.balances) {
      // if (item.assetSymbol === SupportedTokenEnum.USDC) {
      //   cashBalance += item.totalBalance
      // } else {
      //   const amount = item.totalBalance * Math.pow(10, item.decimals)

      //   const res = await userService.convertTokenPrice(item.tokenAddress, usdcMintAddress, amount, 6)

      //   cashBalance += res
      // }
      cashBalance += item.totalBalanceValue
    }

    setCashBalance(cashBalance)
  }

  const handleRefreshBalance = async () => {
    if (isRefreshing) return

    setIsRefreshing(true)

    rotateAnim.setValue(0)
    Animated.timing(rotateAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start()

    await refreshWalletBalancesData()

    setIsRefreshing(false)
  }

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  })

  const arrowRotate = arrowRotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['180deg', '0deg'],
  })

  const balanceTranslateY = balanceScaleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-10, 0],
  })

  const toggleBalanceVisibility = () => {
    if (isShowBalances) {
      Animated.parallel([
        Animated.timing(arrowRotateAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(balanceScaleAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(balanceOpacityAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(balanceHeightAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: false,
        }),
      ]).start(() => {
        setIsShowBalance(false)
      })
    } else {
      setIsShowBalance(true)
      Animated.parallel([
        Animated.timing(arrowRotateAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.spring(balanceScaleAnim, {
          toValue: 1,
          friction: 8,
          tension: 40,
          useNativeDriver: true,
        }),
        Animated.timing(balanceOpacityAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(balanceHeightAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: false,
        }),
      ]).start()
    }
  }

  useEffect(() => {
    if (!walletBalances || walletBalances?.balances?.length === 0) return
    handleCalculateCashBalance()
  }, [walletBalances])

  const handleGetBalance = async () => {
    await userService.fetchWalletBalances(true)
  }

  const handleGetSeekerBalances = async () => {
    try {
      const addressPublickey = accounts?.[0].publicKey

      if (!addressPublickey || !assets) return

      const result = new Map<SupportedTokenEnum, BalanceInterface>()

      for (const asset of assets) {
        if (asset.tokenAddress === splToken.NATIVE_MINT.toBase58()) {
          const connection = await getConnection()
          const balance = await connection.getBalance(addressPublickey)

          result.set(asset.symbol as SupportedTokenEnum, {
            balance: balance / Math.pow(10, asset.decimals),
            decimals: asset.decimals,
          })

          continue
        }

        const mintPubKey = new web3.PublicKey(asset.tokenAddress)
        const tokenAccount = await splToken.getAssociatedTokenAddress(mintPubKey, addressPublickey)
        const connection = await getConnection()
        const ataInfo = await connection.getAccountInfo(tokenAccount)

        if (!ataInfo) {
          result.set(asset.symbol as SupportedTokenEnum, {
            balance: 0,
            decimals: asset.decimals,
          })
          continue
        }

        const tokenAmountInfo = await connection.getTokenAccountBalance(tokenAccount, 'confirmed')
        const tokenAmount = tokenAmountInfo.value.uiAmount || 0

        result.set(asset.symbol as SupportedTokenEnum, {
          balance: tokenAmount,
          decimals: asset.decimals,
        })
      }

      setSeekerBalance(result)
    } catch (error) {
      console.log('error', error)
      setSeekerBalance(new Map<SupportedTokenEnum, BalanceInterface>())
    }
  }

  const handleRetryFetch = async () => {
    retry(await refreshWalletBalancesData, 2000, 10)
  }

  useEffect(() => {
    if (!isAuthenticated || accounts?.length === 0 || !assets) return
    handleGetSeekerBalances()
  }, [isAuthenticated, accounts, assets])

  useEffect(() => {
    analytics.logNavigationButtonAction({ screen_name: 'profile' }, 'screen_view')
  }, [])

  useEffect(() => {
    if (pathname !== '/profile') return
    userService.fetchCurrentUserStats(true)
    handleGetBalance()
  }, [pathname])

  if (isEditPrfile) {
    return (
      <View style={styles.editProfileContainer}>
        <EditProfile onBack={() => setIsEditProfile(false)} />
      </View>
    )
  }

  return (
    <View style={styles.mainContainer}>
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

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Pressable onPress={() => router.push('/(tabs)/profile/history' as any)}>
            <HistoryIcon color="#C0C0C2" width={24} height={24} />
          </Pressable>
          <Pressable
            onPress={() => {
              analytics.logNavigationButtonAction({ button_name: 'Edit Profile' }, 'button_click')
              setIsEditProfile(true)
            }}
          >
            <UserIcon width={24} height={24} color="#C0C0C2" />
          </Pressable>
        </View>
      </View>

      <ProfileStatistic />

      <View style={styles.wrapperAction}>
        <AppButton
          title="Deposit"
          suffix={<DownloadIcon width={18} height={18} color="#FAFAFC" />}
          style={styles.actionButton}
          onPress={() => {
            analytics.logNavigationButtonAction({ button_name: 'Deposit button' }, 'button_click')
            setIsOpenDepositDialog(true)
          }}
        />
        <AppButton
          variant="outline"
          title="Withdraw"
          suffix={<UploadIcon width={18} height={18} color="#1C46F5" />}
          style={styles.actionButton}
          onPress={() => {
            analytics.logNavigationButtonAction({ button_name: 'Withdraw button' }, 'button_click')
            setIsOpenWithdrawDialog(true)
          }}
        />
      </View>

      <View>
        <AppText style={styles.portfolioLabel}>Portfolio</AppText>
        <AppText style={styles.portfolioValue}>${formatNumber(userStats?.currentPortfolioValue, 2, 2)}</AppText>
      </View>

      <View style={styles.cashBalanceContainer}>
        <Pressable style={styles.cashBalanceHeader} onPress={toggleBalanceVisibility}>
          <AppText style={styles.cashBalanceLabel}>Cash Balance</AppText>
          <Animated.View style={{ transform: [{ rotate: arrowRotate }] }}>
            <ArrowIcon width={14} height={10} color="#8D8E8F" />
          </Animated.View>
        </Pressable>

        <View style={styles.cashBalanceValueContainer}>
          <AppText style={styles.cashBalanceValue}>${formatNumber(cashBalance, 2, 2)}</AppText>
          <Pressable style={styles.refreshButton} onPress={handleRefreshBalance} disabled={isRefreshing}>
            <Animated.View style={{ transform: [{ rotate: spin }] }}>
              <RefreshBalanceIcon width={12} height={12} />
            </Animated.View>
          </Pressable>

          <Pressable style={styles.swapButton} onPress={() => setIsOpenSwapDialog(true, 'profile')}>
            <SwapIcon width={19} height={19} color="#FAFAFC" />
          </Pressable>
        </View>
      </View>

      {isShowBalances && (
        <Animated.View
          style={{
            opacity: balanceOpacityAnim,
            transform: [{ scaleY: balanceScaleAnim }, { translateY: balanceTranslateY }],
            overflow: 'hidden',
          }}
        >
          <WalletBalance />
        </Animated.View>
      )}

      <View style={styles.separator} />

      <View style={styles.positionSummaryContainer}>
        <AppText style={styles.positionSummaryLabel}>Position Summary </AppText>

        <View style={styles.tabsContainer}>
          {Object.values(PositionSummaryTabsEnum).map((item, index) => (
            <Pressable
              key={index}
              style={[styles.tab, item === selectedPositionTab && styles.tabActive]}
              onPress={() => {
                analytics.logNavigationButtonAction({ button_name: `${item} tab` }, 'button_click')
                setSelectedPositionTab(item)
              }}
            >
              <AppText style={[styles.tabText, item === selectedPositionTab && styles.tabTextActive]}>{item}</AppText>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.historyContainer}>
        {selectedPositionTab === PositionSummaryTabsEnum.Positions ? (
          <PositionsHistory />
        ) : selectedPositionTab === PositionSummaryTabsEnum.Campaigns ? (
          <CampaignHistory />
        ) : (
          <OpenOrdersHistory />
        )}
      </View>

      <WithdrawDialog isOpen={isOpenWithdrawDialog} onClose={() => setIsOpenWithdrawDialog(false)} />

      <SwapDialog
        isOpen={isOpenSwapDialog}
        onClose={() => setIsOpenSwapDialog(false)}
        onSwapSuccess={handleRetryFetch}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 60,
    gap: 16,
  },
  editProfileContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 60,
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
  wrapperAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    justifyContent: 'space-between',
  },
  actionButton: {
    height: 48,
    flex: 1,
  },
  portfolioLabel: {
    fontSize: 18,
    lineHeight: 24,
  },
  portfolioValue: {
    fontSize: 32,
    lineHeight: 38,
    fontFamily: 'Rubik_600SemiBold',
    marginBottom: 12,
  },
  cashBalanceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cashBalanceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cashBalanceLabel: {
    fontSize: 16,
  },
  cashBalanceValueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cashBalanceValue: {
    fontSize: 18,
  },
  refreshButton: {
    width: 24,
    height: 24,
    backgroundColor: '#424242',
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swapButton: {
    width: 24,
    height: 24,
    backgroundColor: '#1C46F5',
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  separator: {
    height: 1,
    backgroundColor: '#5B5B5C',
    width: '100%',
  },
  positionSummaryContainer: {
    width: '100%',
    gap: 12,
  },
  positionSummaryLabel: {
    fontSize: 18,
  },
  tabsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  tab: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
    backgroundColor: 'transparent',
  },
  tabActive: {
    backgroundColor: '#DEDFE0',
  },
  tabText: {
    fontSize: 14,
    lineHeight: 16,
    fontFamily: 'Rubik_500Medium',
    color: '#5B5B5C',
  },
  tabTextActive: {
    color: '#282829',
  },
  historyContainer: {
    flex: 1,
  },
})
