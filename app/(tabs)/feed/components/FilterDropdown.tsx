import {
  BarchartIcon,
  EthIcon,
  FilterIcon,
  FootballIcon,
  GameIcon,
  PeopleIcon,
  PoliticsIcon,
  TechIcon,
} from '@/components/icons'
import { CategoryEnum } from '@/models/event.model'
import React, { FC, Fragment, useState } from 'react'
import { Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native'

const FilterDropdown: FC<FilterDropdownProps> = ({ selectedCategory, onSelectCategory }) => {
  const [isVisible, setIsVisible] = useState(false)

  const handleGetIcon = (category: CategoryEnum, isActive: boolean) => {
    switch (category) {
      case CategoryEnum.All:
        return <Fragment />
      case CategoryEnum.Sport:
        return <FootballIcon style={{ width: 16, height: 16 }} color={isActive ? '#FAFAFC' : '#5B5B5C'} />
      case CategoryEnum.Crypto:
        return <EthIcon style={{ width: 16, height: 16 }} color={isActive ? '#FAFAFC' : '#5B5B5C'} />
      case CategoryEnum.Politics:
        return <PoliticsIcon style={{ width: 16, height: 16 }} color={isActive ? '#FAFAFC' : '#5B5B5C'} />
      case CategoryEnum.Economics:
        return <BarchartIcon style={{ width: 16, height: 16 }} color={isActive ? '#FAFAFC' : '#5B5B5C'} />
      case CategoryEnum.Tech:
        return <TechIcon style={{ width: 16, height: 16 }} color={isActive ? '#FAFAFC' : '#5B5B5C'} />
      case CategoryEnum.Culture:
        return <PeopleIcon style={{ width: 16, height: 16 }} color={isActive ? '#FAFAFC' : '#5B5B5C'} />

      case CategoryEnum.Esports:
        return <GameIcon style={{ width: 16, height: 16 }} color={isActive ? '#FAFAFC' : '#5B5B5C'} />

      default:
        return <Fragment />
    }
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[
          styles.filterButton,
          {
            backgroundColor: selectedCategory !== CategoryEnum.All ? '#282829' : '#0F0F0F',
            borderColor: selectedCategory !== CategoryEnum.All ? '#2F6BFF' : '#424242',
          },
        ]}
        onPress={() => setIsVisible(true)}
      >
        <FilterIcon
          style={{ width: 24, height: 24 }}
          color={selectedCategory !== CategoryEnum.All ? '#2F6BFF' : '#C0C0C2'}
        />
      </TouchableOpacity>

      <Modal visible={isVisible} transparent={true} animationType="fade" onRequestClose={() => setIsVisible(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setIsVisible(false)}>
          <View style={styles.dropdown}>
            <View style={styles.dropdownContent}>
              {Object.values(CategoryEnum).map((filter, index) => (
                <TouchableOpacity
                  key={index}
                  style={[styles.filterItem, { backgroundColor: filter === selectedCategory ? '#5B5B5C' : '#282829' }]}
                  activeOpacity={0.7}
                  onPress={() => {
                    onSelectCategory(filter)
                    setIsVisible(false)
                  }}
                >
                  {handleGetIcon(filter, selectedCategory === filter)}
                  <Text style={[styles.filterText, { color: filter === selectedCategory ? '#FAFAFC' : '#5B5B5C' }]}>
                    {Object.keys(CategoryEnum)[Object.values(CategoryEnum).indexOf(filter)]}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </Pressable>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#000',
  },

  filterButton: {
    width: 40,
    height: 40,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    position: 'relative',
  },
  filterIcon: {
    fontSize: 18,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-start',
    paddingTop: 80,
  },
  dropdown: {
    marginTop: 28,
    marginRight: 24,
    alignSelf: 'flex-end',
    width: 295,
  },
  dropdownContent: {
    backgroundColor: '#1C1C1C',
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    gap: 8,

    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  filterItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 4,
    gap: 6,
    height: 32,
  },
  filterItemSelected: {
    backgroundColor: '#2a2a2a',
  },

  filterText: {
    color: '#999',
    fontSize: 12,
    fontFamily: 'Rubik_500Medium',
    lineHeight: 12,
  },
  filterTextSelected: {
    color: '#fff',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  post: {
    backgroundColor: '#0a0a0a',
    borderRadius: 12,
    padding: 16,
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#2a2a2a',
  },
  username: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  handle: {
    color: '#666',
    fontSize: 13,
  },
  ticker: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 8,
  },
  postText: {
    color: '#999',
    fontSize: 14,
    lineHeight: 20,
  },
})

export default FilterDropdown

interface FilterDropdownProps {
  selectedCategory: CategoryEnum
  onSelectCategory: (selectedCategory: CategoryEnum) => void
}
