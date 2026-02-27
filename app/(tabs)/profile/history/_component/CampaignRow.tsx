import { AppExternalLink } from '@/components/app-external-link'
import { AppImage } from '@/components/app-image'
import { AppText } from '@/components/app-text'
import { ArrowIcon, ArrowRightUpIcon } from '@/components/icons'
import { PositionSummaryTabsEnum } from '@/models/common.model'
import { CampaignMetadata, TransactionType, UserHistoryItem, useUserStore } from '@/stores/user-store'
import { formatNumber, getTimeAgo, handleGetSolScanLink } from '@/utils/format.utils'
import { router } from 'expo-router'
import React, { FC, Fragment, useMemo, useRef, useState } from 'react'
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native'

interface CampaignRowProps {
  data: UserHistoryItem
}

const CampaignRow: FC<CampaignRowProps> = ({ data }) => {
  const { setSelectedPositionTab } = useUserStore()

  const [expanded, setExpanded] = useState(false)
  const [contentHeight, setContentHeight] = useState(0)

  const animValue = useRef(new Animated.Value(0)).current
  const rotateAnim = useRef(new Animated.Value(0)).current
  const hasMeasured = useRef(false)

  const metadata = useMemo(() => {
    return data.metadata as CampaignMetadata
  }, [data])

  const subTitle = useMemo(() => {
    switch (data.transactionType) {
      case TransactionType.PURCHASE_TICKET:
        return (
          <AppText style={{ fontSize: 12, lineHeight: 16, fontFamily: 'Rubik_400Regular', color: '#A7A7A8' }}>
            Bought <AppText style={{ fontSize: 12, lineHeight: 16, color: '#2F6BFF' }}>{metadata.quantity}</AppText>{' '}
            tickets on{' '}
            <AppText
              style={{ fontSize: 12, lineHeight: 16, color: metadata.ticketOption === 'yes' ? '#71DB20' : '#2F6BFF' }}
            >
              {metadata.ticketOption === 'yes' ? 'Yes' : 'No'}
            </AppText>
          </AppText>
        )

      case TransactionType.LOST_TICKET:
        return 'Lost'

      case TransactionType.CLAIM_TICKET:
        return 'Claimed'

      default:
        return ''
    }
  }, [data, metadata])

  const handleToggle = () => {
    const toValue = expanded ? 0 : 1

    Animated.parallel([
      Animated.timing(animValue, {
        toValue,
        duration: 280,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
      Animated.timing(rotateAnim, {
        toValue,
        duration: 280,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start()

    setExpanded((prev) => !prev)
  }

  const arrowRotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  })

  const animatedHeight = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0, contentHeight],
  })

  const animatedOpacity = animValue.interpolate({
    inputRange: [0, 0.3, 1],
    outputRange: [0, 0, 1],
  })

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View style={styles.leftSection}>
          <AppImage source={metadata?.imageUrl} style={styles.avatar} />
          <View style={styles.titleBlock}>
            <AppText style={styles.titleText}>{metadata.campaignEventTitle}</AppText>
            <AppText style={styles.subtitleText}>{subTitle}</AppText>
          </View>
        </View>

        <View style={styles.rightSection}>
          <View style={styles.profitBlock}>
            <AppText
              style={[
                styles.profitText,
                {
                  color:
                    data.transactionType === TransactionType.LOST_TICKET ||
                    data.transactionType === TransactionType.PURCHASE_TICKET
                      ? '#2F6BFF'
                      : '#71DB20',
                },
              ]}
            >
              {data.transactionType === TransactionType.LOST_TICKET ||
              data.transactionType === TransactionType.PURCHASE_TICKET
                ? '-'
                : '+'}
              ${formatNumber(metadata.amountValue / Math.pow(10, metadata.asset?.decimals ?? 6), 2)}
            </AppText>
            <AppText style={styles.timeText}>{getTimeAgo(data.date || '')}</AppText>
          </View>

          <Pressable onPress={handleToggle} style={styles.arrowButton} hitSlop={8}>
            <Animated.View style={{ transform: [{ rotate: arrowRotate }] }}>
              <ArrowIcon color="#8D8E8F" width={14} height={14} />
            </Animated.View>
          </Pressable>
        </View>
      </View>
      <Animated.View style={[styles.collapseWrapper, contentHeight > 0 && { height: animatedHeight }]}>
        <Animated.View
          style={{ opacity: animatedOpacity }}
          pointerEvents={expanded ? 'auto' : 'none'}
          onLayout={(e) => {
            const h = e.nativeEvent.layout.height
            if (h > 0 && !hasMeasured.current) {
              hasMeasured.current = true
              setContentHeight(h)
            }
          }}
        >
          <View style={styles.bottomRow}>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <AppText style={styles.statLabel}>Tickets</AppText>
                <AppText style={styles.statValue}>{metadata.quantity}</AppText>
              </View>
            </View>

            <View style={styles.actionsRow}>
              {metadata?.isLive === true ? (
                <Pressable
                  style={styles.viewButton}
                  onPress={() => {
                    setSelectedPositionTab(PositionSummaryTabsEnum.Campaigns)
                    router.back()
                  }}
                >
                  <AppText style={styles.viewButtonText}>View</AppText>
                </Pressable>
              ) : (
                <Fragment />
              )}

              <AppExternalLink href={handleGetSolScanLink(data.signature)} style={styles.externalLinkButton}>
                <ArrowRightUpIcon width={16} height={16} color="#FFFFFF80" />
              </AppExternalLink>
            </View>
          </View>
        </Animated.View>
      </Animated.View>
    </View>
  )
}

export default CampaignRow

const styles = StyleSheet.create({
  container: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderColor: '#282829',
  },
  topRow: {
    flexDirection: 'row',
    gap: 16,
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    flex: 1,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 50,
  },
  titleBlock: {
    gap: 12,
    flex: 1,
  },
  titleText: {
    color: '#F2F3F5',
    lineHeight: 20,
  },
  subtitleText: {
    fontSize: 12,
    lineHeight: 16,
    color: '#F2F3F5',
    fontFamily: 'Rubik_400Regular',
  },
  rightSection: {
    gap: 10,
    alignItems: 'flex-end',
  },
  profitBlock: {
    gap: 2,
    alignItems: 'flex-end',
  },
  profitText: {
    lineHeight: 20,
    color: '#71DB20',
  },
  timeText: {
    fontSize: 12,
    lineHeight: 14,
    color: '#FAFAFC',
    fontFamily: 'Rubik_400Regular',
  },
  arrowButton: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },

  collapseWrapper: {
    overflow: 'hidden',
  },

  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 16,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 32,
  },
  statItem: {
    gap: 4,
  },
  statLabel: {
    fontSize: 12,
    lineHeight: 14,
    fontFamily: 'Rubik_400Regular',
    color: '#A7A7A8',
  },
  statValue: {
    fontSize: 12,
    lineHeight: 14,
    color: '#F2F3F5',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  viewButton: {
    backgroundColor: '#282829',
    paddingVertical: 7,
    paddingHorizontal: 15,
    borderRadius: 8,
  },
  viewButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    lineHeight: 14,
    fontFamily: 'Rubik_400Regular',
  },
  externalLinkButton: {
    padding: 6,
    backgroundColor: '#282829',
    borderRadius: 8,
  },
})
