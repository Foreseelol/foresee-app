import { AppText } from '@/components/app-text'
import React, { FC } from 'react'
import { Pressable, ScrollView, StyleSheet, View } from 'react-native'

const Subcategory: FC<SportsSubcategoryProps> = ({ selectedSubcategory, subcategories, onSelectSubcategory }) => {
  return (
    <View style={{ height: 42 }}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        style={styles.scrollView}
      >
        {subcategories.map((item, index) => {
          const isSelected = selectedSubcategory === item

          return (
            <Pressable
              key={index}
              style={[styles.itemContainer, isSelected ? styles.itemSelected : styles.itemUnselected]}
              onPress={() => {
                if (isSelected) {
                  onSelectSubcategory(undefined)
                } else {
                  onSelectSubcategory(item)
                }
              }}
            >
              <AppText style={[styles.itemText, isSelected ? styles.textSelected : styles.textUnselected]}>
                {item}
              </AppText>
            </Pressable>
          )
        })}
      </ScrollView>
    </View>
  )
}

export default Subcategory

interface SportsSubcategoryProps {
  selectedSubcategory?: string
  onSelectSubcategory: (selectedSubcategory?: string) => void
  subcategories: string[]
}

const styles = StyleSheet.create({
  scrollView: {
    flexGrow: 0,
    height: 42,
  },
  scrollContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingLeft: 24,
    paddingRight: 24,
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
    lineHeight: 12,
    textTransform: 'uppercase',
  },
  textSelected: {
    color: '#DEDFE0',
  },
  textUnselected: {
    color: '#8D8E8F',
  },
})
