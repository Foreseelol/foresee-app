import { AppExternalLink } from '@/components/app-external-link'
import { AppImage } from '@/components/app-image'
import { AppText } from '@/components/app-text'
import { XIcon } from '@/components/icons'
import MediaGallery from '@/components/MediaGallery'
import { FeedAlphaInterface, FeedInterface, MediaEnum } from '@/models/event.model'
import React, { FC, Fragment, useMemo, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'

const MAX_LINES = 5

const PostInfo: FC<PostInfoProps> = ({ postEvent }) => {
  const [isExpanded, setIsExpanded] = useState(false)
  const [needsTruncation, setNeedsTruncation] = useState(false)
  const [hasChecked, setHasChecked] = useState(false)

  const postedAt = useMemo(() => {
    const time = new Date(postEvent.postedAt).getTime()

    if (!time) return ''

    const timestamp = time > 10000000000 ? time : time * 1000
    const now = Date.now()
    const diffMs = now - timestamp
    const diffSeconds = Math.floor(diffMs / 1000)
    const diffMinutes = Math.floor(diffSeconds / 60)
    const diffHours = Math.floor(diffMinutes / 60)
    const diffDays = Math.floor(diffHours / 24)
    const diffMonths = Math.floor(diffDays / 30)
    const diffYears = Math.floor(diffDays / 365)

    if (diffYears > 0) return `${diffYears}y`
    if (diffMonths > 0) return `${diffMonths}mo`
    if (diffDays > 0) return `${diffDays}d`
    if (diffHours > 0) return `${diffHours}h`
    if (diffMinutes > 0) return `${diffMinutes}m`
    if (diffSeconds > 0) return `${diffSeconds}s`

    return 'now'
  }, [postEvent])

  const mediaData = useMemo(() => {
    if (!postEvent.postMedia) return []

    const data = postEvent.postMedia.map((item) => {
      const videoUrl =
        item.variants?.reduce((max, current) => {
          return current.bitRate > max.bitRate ? current : max
        }).url || ''

      return {
        type: item.type,
        uri: item.type === MediaEnum.VIDEO ? videoUrl : item.url,
        thumbnail: item.previewImageUrl,
      }
    })

    return data
  }, [postEvent])

  const handleTextLayout = (e: any) => {
    if (!hasChecked) {
      const { lines } = e.nativeEvent
      if (lines.length > MAX_LINES) {
        setNeedsTruncation(true)
      }
      setHasChecked(true)
    }
  }

  return (
    <View style={styles.container}>
      <AppExternalLink href={`https://x.com/${postEvent?.socialAccount}`}>
        <View style={styles.headerRow}>
          <AppImage source={`https://unavatar.io/x/${postEvent.socialAccount}`} style={styles.avatar} />

          <View>
            <View style={styles.userInfoRow}>
              <AppText style={styles.displayName}>{postEvent.socialAccountDisplayName}</AppText>
              <AppText style={styles.timestamp}>{postedAt}</AppText>
            </View>

            <View style={styles.handleRow}>
              <AppText style={{ fontSize: 10, lineHeight: 12, fontFamily: 'Rubik_500Medium', color: '#A7A7A8' }}>
                {postEvent.socialAccount}
              </AppText>
              <View style={styles.xBadge}>
                <XIcon width={6} height={6} color="#FAFAFC" />
              </View>
            </View>
          </View>
        </View>
      </AppExternalLink>

      <View>
        {!hasChecked && (
          <AppText style={[styles.postContent, { position: 'absolute', opacity: 0 }]} onTextLayout={handleTextLayout}>
            {postEvent.postContent}
          </AppText>
        )}

        <AppText style={styles.postContent} numberOfLines={isExpanded ? undefined : MAX_LINES}>
          {postEvent.postContent}
        </AppText>

        {needsTruncation && (
          <Pressable onPress={() => setIsExpanded(!isExpanded)} style={styles.viewMoreButton}>
            <AppText style={styles.viewMoreText}>{isExpanded ? 'View less' : 'View more'}</AppText>
          </Pressable>
        )}
      </View>

      {postEvent?.postMedia && postEvent.postMedia?.length > 0 ? <MediaGallery media={mediaData} /> : <Fragment />}
    </View>
  )
}

export default PostInfo

interface PostInfoProps {
  postEvent: FeedInterface | FeedAlphaInterface
}

const styles = StyleSheet.create({
  container: {
    gap: 20,
  },
  headerRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 1000,
    borderWidth: 1,
    borderColor: '#5B5B5C',
  },
  userInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  displayName: {
    fontSize: 14,
    lineHeight: 18,
    fontFamily: 'Rubik_600SemiBold',
  },
  timestamp: {
    fontSize: 10,
    lineHeight: 18,
    fontFamily: 'Rubik_400Regular',
    color: '#747475',
  },
  handleRow: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
  },
  xBadge: {
    width: 12,
    height: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1C46F5',
    borderRadius: 1000,
  },
  postContent: {
    color: '#DEDFE0',
    fontSize: 14,
    fontFamily: 'Rubik_400Regular',
    lineHeight: 18,
  },
  viewMoreButton: {
    paddingVertical: 10,
  },
  viewMoreText: {
    color: '#747475',
    fontSize: 14,
    fontFamily: 'Rubik_600SemiBold',
    lineHeight: 18,
  },
})
