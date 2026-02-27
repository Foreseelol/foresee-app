import { JupUsdLogo, SeeTokenImage, UsdcLogo } from '@/assets/images'
import { AppImage } from '@/components/app-image'
import { AppText } from '@/components/app-text'
import { SupportedTokenEnum } from '@/models/common.model'
import { useUserStore } from '@/stores/user-store'
import { truncateHash } from '@/utils/common.utils'
import { formatNumber } from '@/utils/format.utils'
import { isNil } from 'lodash'
import React, { useEffect, useMemo, useState } from 'react'
import { StyleSheet, View } from 'react-native'

const WalletBalance = () => {
  const { walletBalances } = useUserStore()

  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  const sortedBalances = useMemo(() => {
    if (!walletBalances?.balances) return []

    return [...walletBalances.balances].sort((a, b) => {
      if (a.assetSymbol === SupportedTokenEnum.JUP_USD) return -1
      if (b.assetSymbol === SupportedTokenEnum.JUP_USD) return 1
      return 0
    })
  }, [walletBalances?.balances])

  useEffect(() => {
    if (isNil(activeIndex)) return

    setTimeout(() => {
      setActiveIndex(null)
    }, 2000)
  }, [activeIndex])

  return (
    <View style={styles.container}>
      {sortedBalances.map((item, index) => (
        <View key={index} style={styles.balanceRow}>
          <View style={styles.tokenInfo}>
            <AppImage source={getLogoToken(item.assetSymbol)} style={styles.tokenIcon} />

            <View>
              <View style={styles.tokenHeader}>
                <AppText style={styles.tokenSymbol}>{item.assetSymbol}</AppText>
                {item.assetSymbol === SupportedTokenEnum.JUP_USD && (
                  <AppText style={styles.primaryAssetLabel}>Primary Asset</AppText>
                )}
              </View>
              <AppText style={styles.tokenAddress}>{truncateHash(item.tokenAddress)}</AppText>
            </View>
          </View>

          <View style={styles.balanceActions}>
            <AppText style={styles.balanceAmount}>
              {formatNumber(item.totalBalance)} <AppText style={styles.balanceSymbol}>{item.assetSymbol}</AppText>
            </AppText>
          </View>
        </View>
      ))}
    </View>
  )
}

export default WalletBalance

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#28282980',
    padding: 14,
    gap: 12,
    borderRadius: 12,
  },
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tokenInfo: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  tokenIcon: {
    width: 24,
    height: 24,
  },
  tokenHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  tokenSymbol: {
    fontSize: 12,
    lineHeight: 16,
  },
  primaryAssetLabel: {
    fontSize: 10,
    color: '#747475',
    lineHeight: 16,
    fontFamily: 'Rubik_400Regular',
  },
  tokenAddress: {
    fontSize: 12,
    lineHeight: 16,
    color: '#747475',
    fontFamily: 'Rubik_400Regular',
  },
  balanceActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  balanceAmount: {
    color: '#FAFAFC',
    fontSize: 14,
    lineHeight: 16,
  },
  balanceSymbol: {
    color: '#747475',
    fontSize: 14,
    lineHeight: 16,
  },
  swapButton: {
    position: 'relative',
  },
})

export const getLogoToken = (symbol: SupportedTokenEnum) => {
  switch (symbol) {
    case SupportedTokenEnum.USDC:
      return UsdcLogo
    case SupportedTokenEnum.JUP_USD:
      return JupUsdLogo
    case SupportedTokenEnum.SEE:
      return SeeTokenImage

    default:
      return UsdcLogo
  }
}
