import { MediaEnum } from '@/models/event.model'
import { ResizeMode, Video } from 'expo-av'
import { isNil } from 'lodash'
import React, { JSX, useEffect, useState } from 'react'
import {
  Dimensions,
  FlatList,
  Image,
  Modal,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native'

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window')
const IMAGE_SPACING = 6
const STATUS_BAR_HEIGHT = Platform.OS === 'ios' ? 44 : StatusBar.currentHeight || 0

interface MediaItem {
  uri: string
  type: MediaEnum
  thumbnail?: string
}

interface MediaItemProps {
  item: MediaItem
  onPress: () => void
  overlay?: number
  style?: ViewStyle
}

interface MediaGalleryProps {
  media?: MediaItem[]
  containerWidth?: number
}

const MediaItemComponent: React.FC<MediaItemProps> = ({ item, onPress, overlay, style }) => {
  const displayUri = item.type === MediaEnum.VIDEO && item.thumbnail ? item.thumbnail : item.uri

  return (
    <TouchableOpacity onPress={onPress} style={[styles.imageContainer, style]} activeOpacity={0.9}>
      {item.type === MediaEnum.PHOTO ? (
        <Image source={{ uri: displayUri }} style={styles.image} resizeMode="cover" />
      ) : (
        <Video
          source={{
            uri: item.uri,
          }}
          style={styles.image}
          resizeMode={ResizeMode.COVER}
          shouldPlay={false}
          useNativeControls={false}
          isLooping={false}
          onError={(error) => {
            console.log('Failed video URI:', item.uri, error)
          }}
          onLoad={() => {
            console.log('Video loaded successfully:', item.uri)
          }}
        />
      )}

      {overlay && (
        <View style={styles.overlay}>
          <Text style={styles.overlayText}>+{overlay}</Text>
        </View>
      )}
    </TouchableOpacity>
  )
}

// Full screen media viewer
const MediaViewer: React.FC<{
  media: MediaItem[]
  currentIndex: number
  visible: boolean
  onClose: () => void
}> = ({ media, currentIndex, visible, onClose }) => {
  const [activeIndex, setActiveIndex] = useState(currentIndex)
  const [videoError, setVideoError] = useState<{ [key: number]: boolean }>({})

  useEffect(() => {
    setActiveIndex(currentIndex)
  }, [currentIndex])

  const renderMediaItem = ({ item, index }: { item: MediaItem; index: number }) => {
    if (item.type === MediaEnum.VIDEO) {
      if (videoError[index]) {
        return (
          <View style={styles.fullScreenContainer}>
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>Unable to play video</Text>
              <Text style={styles.errorSubtext}>Unsupported format or invalid URL</Text>
              <TouchableOpacity
                style={styles.retryButton}
                onPress={() => {
                  setVideoError((prev) => ({ ...prev, [index]: false }))
                }}
              >
                <Text style={styles.retryText}>Retry</Text>
              </TouchableOpacity>
            </View>
          </View>
        )
      }

      return (
        <View style={styles.fullScreenContainer}>
          <Video
            source={{
              uri: item.uri,
            }}
            style={styles.fullScreenMedia}
            resizeMode={ResizeMode.CONTAIN}
            shouldPlay={index === activeIndex}
            useNativeControls
            isLooping
            onError={(error) => {
              console.error('Video playback error:', error)
              console.log('Failed video URI:', item.uri)
              setVideoError((prev) => ({ ...prev, [index]: true }))
            }}
            onLoad={() => {
              console.log('Video loaded successfully:', item.uri)
              setVideoError((prev) => ({ ...prev, [index]: false }))
            }}
          />
        </View>
      )
    }

    return (
      <View style={styles.fullScreenContainer}>
        <Image source={{ uri: item.uri }} style={styles.fullScreenMedia} resizeMode="contain" />
      </View>
    )
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalContainer}>
        <View style={styles.header}>
          <Text style={styles.footerText}>
            {activeIndex + 1} / {media.length}
          </Text>
          <TouchableOpacity style={styles.closeButton} onPress={onClose} activeOpacity={0.7}>
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={media}
          renderItem={renderMediaItem}
          keyExtractor={(_, index) => index.toString()}
          horizontal
          pagingEnabled
          initialScrollIndex={currentIndex}
          getItemLayout={(_, index) => ({
            length: SCREEN_WIDTH,
            offset: SCREEN_WIDTH * index,
            index,
          })}
          onMomentumScrollEnd={(event) => {
            const newIndex = Math.round(event.nativeEvent.contentOffset.x / SCREEN_WIDTH)
            setActiveIndex(newIndex)
          }}
          showsHorizontalScrollIndicator={false}
        />
      </View>
    </Modal>
  )
}

