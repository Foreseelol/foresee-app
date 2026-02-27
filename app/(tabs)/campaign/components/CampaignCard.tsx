import { GiftImage, UsdcLogo } from '@/assets/images'
import { AppButton } from '@/components/app-button'
import AppDialog from '@/components/app-dialog'
import { AppImage } from '@/components/app-image'
import { AppText } from '@/components/app-text'
import { ChartIcon, ClockIcon, InformationIcon, YeyIcon } from '@/components/icons'
import TransactionError from '@/components/TransactionError'
import TransactionProcessing from '@/components/TransactionProcessing'
import TransactionSuccess from '@/components/TransactionSuccess'
import { AppConstant } from '@/constants'
import { useUserData } from '@/hooks/use-user-data'
import useCampaign from '@/hooks/useCampaign'
import useFirebaseAnalytics from '@/hooks/useFirebaseAnalytics'
import { CampaignCategoryEnum, EventType } from '@/models/campaign.model'
import { campaignService } from '@/services/campaign-service'
import { useCampaignStore } from '@/stores/campaign-store'
import { useUserStore } from '@/stores/user-store'
import { getCampaignOptionId, retryUntilCampaignChanged } from '@/utils/common.utils'
import { convertLargeNumber } from '@/utils/format.utils'
import { isNil } from 'lodash'
import React, { FC, Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { Animated, Pressable, StyleSheet, TouchableOpacity, View } from 'react-native'
import BuyTicket from './BuyTicket'
import FreeTicket from './FreeTicket'

const CampaignCard: FC<CampaignCardProps> = ({ selectedCategory, campaignEvent, onActiveRules }) => {
  const analytics = useFirebaseAnalytics()
  const { userProfile, setIsOpenFreeTicketDialog } = useUserStore()
  const { refreshWalletBalancesData } = useUserData()
  const [betAction, setBetAction] = useState<'yes' | 'no' | undefined>()
  const { handlePostBuyFreeTicket, handleBuyTicketTransaction } = useCampaign()
  const [actionStatus, setActionStatus] = useState<ActionStatusEnum | undefined>(undefined)
  const { currentCampaign, giftCampaign } = useCampaignStore()
  const floatAnim = useRef(new Animated.Value(0)).current

  const {
    betYesPercent,
    betNoPercent,
    betYesInfo,
    betNoInfo,
    startTime,
    currentTime,
    endTime,
    totalTicketsBetYes,
    totalTicketsBetNo,
    totalUserBetYes,
    totalUserBetNo,
  } = useMemo(() => {
    const betYesInfo =
      campaignEvent?.options.find((item) => item.value === 'yes' || item.value === true)?.userInfos || []
    const betNoInfo =
      campaignEvent?.options.find((item) => item.value === 'no' || item.value === false)?.userInfos || []

    const totalUserBetYes =
      campaignEvent?.options.find((item) => item.value === 'yes' || item.value === true)?.totalJoinedUsers || 0
    const totalUserBetNo =
      campaignEvent?.options.find((item) => item.value === 'no' || item.value === false)?.totalJoinedUsers || 0

    const totalTicketsBetYes =
      campaignEvent?.options.find((item) => item.value === 'yes' || item.value === true)?.totalTickets || 0
    const totalTicketsBetNo =
      campaignEvent?.options.find((item) => item.value === 'no' || item.value === false)?.totalTickets || 0

    const totalBet = totalTicketsBetYes + totalTicketsBetNo

    const startTime = new Date(campaignEvent?.startTime || '').getTime() || 0
    const endTime = new Date(campaignEvent?.endTime || '').getTime() || 0
    const currentTime = Date.now()

    if (totalBet === 0) {
      return {
        endTime,
        betYesPercent: 50,
        betNoPercent: 50,
        betYesInfo: [],
        betNoInfo: [],
        startTime,
        currentTime,
        totalBetInfo: [],
        totalTicketsBetYes: 0,
        totalTicketsBetNo: 0,
        totalUserBetYes: 0,
        totalUserBetNo: 0,
      }
    }

    const betYesPercent = Math.floor((totalTicketsBetYes / totalBet) * 100)
    const betNoPercent = 100 - betYesPercent

    return {
      endTime,
      betYesPercent,
      betNoPercent,
      betYesInfo,
      betNoInfo,
      startTime,
      currentTime,
      totalTicketsBetYes,
      totalTicketsBetNo,
      totalBetInfo: [...betYesInfo, ...betNoInfo],
      totalUserBetYes,
      totalUserBetNo,
    }
  }, [campaignEvent])

  const volume = useMemo(() => {
    if (campaignEvent.totalTicketsSold === 0 || !campaignEvent?.totalTicketsSold) return 0
    return convertLargeNumber(campaignEvent.totalTicketsSold * campaignEvent.ticketPrice)
  }, [campaignEvent])

  const walletAddress = useMemo(() => {
    return userProfile?.walletAddresses.find((item) => item.chain === 'solana')?.address || ''
  }, [userProfile])

  const hasEverBet = useMemo(() => {
    const betYesOptionId = campaignEvent.options.find((item) => item.value === 'yes' || item.value === true)?.id
    const betNoOptionId = campaignEvent.options.find((item) => item.value === 'no' || item.value === false)?.id

    if (campaignEvent.userContext.ticket.some((item) => item.optionId === betYesOptionId)) {
      return 'yes'
    } else if (campaignEvent.userContext.ticket.some((item) => item.optionId === betNoOptionId)) {
      return 'no'
    } else {
      return null
    }
  }, [campaignEvent])

  const handleClaimFreeTicket = async (quantity: number) => {
    setActionStatus(ActionStatusEnum.Processing)
    const analyticData = {
      campaign_id: currentCampaign?.id,
      amount: quantity * campaignEvent.ticketPrice,
      ticket_amount: campaignEvent.ticketPrice,
      event_id: campaignEvent?.id,
    }

    analytics.logCampaignAction(analyticData, 'ticket_claim_free')

    try {
      const optionId = getCampaignOptionId(betAction, campaignEvent.options)

      if (!optionId) return
      const data = {
        campaignEventId: campaignEvent.id,
        optionId,
        quantity: quantity,
      }

      const res = await handlePostBuyFreeTicket(data)

      if (res) {
        setActionStatus(ActionStatusEnum.Success)
        analytics.logCampaignAction({ ...analyticData, success: true }, 'ticket_claim_success')
        try {
          await retryUntilCampaignChanged(
            () => campaignService.getCurrentCampaignService(selectedCategory),
            campaignEvent?.id,
            AppConstant.RETRY_CAMPAIGN_DATA.delay,
            AppConstant.RETRY_CAMPAIGN_DATA.maxRetries,
          )
        } catch (retryError: any) {
          console.error('Retry failed:', retryError)
          await analytics.logCustomEvent(
            {
              messageError: retryError.message,
            },
            'retry_campaign_failed',
          )
        }
      } else {
        setActionStatus(ActionStatusEnum.Error)
        analytics.logCampaignAction(
          { ...analyticData, success: false, error_message: 'Something went wrong' },
          'ticket_claim_failure',
        )
      }
    } catch (error: any) {
      console.log('error', error)
      setActionStatus(ActionStatusEnum.Error)
      analytics.logCampaignAction(
        { ...analyticData, success: false, error_message: error.message },
        'ticket_claim_failure',
      )
    }
  }

  const handleBet = async (quantity: number) => {
    setActionStatus(ActionStatusEnum.Processing)
    const analyticData = {
      event_id: campaignEvent?.id,
      campaign_id: currentCampaign?.id,
      amount: quantity * campaignEvent.ticketPrice,
      currency: 'USDC',
      ticket_amount: campaignEvent.ticketPrice,
    }

    analytics.logCampaignAction(analyticData, 'ticket_purchase_initiated')
    try {
      const optionId = getCampaignOptionId(betAction, campaignEvent.options)

      if (!optionId) return
      const data = {
        campaignEventId: campaignEvent.id,
        optionId,
        quantity: quantity,
      }

      const res = await handleBuyTicketTransaction(walletAddress, data)

      if (res.messageError) {
        setActionStatus(ActionStatusEnum.Error)
        analytics.logCampaignAction(
          { ...analyticData, success: false, error_message: res.messageError },
          'ticket_purchase_failure',
        )
      } else {
        setActionStatus(ActionStatusEnum.Success)
        analytics.logCampaignAction({ ...analyticData, success: true }, 'ticket_purchase_success')

        try {
          await retryUntilCampaignChanged(
            () => campaignService.getCurrentCampaignService(selectedCategory),
            campaignEvent?.id,
            AppConstant.RETRY_CAMPAIGN_DATA.delay,
            AppConstant.RETRY_CAMPAIGN_DATA.maxRetries,
          )
        } catch (retryError: any) {
          console.error('Retry failed:', retryError)
          await analytics.logCustomEvent(
            {
              messageError: retryError.message,
            },
            'retry_campaign_failed',
          )
        }
        await refreshWalletBalancesData()
      }
    } catch (error: any) {
      console.log('error', error)
      setActionStatus(ActionStatusEnum.Error)
      analytics.logCampaignAction(
        { ...analyticData, success: false, error_message: error.message },
        'ticket_purchase_failure',
      )
    }
  }

  const handleClose = async () => {
    setBetAction(undefined)
    setActionStatus(undefined)
    if (actionStatus === ActionStatusEnum.Success) {
      await refreshWalletBalancesData()
    }
  }

  useEffect(() => {
    // Float animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -5,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]),
    ).start()
  }, [])

  return (
    <>
      <View style={styles.container}>
        {campaignEvent?.reward?.token ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
              <AppImage source={UsdcLogo} style={{ width: 16, height: 16 }} />

              <AppText style={{ fontSize: 14, fontFamily: 'Rubik_400Regular', color: '#A7A7A8' }}>
                {`Extra $${campaignEvent.reward.token || 0} for Winners`}
              </AppText>
            </View>

            {giftCampaign?.[0] && giftCampaign?.[0].campaignEventId === campaignEvent.id ? (
              <TouchableOpacity onPress={() => setIsOpenFreeTicketDialog(true)}>
                <Animated.View
                  style={[
                    {
                      transform: [{ translateY: floatAnim }],
                      width: 28,
                      height: 28,
                    },
                  ]}
                >
                  <AppImage style={{ width: 28, height: 28 }} source={GiftImage} />
                </Animated.View>
              </TouchableOpacity>
            ) : (
              <Fragment />
            )}
          </View>
        ) : (
          <Fragment />
        )}

        <View style={styles.headerContainer}>
          <AppText style={styles.title}>{campaignEvent?.title}</AppText>
          {/* <AppText style={styles.subtitle}>$130,000 or above</AppText> */}

          {/* Partner Image*/}
          {/* <AppImage source={campaignEvent.partnerInfo.imageUrl} style={styles.partnerImage} /> */}
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <AppText style={styles.chanceText}>{betYesPercent}% chance</AppText>
          <Pressable
            style={{ width: 24, height: 24, alignItems: 'center', justifyContent: 'center' }}
            onPress={() => {
              analytics.logNavigationButtonAction({ button_name: 'Open rules' }, 'button_click')
              onActiveRules(campaignEvent.criteria || '')
            }}
          >
            <InformationIcon width={16} height={16} color="#A7A7A8" />
          </Pressable>
        </View>

        <AppImage source={campaignEvent?.imageUrl} style={styles.image} />

        <View style={styles.progressContainer}>
          <AppText style={styles.percentageText}>{betYesPercent}%</AppText>
          <View style={styles.progressBarWrapper}>
            <View style={styles.progressBarBackground}>
              <View style={[styles.progressBarFill, { width: `${betYesPercent}%` }]} />
            </View>
          </View>
          <AppText style={styles.percentageText}>{betNoPercent}%</AppText>
        </View>

        <View style={styles.votingContainer}>
          <View style={styles.voteOption}>
            <AppButton
              variant="green"
              title="Yes"
              onPress={() => {
                analytics.logNavigationButtonAction({ button_name: 'Bet Yes Campaign' }, 'button_click')
                setBetAction('yes')
              }}
              disabled={hasEverBet === 'no' || startTime > currentTime || currentTime > endTime}
            />
            {/* {startTime > currentTime ? (
              <Fragment />
            ) : (
              <View style={styles.voteInfo}>
                <AppText
                  style={styles.votedText}
                >{`${totalTicketsBetYes} ${totalTicketsBetYes > 1 ? 'Tickets' : 'Ticket'} `}</AppText>
                <AppText style={styles.yesText}>Yes</AppText>

                {betYesInfo && betYesInfo.length > 0 ? (
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 3,
                      backgroundColor: '#3D3C3C',
                      padding: 2,
                      borderRadius: 12,
                    }}
                  >
                    <View style={styles.emptyRow}>
                      {betYesInfo.map((item, index) => (
                        <AppImage
                          key={index}
                          source={item.avatarUrl}
                          style={[styles.avatarSmall, { marginLeft: index === 0 ? 0 : -6 }]}
                        />
                      ))}
                    </View>

                    {totalUserBetYes > 3 ? (
                      <AppText
                        style={{ fontSize: 12, fontFamily: 'Rubik_400Regular', color: '#A7A7A8', lineHeight: 16 }}
                      >
                        +{totalUserBetYes - 3}
                      </AppText>
                    ) : (
                      <Fragment />
                    )}
                  </View>
                ) : (
                  <Fragment />
                )}
              </View>
            )} */}
          </View>

          <View style={styles.voteOption}>
            <AppButton
              title="No"
              onPress={() => {
                analytics.logNavigationButtonAction({ button_name: 'Bet No Campaign' }, 'button_click')
                setBetAction('no')
              }}
              disabled={hasEverBet === 'yes' || startTime > currentTime || currentTime > endTime}
            />
            {/* {startTime > currentTime ? (
              <Fragment />
            ) : (
              <View style={styles.voteInfo}>
                <AppText
                  style={styles.votedText}
                >{`${totalTicketsBetNo} ${totalTicketsBetNo > 1 ? 'Tickets' : 'Ticket'}`}</AppText>
                <AppText style={styles.noText}>No</AppText>

                {betNoInfo && betNoInfo.length > 0 ? (
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 3,
                      backgroundColor: '#3D3C3C',
                      padding: 2,
                      borderRadius: 12,
                    }}
                  >
                    <View style={styles.emptyRow}>
                      {betNoInfo.map((item, index) => (
                        <AppImage
                          key={index}
                          source={item.avatarUrl}
                          style={[styles.avatarSmall, { marginLeft: index === 0 ? 0 : -6 }]}
                        />
                      ))}
                    </View>

                    {totalUserBetNo > 3 ? (
                      <AppText
                        style={{ fontSize: 12, fontFamily: 'Rubik_400Regular', color: '#A7A7A8', lineHeight: 16 }}
                      >
                        +{totalUserBetNo - 3}
                      </AppText>
                    ) : (
                      <Fragment />
                    )}
                  </View>
                ) : (
                  <Fragment />
                )}
              </View>
            )} */}
          </View>
        </View>

        <View style={styles.footerContainer}>
          <View style={styles.participantsBadge}>
            <YeyIcon width={18} height={18} color="#A7A7A8" />
            <AppText style={styles.participantsCount}>+{totalUserBetYes + totalUserBetNo || 0}</AppText>
          </View>

          <View style={styles.metaInfo}>
            <View style={styles.metaItem}>
              <ClockIcon width={20} height={20} color="#A7A7A8" />
              <AppText style={styles.metaText}>
                {new Date(campaignEvent.endTime).getTime() < currentTime ? 'Ended' : formatDate(campaignEvent.endTime)}
              </AppText>
            </View>
            <View style={styles.metaItem}>
              <ChartIcon width={20} height={20} color="#A7A7A8" />
              <AppText style={styles.metaText}>${volume}</AppText>
            </View>
          </View>
        </View>
      </View>

      <AppDialog
        isOpen={!isNil(betAction)}
        onClose={handleClose}
        isShowClose={actionStatus !== ActionStatusEnum.Processing}
      >
        {actionStatus === ActionStatusEnum.Processing ? (
          <TransactionProcessing />
        ) : actionStatus === ActionStatusEnum.Success ? (
          <TransactionSuccess />
        ) : actionStatus === ActionStatusEnum.Error ? (
          <TransactionError />
        ) : (
          <View style={{ gap: 24 }}>
            <View style={{ alignItems: 'center', gap: 4 }}>
              <AppText
                style={{
                  fontSize: 20,
                  lineHeight: 28,
                  maxWidth: '80%',
                  textAlign: 'center',
                  fontFamily: 'Rubik_600SemiBold',
                }}
              >
                {campaignEvent?.title}
              </AppText>

              <AppText style={{ fontSize: 12, lineHeight: 16, fontFamily: 'Rubik_400Regular', color: '#A7A7A8' }}>
                You vote{' '}
                <AppText
                  style={{
                    fontSize: 12,
                    lineHeight: 16,
                    fontFamily: 'Rubik_600SemiBold',
                    color: betAction === 'yes' ? '#D2FF52' : '#1F18F2',
                  }}
                >
                  {betAction === 'yes' ? 'Yes' : 'No'}
                </AppText>{' '}
                ?
              </AppText>
            </View>
            {campaignEvent?.userContext?.remainingFreeTickets > 0 ? (
              <FreeTicket
                campaignEvent={campaignEvent}
                currentFreeTickets={campaignEvent.userContext.remainingFreeTickets}
                onApprove={(quantity) => handleClaimFreeTicket(quantity)}
              />
            ) : (
              <BuyTicket
                campaignEvent={campaignEvent}
                onApprove={(quantity) => handleBet(quantity)}
                betAction={betAction}
              />
            )}
          </View>
        )}
      </AppDialog>
    </>
  )
}

