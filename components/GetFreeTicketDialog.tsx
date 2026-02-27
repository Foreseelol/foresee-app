import { useDownloadImage } from '@/hooks/useDownloadImage'
import { useXWebIntent } from '@/hooks/useXWebIntent'
import { GiftStageEnum } from '@/models/campaign.model'
import { campaignService } from '@/services/campaign-service'
import { useCampaignStore } from '@/stores/campaign-store'
import { useUserStore } from '@/stores/user-store'
import { router, usePathname } from 'expo-router'
import React, { Fragment, useEffect, useMemo } from 'react'
import { Pressable, StyleSheet, TouchableOpacity, View } from 'react-native'
import { Modal } from 'react-native-paper'
import { AppImage } from './app-image'
import { AppText } from './app-text'
import { CloseIcon, DownloadImageIcon, XIcon } from './icons'

const GetFreeTicketDialog = () => {
  const pathName = usePathname()
  const { shareToX } = useXWebIntent()
  const { isOpenFreeTicketDialog, setIsOpenFreeTicketDialog, userProfile } = useUserStore()
  const { giftCampaign, currentStageGift, setCurrentStageGift } = useCampaignStore()
  const { downloadImageFromUrl } = useDownloadImage()

  const currentGift = useMemo(() => giftCampaign?.[0], [giftCampaign])

  useEffect(() => {
    if (isOpenFreeTicketDialog) {
      campaignService.getGiftCampaignService()
    }
  }, [isOpenFreeTicketDialog])

  const handleClose = () => {
    setIsOpenFreeTicketDialog(false)
  }

  const handleShareToX = (sharingImageUrl: string) => {
    const textShare = `Just found @foreseelol on Seeker 👀\n\nSocial predictions + friends + free tickets to predict 🎟️\n\nSharing this so you can try it too`

    // Extract image ID from sharingImageUrl (e.g., gift_1_step_3.jpeg from the full S3 URL)
    const imageId = sharingImageUrl.split('/').pop() || ''
    const urlToShare = `https://foresee.lol?share=${imageId}&utm_source=${userProfile?.twitterHandle}&utm_medium=app&utm_campaign=seeker_giveaway`

    shareToX({
      text: textShare,
      url: urlToShare,
    })
  }

  const handleDownloadImage = async (sharingImageUrl: string) => {
    downloadImageFromUrl({
      url: sharingImageUrl,
      name: 'foresee-free-ticket.png',
    })
  }

  const handlePredictNow = () => {
    setIsOpenFreeTicketDialog(false)
    if (pathName !== '/campaign') {
      router.push('/(tabs)/campaign')
    }
  }

  const handleDoTask = async () => {
    await campaignService.getGiftCampaignService()
    setCurrentStageGift(GiftStageEnum.IN_PROGRESSING)
  }

  const renderActionButtons = (imageUrl?: string) => (
    <View style={styles.actionButtonsContainer}>
      <TouchableOpacity style={styles.actionButton} onPress={() => handleShareToX(imageUrl || '')}>
        <XIcon style={styles.actionButtonIcon} color="#F6F6F8" />
      </TouchableOpacity>

      <TouchableOpacity style={styles.actionButton} onPress={() => imageUrl && handleDownloadImage(imageUrl)}>
        <DownloadImageIcon style={styles.downloadIcon} color="#F6F6F8" />
      </TouchableOpacity>
    </View>
  )

  const renderFinishedTasksContent = () => {
    if (!currentGift) return null

    const metadata = currentGift.metadata.find((item) => item.stage === GiftStageEnum.FINISHED_TASKS)
    const buttonText =
      currentGift.user.remainingFreeTickets === 0 ? 'Free tickets claimed. Predict more' : 'Predict Now'

    return (
      <View style={styles.contentContainer}>
        <AppImage source={metadata?.imageUrl} style={styles.contentImage} />

        {renderActionButtons(metadata?.imageUrl)}

        <Pressable style={metadata?.extendMetadata?.buttonStyle} onPress={handlePredictNow}>
          <AppText style={metadata?.extendMetadata.buttonTextStyle}>{buttonText}</AppText>
        </Pressable>
      </View>
    )
  }

  const renderInProgressingContent = () => {
    if (!currentGift) return null

    const metadata = currentGift.metadata.find((item) => item.stage === GiftStageEnum.IN_PROGRESSING)

    return <AppImage source={metadata?.imageUrl} style={styles.contentImage} />
  }

  const renderDoTaskContent = () => {
    if (!currentGift) return null

    const metadata = currentGift.metadata.find((item) => item.stage === GiftStageEnum.DO_TASK)

    return (
      <View style={styles.contentContainer}>
        <AppImage source={metadata?.imageUrl} style={styles.contentImage} />

        <Pressable style={metadata?.extendMetadata?.buttonStyle} onPress={handleDoTask}>
          <AppText style={metadata?.extendMetadata?.buttonTextStyle}>{metadata?.extendMetadata?.titleButton}</AppText>
        </Pressable>
      </View>
    )
  }

  const renderContent = () => {
    if (!currentGift) return <Fragment />

    if (currentGift.user.eligibleForFreeTicket === true) {
      return renderFinishedTasksContent()
    }

    if (currentStageGift === GiftStageEnum.IN_PROGRESSING) {
      return renderInProgressingContent()
    }

    return renderDoTaskContent()
  }

  return (
    <Modal visible={isOpenFreeTicketDialog} contentContainerStyle={styles.modalContentContainer}>
      <Pressable style={styles.overlay} onPress={handleClose}>
        <View style={styles.modalContainer}>
          <Pressable style={styles.modalView}>
            <View style={styles.header}>
              <Pressable onPress={handleClose} style={styles.closeButtonContainer}>
                <CloseIcon style={styles.closeButton} />
              </Pressable>
            </View>

            {renderContent()}
          </Pressable>
        </View>
      </Pressable>
    </Modal>
  )
}

export default GetFreeTicketDialog

const styles = StyleSheet.create({
  modalContentContainer: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  modalView: {
    width: 342,
    height: 400,
    position: 'relative',
  },
  header: {
    position: 'absolute',
    top: 0,
    right: 0,
    zIndex: 100,
  },
  closeButtonContainer: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButton: {
    width: 24,
    height: 24,
    color: '#FAFAFC',
  },
  contentContainer: {
    position: 'relative',
  },
  contentImage: {
    width: 342,
    height: 400,
  },
  actionButtonsContainer: {
    gap: 10,
    position: 'absolute',
    top: 90,
    right: 10,
  },
  actionButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#0F0F1CB2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButtonIcon: {
    width: 26,
    height: 26,
  },
  downloadIcon: {
    width: 18,
    height: 18,
  },
})
