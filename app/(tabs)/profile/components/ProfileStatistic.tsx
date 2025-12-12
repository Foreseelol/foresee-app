import { ComingSoonImage } from '@/assets/images'
import { AppImage } from '@/components/app-image'
import { AppText } from '@/components/app-text'
import { useUserStore } from '@/stores/user-store'
import React from 'react'
import { StyleSheet, View } from 'react-native'

const ProfileStatistic = () => {
  const { userProfile, userStats } = useUserStore()

  return (
    <View style={styles.container}>
      <AppImage
        source={`https://unavatar.io/x/${userProfile?.twitterHandle}` || userProfile?.avatarUrl}
        style={styles.avatar}
      />

      <View style={{ flex: 1, gap: 12 }}>
        <AppText style={styles.userName}>{userProfile?.displayName}</AppText>

        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <ProfileStatisticItem label="" value={0} isComing={true} />
          <ProfileStatisticItem label="" value={0} isComing={true} />
          <ProfileStatisticItem label="Predictions" value={userStats?.totalPredicts || 0} isComing={false} />
        </View>
      </View>
    </View>
  )
}

export default ProfileStatistic

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#282829',
    padding: 12,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  avatar: {
    width: 70,
    height: 70,
    borderRadius: 1000,
  },

  userName: {
    fontSize: 20,
    fontFamily: 'Rubik_600SemiBold',
  },
})

const ProfileStatisticItem = ({ label, value, isComing }: { label: string; value: number; isComing?: boolean }) => {
  return (
    <View style={{ alignItems: 'center', flex: 1, width: 'auto' }}>
      {isComing ? (
        <AppImage source={ComingSoonImage} style={{ width: 54, height: 44 }} />
      ) : (
        <>
          <AppText
            style={{
              fontSize: 20,
              fontFamily: 'Rubik_600SemiBold',
              lineHeight: 28,
              color: isComing ? '#dedfe080' : '#DEDFE0',
            }}
          >
            {value}
          </AppText>
          <AppText
            style={{
              fontSize: 12,
              fontFamily: 'Rubik_400Regular',
              lineHeight: 16,
              color: isComing ? '#74747580' : '#747475',
            }}
          >
            {label}
          </AppText>
        </>
      )}
    </View>
  )
}
