import { AppText } from '@/components/app-text'
import { ArrowUpIcon } from '@/components/icons'
import { DEFAULT_TAB_TIMEOUT } from '@/constants/trading.const'
import { useEventStore } from '@/stores/event-store'
import React, { useMemo, useRef, useState } from 'react'
import { Animated, Pressable, StyleSheet, View } from 'react-native'

const MAX_LINES = 4

const About = () => {
  const { detailEvent } = useEventStore()

  const [isExpanded, setIsExpanded] = useState(false)
  const [hasChecked, setHasChecked] = useState(false)
  const [needsTruncation, setNeedsTruncation] = useState(false)

  const animation = useRef(new Animated.Value(0)).current

  const toggleShowMore = () => {
    setIsExpanded(!isExpanded)
    Animated.timing(animation, {
      toValue: isExpanded ? 0 : 1,
      duration: DEFAULT_TAB_TIMEOUT,
      useNativeDriver: false,
    }).start()
  }

  const rotateInterpolate = animation.interpolate({
    inputRange: [0, 1],
    outputRange: ['-90deg', '90deg'],
  })

  const handleTextLayout = (e: any) => {
    if (!hasChecked) {
      const { lines } = e.nativeEvent
      if (lines.length > MAX_LINES) {
        setNeedsTruncation(true)
      }
      setHasChecked(true)
    }
  }

  const content = useMemo(() => {
    return detailEvent?.markets && detailEvent?.markets?.length > 0
      ? detailEvent?.markets[0].metadata?.rulesPrimary
      : ''
  }, [detailEvent])

  return (
    <View style={styles.container}>
      <AppText>About</AppText>

      {!hasChecked && (
        <AppText style={[styles.postContent, { position: 'absolute', opacity: 0 }]} onTextLayout={handleTextLayout}>
          {content}
        </AppText>
      )}

      <AppText style={styles.postContent} numberOfLines={isExpanded ? undefined : MAX_LINES}>
        {content}
      </AppText>

      {needsTruncation && (
        <Pressable onPress={toggleShowMore} style={styles.viewMoreButton}>
          <AppText style={styles.viewMoreText}>{isExpanded ? 'Show Less' : 'Show More'}</AppText>
          <Animated.View style={{ transform: [{ rotate: rotateInterpolate }] }}>
            <ArrowUpIcon width={18} height={18} color="#747475" />
          </Animated.View>
        </Pressable>
      )}
    </View>
  )
}

export default About

const styles = StyleSheet.create({
  container: {
    gap: 20,
  },

  postContent: {
    color: '#c0c0c2ce',
    fontSize: 14,
    fontFamily: 'Rubik_400Regular',
    lineHeight: 20,
  },
  viewMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  viewMoreText: {
    fontSize: 12,
    lineHeight: 18,
    fontFamily: 'Rubik_400Regular',
    color: '#747475',
  },
})
