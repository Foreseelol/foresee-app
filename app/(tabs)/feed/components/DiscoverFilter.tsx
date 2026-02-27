import { AppText } from '@/components/app-text'
import { ArrowDirectionUpIcon, ArrowUpIcon, ChartIcon, SearchIcon } from '@/components/icons'
import { useEventStore } from '@/stores/event-store'
import { LinearGradient } from 'expo-linear-gradient'
import React, { FC, Fragment, useMemo } from 'react'
import { Pressable, ScrollView, StyleSheet, View } from 'react-native'
import { Dropdown } from 'react-native-element-dropdown'

interface DiscoverFilterProps {
  selectedCategory: string
  setSelectedCategory: (category: string) => void
  selectedSubCategory: string
  setSelectedSubCategory: (subCategory: string) => void
  sortBy: 'volume' | 'beginAt'
  setSortBy: (sortBy: 'volume' | 'beginAt') => void
  sortDirection: 'asc' | 'desc'
  setSortDirection: (direction: 'asc' | 'desc') => void
}

const DiscoverFilter: FC<DiscoverFilterProps> = ({
  selectedCategory,
  setSelectedCategory,
  selectedSubCategory,
  setSelectedSubCategory,
  sortBy,
  setSortBy,
  sortDirection,
  setSortDirection,
}) => {
  const { setIsShowSearchDialog, discoverCategory } = useEventStore()

  const subCategory = useMemo(() => {
    return discoverCategory.find((item) => item.category === selectedCategory)?.subCategories || []
  }, [discoverCategory, selectedCategory])

  const toggleSortDirection = () => {
    setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
  }

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category)
    setSelectedSubCategory('') // Reset subcategory when category changes
  }

  return (
    <View style={styles.container}>
      <View style={styles.categoryContainer}>
        <Pressable
          style={[styles.categoryTab, selectedCategory === 'all' && styles.categoryTabActive]}
          onPress={() => handleCategoryChange('all')}
        >
          <AppText style={[styles.categoryText, selectedCategory === 'all' && styles.categoryTextActive]}>All</AppText>
        </Pressable>

        <Pressable
          style={[styles.categoryTab, styles.liveTab, selectedCategory === 'Live' && styles.categoryTabActive]}
          onPress={() => handleCategoryChange('Live')}
        >
          <View style={styles.liveDot} />
          <AppText style={[styles.categoryText, selectedCategory === 'Live' && styles.categoryTextActive]}>
            Live
          </AppText>
        </Pressable>

        <View style={styles.verticalDivider} />

        <ScrollView
          horizontal
          style={styles.scrollView}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {discoverCategory
            .filter((item) => item.category !== 'all' && item.category !== 'live')
            .map((item, index) => (
              <Pressable
                key={index}
                style={[styles.categoryTab, selectedCategory === item.category && styles.categoryTabActive]}
                onPress={() => handleCategoryChange(item.category)}
              >
                <AppText style={[styles.categoryText, selectedCategory === item.category && styles.categoryTextActive]}>
                  {item.categoryTitle}
                </AppText>
              </Pressable>
            ))}
        </ScrollView>

        <LinearGradient
          colors={['rgba(0, 0, 0, 0)', '#000000']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          locations={[0.3125, 0.8594]}
          style={styles.gradientOverlay}
        >
          <ArrowUpIcon width={14} height={14} color="#FFFFFF" style={styles.arrowIcon} />
        </LinearGradient>
      </View>

      {subCategory?.length > 0 ? (
        <View style={styles.subCategoryWrapper}>
          <ScrollView
            horizontal
            style={styles.scrollView}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {subCategory.map((item, index) => (
              <Pressable
                key={index}
                style={[
                  styles.subCategoryChip,
                  selectedSubCategory === item.subCategory && styles.subCategoryChipActive,
                ]}
                onPress={() => setSelectedSubCategory(item.subCategory)}
              >
                <AppText
                  style={[
                    styles.subCategoryText,
                    selectedSubCategory === item.subCategory && styles.subCategoryTextActive,
                  ]}
                >
                  {item.subCategoryTitle}
                </AppText>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      ) : (
        <Fragment />
      )}

      <View style={styles.searchSortContainer}>
        <Pressable style={styles.searchContainer} onPress={() => setIsShowSearchDialog(true)}>
          <AppText style={styles.searchPlaceholder}>Search</AppText>
          <SearchIcon />
        </Pressable>

        <View style={styles.verticalDivider} />

        <View style={styles.sortContainer}>
          <View style={styles.dropdownWrapper}>
            <ChartIcon color="#FFFFFF" />
            <Dropdown
              data={SORT_OPTIONS}
              labelField="label"
              valueField="value"
              value={sortBy}
              onChange={(item) => setSortBy(item.value as 'volume' | 'beginAt')}
              style={styles.dropdown}
              containerStyle={styles.dropdownContainer}
              selectedTextStyle={styles.dropdownSelectedText}
              itemTextStyle={styles.dropdownItemText}
              itemContainerStyle={styles.dropdownItemContainer}
              activeColor="#3A3A3A"
              renderRightIcon={() => null}
              renderItem={(item) => (
                <View style={styles.dropdownItem}>
                  <AppText style={styles.dropdownItemLabel}>{item.label}</AppText>
                </View>
              )}
              showsVerticalScrollIndicator={false}
              autoScroll={false}
              flatListProps={{
                style: styles.dropdownList,
              }}
            />
          </View>

          <View style={styles.sortDivider} />

          <Pressable style={styles.sortDirectionButton} onPress={toggleSortDirection}>
            <ArrowDirectionUpIcon
              width={16}
              height={16}
              color="#FFFFFF"
              style={[styles.sortDirectionIcon, sortDirection === 'desc' && styles.sortDirectionIconDesc]}
            />
          </Pressable>
        </View>
      </View>
    </View>
  )
}

export default DiscoverFilter

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 24,
    gap: 8,
  },
  categoryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    position: 'relative',
  },
  categoryTab: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderColor: 'transparent',
  },
  categoryTabActive: {
    borderColor: '#FFFFFF',
  },
  categoryText: {
    fontSize: 12,
    lineHeight: 16,
    color: '#8D8E8F',
  },
  categoryTextActive: {
    color: '#FFFFFF',
  },
  liveTab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  liveDot: {
    width: 4,
    height: 4,
    borderRadius: 8,
    backgroundColor: '#71DB20',
  },
  verticalDivider: {
    height: 28,
    width: 1,
    backgroundColor: '#424242',
  },
  scrollView: {
    flexGrow: 0,
  },
  scrollContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  gradientOverlay: {
    position: 'absolute',
    right: 0,
    top: 3,
    width: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingVertical: 8,
  },
  arrowIcon: {
    transform: [{ rotate: '-180deg' }],
    marginLeft: 'auto',
  },
  subCategoryWrapper: {
    position: 'relative',
  },
  subCategoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 8,
    backgroundColor: '#0F0F0F',
    borderWidth: 1,
    borderColor: '#424242',
  },
  subCategoryChipActive: {
    backgroundColor: '#FFFFFF',
    borderColor: '#FFFFFF',
  },
  subCategoryText: {
    fontSize: 12,
    lineHeight: 14,
    color: '#8D8E8F',
  },
  subCategoryTextActive: {
    color: '#0F0F0F',
  },
  searchSortContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 6,
  },
  sortContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 6,
    borderWidth: 1,
    borderColor: '#FFFFFF',
    borderRadius: 8,
  },
  dropdownWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 2,
    paddingHorizontal: 4,
    minWidth: 60,
  },
  sortDivider: {
    height: 18,
    width: 1,
    backgroundColor: '#FFFFFF',
  },
  sortDirectionButton: {
    padding: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sortDirectionIcon: {
    transform: [{ rotate: '0deg' }],
  },
  sortDirectionIconDesc: {
    transform: [{ rotate: '180deg' }],
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#5B5B5C',
    borderRadius: 8,
    flex: 1,
  },
  searchPlaceholder: {
    fontSize: 12,
    fontFamily: 'Rubik_400Regular',
    color: '#5B5B5C',
  },
  dropdown: {
    height: 28,
    width: 70,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dropdownContainer: {
    backgroundColor: '#1C1C1C',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#424242',
    marginTop: 12,
    marginLeft: -26,
    overflow: 'hidden',
    width: 122,
  },
  dropdownSelectedText: {
    fontSize: 12,
    lineHeight: 14,
    color: '#FFFFFF',
    fontFamily: 'Rubik_500Medium',
    marginLeft: 4,
  },
  dropdownList: {
    backgroundColor: '#2A2A2A',
  },
  dropdownItemContainer: {
    backgroundColor: '#2A2A2A',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dropdownItemText: {
    fontSize: 12,
    color: '#FFFFFF',
    fontFamily: 'Rubik_500Medium',
  },
  dropdownItemLabel: {
    fontSize: 12,
    color: '#A7A7A8',
    fontFamily: 'Rubik_500Medium',
  },
})

const SORT_OPTIONS = [
  { label: 'Volume', value: 'volume' },
  { label: 'Time', value: 'beginAt' },
]
