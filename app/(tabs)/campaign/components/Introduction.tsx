import { CampaignBanner } from '@/assets/images'
import { AppImage } from '@/components/app-image'
import { useCampaignStore } from '@/stores/campaign-store'
import React from 'react'
import { StyleSheet, View } from 'react-native'

const Introduction = () => {
  const { currentCampaign } = useCampaignStore()

  return (
    <View style={styles.container}>
      <AppImage style={styles.image} source={currentCampaign?.imageUrl || CampaignBanner} />
      <View style={styles.content}>
        {/* <View style={{ alignItems: 'center' }}>
          <AppText style={styles.title}>$2,000+</AppText>
          <AppText style={{ fontSize: 13, lineHeight: 16, marginTop: 4 }}> in Reward</AppText>
          <AppText style={styles.description}>Discover events, make predictions, and see how you rank.</AppText>
        </View> */}

        {/* <AppButton
          variant="grey"
          title="Explore Now"
          style={{ width: 94, paddingVertical: 6, paddingHorizontal: 5, borderWidth: 1.3, gap: 0 }}
          titleStyle={{ fontSize: 11, fontFamily: 'Rubik_500Medium', color: '#FFF8FE' }}
        >
          <ArrowRightUpIcon width={12} height={12} color="#FAFAFC" />
        </AppButton> */}
        {/* <CountdownTime /> */}
      </View>
    </View>
  )
}

export default Introduction

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    height: 140,
  },
  image: {
    width: '100%',
    height: 140,
    backgroundColor: '#D9D9D933',
  },
  content: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    position: 'absolute',
    left: '50%',
    transform: [{ translateX: '-50%' }],
    top: 15,
  },
  title: {
    fontSize: 40,
    lineHeight: 48,
  },
  description: {
    fontSize: 10,
    lineHeight: 16,
    fontFamily: 'Rubik_600SemiBold',
    marginTop: 10,
  },
})
