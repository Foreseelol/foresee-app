import { AppImage } from '@/components/app-image'
import { useReferralStore } from '@/stores/referral-store'
import React, { FC } from 'react'
import { Pressable, StyleSheet } from 'react-native'

interface BannerProps {
  onPressBanner: () => void
}

const Banner: FC<BannerProps> = ({ onPressBanner }) => {
  const { rewardReferralCampaign } = useReferralStore()

  return (
    <Pressable style={({ pressed }) => [styles.container, pressed && { opacity: 0.8 }]} onPress={onPressBanner}>
      <AppImage source={rewardReferralCampaign?.metadata?.campaignUrl} style={styles.image} contentFit="contain" />
    </Pressable>
  )
}

export default Banner

const styles = StyleSheet.create({
  container: {
    width: '100%',
    overflow: 'hidden',
    borderRadius: 16,
  },
  image: {
    width: '100%',
    aspectRatio: 345 / 122,
  },
})
