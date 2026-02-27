import { AppExternalLink } from '@/components/app-external-link'
import { AppImage } from '@/components/app-image'
import { AppText } from '@/components/app-text'
import { ArrowRightUpIcon, DollarIcon } from '@/components/icons'
import { DepositMetadata, TransactionType, UserHistoryItem, WithdrawMetadata } from '@/stores/user-store'
import { formatNumber, getTimeAgo, handleGetSolScanLink } from '@/utils/format.utils'
import React, { FC, useMemo } from 'react'
import { StyleSheet, View } from 'react-native'
import { getLogoToken } from '../../components/WalletBalance'

interface FunRowProps {
  data: UserHistoryItem
  assetPricesBySymbol: Record<string, number>
}

const FunRow: FC<FunRowProps> = ({ data, assetPricesBySymbol }) => {
  const { title, content, usdValue } = useMemo(() => {
    if (data.transactionType === TransactionType.DEPOSIT_FUNDS) {
      return {
        title: 'Deposit funds',
        content: data.metadata as DepositMetadata,
        usdValue:
          ((data.metadata as DepositMetadata).amount /
            Math.pow(10, (data.metadata as DepositMetadata).asset.decimals)) *
          (assetPricesBySymbol[(data.metadata as DepositMetadata).asset.symbol] || 0),
      }
    }

    return {
      title: 'Withdraw funds',
      content: data.metadata as WithdrawMetadata,
      usdValue:
        ((data.metadata as WithdrawMetadata).amount /
          Math.pow(10, (data.metadata as WithdrawMetadata).asset.decimals)) *
        (assetPricesBySymbol[(data.metadata as WithdrawMetadata).asset.symbol] || 0),
    }
  }, [data, assetPricesBySymbol])

  return (
    <View style={styles.container}>
      <View style={styles.leftSection}>
        <View style={styles.iconWrapper}>
          <DollarIcon width={40} height={40} />
        </View>

        <View>
          <AppText style={styles.title}>{title}</AppText>
          <View style={styles.tokenRow}>
            <AppImage source={getLogoToken(content.asset.symbol)} style={styles.tokenLogo} />
            <AppText
              style={styles.tokenAmount}
            >{`${formatNumber(content.amount / Math.pow(10, content?.asset?.decimals ?? 6), 2)} ${content.asset.symbol}`}</AppText>
          </View>
        </View>
      </View>

      <View style={styles.rightSection}>
        <View style={styles.amountBlock}>
          <AppText
            style={[
              styles.profit,
              { color: data.transactionType === TransactionType.WITHDRAW_FUNDS ? '#2F6BFF' : '#71DB20' },
            ]}
          >
            {data.transactionType === TransactionType.WITHDRAW_FUNDS ? '-' : '+'}${formatNumber(usdValue, 2)}
          </AppText>
          <AppText style={styles.time}>{getTimeAgo(data.date || '')}</AppText>
        </View>

        <AppExternalLink href={handleGetSolScanLink(data.signature)} style={styles.externalLink}>
          <ArrowRightUpIcon width={16} height={16} color="#FFFFFF80" />
        </AppExternalLink>
      </View>
    </View>
  )
}

export default FunRow

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingVertical: 15,
    borderBottomColor: '#282829',
    borderBottomWidth: 1,
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  iconWrapper: {
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#282829',
    borderRadius: 12,
  },
  title: {
    color: '#F2F3F5',
    lineHeight: 20,
  },
  tokenRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  tokenLogo: {
    width: 24,
    height: 24,
  },
  tokenAmount: {
    fontSize: 14,
    lineHeight: 16,
    color: '#747475',
  },
  rightSection: {
    gap: 10,
    alignItems: 'flex-end',
  },
  amountBlock: {
    gap: 2,
    alignItems: 'flex-end',
  },
  profit: {
    lineHeight: 20,
    color: '#71DB20',
  },
  time: {
    fontSize: 12,
    lineHeight: 14,
    color: '#FAFAFC',
    fontFamily: 'Rubik_400Regular',
  },
  externalLink: {
    padding: 6,
    backgroundColor: '#282829',
    borderRadius: 8,
  },
})