export default CampaignCard

interface CampaignCardProps {
  selectedCategory: CampaignCategoryEnum
  campaignEvent: EventType
  onActiveRules: (rules: string) => void
}

enum ActionStatusEnum {
  Processing = 'Precessing',
  Success = 'Success',
  Error = 'Error',
}

function formatDate(dateString: string) {
  const date = new Date(dateString)

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#1C1C1C',
    borderRadius: 16,
    gap: 12,
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  title: {
    fontSize: 18,
    lineHeight: 24,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: 'Rubik_400Regular',
    lineHeight: 18,
    color: '#C0C0C2',
  },
  partnerImage: {
    width: 42,
    height: 42,
    borderRadius: 1000,
  },
  chanceText: {
    fontSize: 14,
    lineHeight: 18,
    color: '#71DB20',
    fontFamily: 'Rubik_600SemiBold',
  },
  image: {
    width: '100%',
    height: 172,
  },
  progressContainer: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  percentageText: {
    fontSize: 12,
    lineHeight: 18,
    color: '#FFFFFF',
    fontFamily: 'Rubik_600SemiBold',
  },
  progressBarWrapper: {
    padding: 4,
    borderWidth: 1,
    borderColor: '#5B5B5C',
    borderRadius: 8,
    width: 'auto',
    flex: 1,
  },
  progressBarBackground: {
    height: 6,
    backgroundColor: '#1F18F2',
    borderRadius: 8,
    position: 'relative',
    overflow: 'hidden',
  },
  progressBarFill: {
    position: 'absolute',
    height: 6,
    borderBottomLeftRadius: 8,
    borderTopLeftRadius: 8,
    backgroundColor: '#D2FF52',
    top: 0,
    left: 0,
  },
  votingContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  voteOption: {
    gap: 6,
    alignItems: 'center',
    flex: 1,
  },
  voteInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  votedText: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: 'Rubik_400Regular',
    color: '#A7A7A8',
  },
  yesText: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: 'Rubik_400Regular',
    color: '#D2FF52',
  },
  noText: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: 'Rubik_400Regular',
    color: '#1F18F2',
  },
  emptyRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarSmall: {
    width: 14,
    height: 14,
    borderRadius: 1000,
    borderWidth: 1,
    borderColor: '#3D3C3C',
  },
  footerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderColor: '#424242',
    marginTop: 4,
  },
  participantsBadge: {
    flexDirection: 'row',
    gap: 4,
    alignItems: 'center',
    backgroundColor: '#282829',
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: '#5B5B5C',
    borderRadius: 34,
  },
  avatarsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarMedium: {
    width: 24,
    height: 24,
    borderRadius: 1000,
  },
  participantsCount: {
    fontSize: 12,
    lineHeight: 14,
    fontFamily: 'Rubik_500Medium',
    color: '#FFFFFF',
  },
  metaInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    lineHeight: 14,
    fontFamily: 'Rubik_500Medium',
    color: '#A7A7A8',
  },
})
