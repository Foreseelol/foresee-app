import { AppImage } from '@/components/app-image'
import AppInput from '@/components/app-input'
import { AppText } from '@/components/app-text'
import { ChartIcon, CloseIcon } from '@/components/icons'
import { JupiterEvent } from '@/models/event.model'
import { eventService } from '@/services/event-service'
import { useEventStore } from '@/stores/event-store'
import { convertLargeNumber } from '@/utils/format.utils'
import { useRouter } from 'expo-router'
import _ from 'lodash'
import React, { useEffect, useMemo, useState } from 'react'
import { ActivityIndicator, FlatList, Pressable, StyleSheet, View } from 'react-native'
import { Modal } from 'react-native-paper'

const SearchDiscover = () => {
  const router = useRouter()
  const { isShowSearchDialog, setIsShowSearchDialog } = useEventStore()

  const [search, setSearch] = useState('')
  const [searchData, setSearchData] = useState<JupiterEvent[]>([])
  const [loading, setLoading] = useState(false)

  const handleGetSearchData = async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setSearchData([])
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      const res = await eventService.searchEventsService({
        query: searchQuery.trim(),
        start: 0,
        end: 20,
      })

      setSearchData(res || [])
    } catch (error) {
      console.error('Search error:', error)
      setSearchData([])
    } finally {
      setLoading(false)
    }
  }

  const debouncedSearch = useMemo(
    () =>
      _.debounce((searchQuery: string) => {
        handleGetSearchData(searchQuery)
      }, 500),
    [],
  )

  useEffect(() => {
    return () => {
      debouncedSearch.cancel()
    }
  }, [debouncedSearch])

  const handleSearchChange = (value: string) => {
    setSearch(value)

    if (!value.trim()) {
      debouncedSearch.cancel()
      setSearchData([])
      setLoading(false)
      return
    }

    debouncedSearch(value)
  }

  useEffect(() => {
    if (!isShowSearchDialog) {
      setSearch('')
      setSearchData([])
      setLoading(false)
      debouncedSearch.cancel()
    }
  }, [isShowSearchDialog, debouncedSearch])

  const renderEmptyComponent = () => {
    if (loading) {
      return (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="small" color="#FFFFFF" />
          <AppText style={styles.loadingText}>Loading result...</AppText>
        </View>
      )
    }

    if (!search.trim()) {
      return (
        <View style={styles.centerContainer}>
          <AppText style={styles.placeholderText}>Start typing to search events</AppText>
        </View>
      )
    }

    return (
      <View style={styles.centerContainer}>
        <AppText style={styles.noResultsText}>{`No events found`}</AppText>
      </View>
    )
  }

  return (
    <Modal visible={isShowSearchDialog} contentContainerStyle={styles.modalContentContainer}>
      <Pressable style={styles.overlay} onPress={() => setIsShowSearchDialog(false)}>
        <Pressable style={styles.modalContainer} onPress={(e) => e.stopPropagation()}>
          <View style={styles.searchInputContainer}>
            <AppInput
              value={search}
              style={styles.searchInput}
              wrapperStyle={styles.searchWrapper}
              placeholder="Search events..."
              suffix={
                <Pressable onPress={() => setIsShowSearchDialog(false)} style={styles.closeButton}>
                  <CloseIcon width={20} height={20} color="#8D8E8F" />
                </Pressable>
              }
              onChangeText={handleSearchChange}
            />
          </View>

          <FlatList
            style={styles.flatList}
            data={searchData}
            keyExtractor={(_, index) => `${index}`}
            renderItem={({ item }) => (
              <Pressable
                style={styles.itemContainer}
                onPress={() => {
                  setIsShowSearchDialog(false)
                  router.push(`/(tabs)/feed/${item.eventId}` as any)
                }}
              >
                <AppImage source={item?.metadata?.imageUrl} style={styles.itemImage} />
                <View style={styles.itemInfo}>
                  <AppText numberOfLines={2} style={styles.itemTitle}>
                    {item?.metadata?.title}
                  </AppText>
                  <View style={styles.volumeContainer}>
                    <ChartIcon width={16} height={16} color="#747475" />
                    <AppText style={styles.volumeText}>
                      {`$${convertLargeNumber((Number(item.volumeUsd) || 0) / Math.pow(10, 6))} Vol`}
                    </AppText>
                  </View>
                </View>
              </Pressable>
            )}
            contentContainerStyle={styles.flatListContent}
            ListEmptyComponent={renderEmptyComponent}
            showsVerticalScrollIndicator={false}
          />
        </Pressable>
      </Pressable>
    </Modal>
  )
}

export default SearchDiscover

const styles = StyleSheet.create({
  modalContentContainer: {
    flex: 1,
    zIndex: 1000,
    padding: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    top: 60,
  },
  overlay: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    zIndex: 1000,
    paddingHorizontal: 16,
  },
  modalContainer: {
    marginTop: 10,
    backgroundColor: '#1C1C1C',
    width: '100%',
    height: 485,
    borderRadius: 12,
    overflow: 'hidden',
  },
  searchInputContainer: {
    width: '100%',
  },
  searchInput: {
    width: '100%',
    backgroundColor: '#282829',
    borderColor: '#5B5B5C',
  },
  searchWrapper: {
    width: '100%',
  },
  closeButton: {
    position: 'absolute',
    top: '50%',
    right: 12,
    transform: [{ translateY: -10 }],
  },
  flatList: {
    flex: 1,
    width: '100%',
  },
  flatListContent: {
    flexGrow: 1,
    paddingVertical: 12,
  },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderColor: '#282829',
    width: '100%',
    gap: 12,
    paddingHorizontal: 10,
  },
  itemImage: {
    width: 44,
    height: 44,
    borderRadius: 44,
    flexShrink: 0,
  },
  itemInfo: {
    gap: 2,
    flex: 1,
  },
  itemTitle: {
    fontSize: 14,
    lineHeight: 18,
    color: '#FAFAFC',
  },
  volumeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  volumeText: {
    fontSize: 12,
    lineHeight: 16,
    color: '#747475',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
    flexDirection: 'row',
    gap: 10,
  },
  placeholderText: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: 'Rubik_500Medium',
    color: '#C0C0C2',
  },
  loadingText: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: 'Rubik_400Regular',
    color: '#C0C0C2',
  },
  noResultsText: {
    fontSize: 12,
    lineHeight: 18,
    fontFamily: 'Rubik_500Medium',
    color: '#FAFAFC',
  },
  noResultsSubtext: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: 'Rubik_400Regular',
    color: '#747475',
    marginTop: 4,
  },
})