const MediaGallery: React.FC<MediaGalleryProps> = ({ media = [], containerWidth = SCREEN_WIDTH - 40 }) => {
  const [currentIndex, setCurrentIndex] = useState<number | null>(null)

  const openMedia = (index: number): void => {
    setCurrentIndex(index)
  }

  const renderSingleMedia = (): JSX.Element => {
    return (
      <MediaItemComponent
        item={media[0]}
        onPress={() => openMedia(0)}
        style={{
          width: containerWidth,
          height: containerWidth * 0.75,
          borderRadius: 8,
        }}
      />
    )
  }

  const renderTwoMedia = (): JSX.Element => {
    const imageWidth = (containerWidth - IMAGE_SPACING) / 2

    return (
      <View style={styles.row}>
        <MediaItemComponent
          item={media[0]}
          onPress={() => openMedia(0)}
          style={{
            width: imageWidth,
            height: imageWidth * 1.2,
            borderRadius: 8,
          }}
        />
        <MediaItemComponent
          item={media[1]}
          onPress={() => openMedia(1)}
          style={{
            width: imageWidth,
            height: imageWidth * 1.2,
            borderRadius: 8,
          }}
        />
      </View>
    )
  }

  const renderThreeMedia = (): JSX.Element => {
    const largeWidth = (containerWidth * 2) / 3 - IMAGE_SPACING
    const smallWidth = containerWidth / 3
    const height = containerWidth * 0.6

    return (
      <View style={styles.row}>
        <MediaItemComponent
          item={media[0]}
          onPress={() => openMedia(0)}
          style={{
            width: largeWidth,
            height: height,
            borderRadius: 8,
          }}
        />
        <View style={styles.column}>
          <MediaItemComponent
            item={media[1]}
            onPress={() => openMedia(1)}
            style={{
              width: smallWidth,
              height: (height - IMAGE_SPACING) / 2,
              borderRadius: 8,
            }}
          />
          <MediaItemComponent
            item={media[2]}
            onPress={() => openMedia(2)}
            style={{
              width: smallWidth,
              height: (height - IMAGE_SPACING) / 2,
              borderRadius: 8,
            }}
          />
        </View>
      </View>
    )
  }

  const renderFourMedia = (): JSX.Element => {
    const imageWidth = (containerWidth - IMAGE_SPACING) / 2
    const imageHeight = imageWidth * 0.9

    return (
      <View style={styles.grid}>
        {media.slice(0, 4).map((item, idx) => (
          <MediaItemComponent
            key={idx}
            item={item}
            onPress={() => openMedia(idx)}
            style={{
              width: imageWidth,
              height: imageHeight,
              borderRadius: 8,
            }}
          />
        ))}
      </View>
    )
  }

  const renderMultipleMedia = (): JSX.Element => {
    const imageWidth = (containerWidth - IMAGE_SPACING) / 2
    const imageHeight = imageWidth * 0.9
    const remaining = media.length - 4

    return (
      <View style={styles.grid}>
        {media.slice(0, 4).map((item, idx) => (
          <MediaItemComponent
            key={idx}
            item={item}
            onPress={() => openMedia(idx)}
            overlay={idx === 3 ? remaining : undefined}
            style={{
              width: imageWidth,
              height: imageHeight,
              borderRadius: 8,
            }}
          />
        ))}
      </View>
    )
  }

  const renderLayout = (): JSX.Element | null => {
    const count = media.length

    if (count === 0) return null
    if (count === 1) return renderSingleMedia()
    if (count === 2) return renderTwoMedia()
    if (count === 3) return renderThreeMedia()
    if (count === 4) return renderFourMedia()
    return renderMultipleMedia()
  }

  return (
    <View style={styles.container}>
      {renderLayout()}

      <MediaViewer
        media={media}
        currentIndex={currentIndex || 0}
        visible={!isNil(currentIndex)}
        onClose={() => setCurrentIndex(null)}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    gap: IMAGE_SPACING,
  },
  column: {
    flexDirection: 'column',
    gap: IMAGE_SPACING,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: IMAGE_SPACING,
  },
  imageContainer: {
    backgroundColor: '#f0f2f5',
    overflow: 'hidden',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },

  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlayText: {
    color: 'white',
    fontSize: 32,
    fontWeight: '700',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 1)',
  },
  fullScreenContainer: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: (StatusBar.currentHeight || 0) + 20,
  },
  fullScreenMedia: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
  },

  footerText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingTop: STATUS_BAR_HEIGHT + 16,
    paddingHorizontal: 20,
    zIndex: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  closeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'flex-end',
  },
  closeButtonText: {
    color: 'white',
    fontSize: 24,
    fontWeight: '600',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  errorSubtext: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  retryText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
})

export default MediaGallery
