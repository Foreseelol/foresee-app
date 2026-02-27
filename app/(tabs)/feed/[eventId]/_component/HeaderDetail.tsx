import { AppImage } from '@/components/app-image'
import { AppText } from '@/components/app-text'
import { ArrowUpIcon } from '@/components/icons'
import { useEventStore } from '@/stores/event-store'
import { useRouter } from 'expo-router'
import React from 'react'
import { Pressable, StyleSheet, View } from 'react-native'

const HeaderDetail = () => {
  const router = useRouter()
  const { detailEvent, setDetailEvent } = useEventStore()

  return (
    <View>
      <View style={styles.header}>
        <Pressable
          onPress={() => {
            router.back()
            setDetailEvent(null)
          }}
          style={styles.backButton}
        >
          <ArrowUpIcon width={24} height={24} color="#FFFFFF" />
          <AppText style={styles.backText}>Detail</AppText>
        </Pressable>
      </View>

      <View style={styles.infoContainer}>
        <AppImage source={detailEvent?.metadata?.imageUrl} style={styles.image} />
        <View style={styles.textContainer}>
          <AppText style={styles.title} numberOfLines={2} ellipsizeMode="tail">
            {detailEvent?.metadata?.title}
          </AppText>
        </View>
      </View>
    </View>
  )
}

export default HeaderDetail

const styles = StyleSheet.create({
  header: {
    backgroundColor: '#000000',
  },
  backButton: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  backText: {
    fontSize: 14,
    lineHeight: 16,
  },
  infoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
  },
  image: {
    width: 56,
    height: 56,
    borderRadius: 56,
    flexShrink: 0,
  },
  textContainer: {
    gap: 4,
    flex: 1,
  },
  title: {
    fontSize: 18,
    lineHeight: 24,
    color: '#FAFAFC',
    flexWrap: 'wrap',
  },
  date: {
    color: '#A7A7A8',
    fontSize: 14,
    lineHeight: 18,
    fontFamily: 'Rubik_400Regular',
  },
})
