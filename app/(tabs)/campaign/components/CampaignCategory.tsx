import { AppText } from '@/components/app-text'
import { CampaignCategoryEnum } from '@/models/campaign.model'
import React, { FC } from 'react'
import { Pressable, ScrollView, StyleSheet } from 'react-native'

const CampaignCategory: FC<SportsSubcategoryProps> = ({ selectedCategory, onSelectCategory }) => {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
      style={styles.scrollView}
    >
      {Object.values(CampaignCategoryEnum).map((item, index) => {
        const isSelected = selectedCategory === item

        return (
          <Pressable
            key={index}
            style={[styles.itemContainer, isSelected ? styles.itemSelected : styles.itemUnselected]}
            onPress={() => {
              onSelectCategory(item)
            }}
          >
            <AppText style={[styles.itemText, isSelected ? styles.textSelected : styles.textUnselected]}>
              {item}
            </AppText>
          </Pressable>
        )
      })}
    </ScrollView>
  )
}

export default CampaignCategory

interface SportsSubcategoryProps {
  selectedCategory?: CampaignCategoryEnum
  onSelectCategory: (selectedSubcategory: CampaignCategoryEnum) => void
}

const styles = StyleSheet.create({
  scrollView: {
    flexGrow: 0,
    height: 36,
  },
  scrollContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 28,
  },
  itemContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 28,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 14,
    marginTop: 12,
  },
  itemSelected: {
    borderColor: '#DEDFE0',
  },
  itemUnselected: {
    borderColor: '#8D8E8F',
  },
  itemText: {
    fontSize: 12,
    lineHeight: 16,
  },
  textSelected: {
    color: '#DEDFE0',
  },
  textUnselected: {
    color: '#8D8E8F',
  },
})
