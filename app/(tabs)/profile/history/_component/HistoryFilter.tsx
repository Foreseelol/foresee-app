import { AppText } from '@/components/app-text'
import { FilterIcon } from '@/components/icons'
import React, { FC, useState } from 'react'
import { Modal, Pressable, StyleSheet, TouchableOpacity, View } from 'react-native'

export enum FilterEnum {
  All = 'all',
  Deposit = 'deposit',
  Withdraw = 'withdraw',
  Refund = 'refund',
  Buy = 'buy',
  Sell = 'sell',
  Claim = 'claim',
  Campaign = 'campaign',
}

interface HistoryFilterProps {
  filter: FilterEnum
  onFilter: (value: FilterEnum) => void
}

const HistoryFilter: FC<HistoryFilterProps> = ({ filter, onFilter }) => {
  const [isVisible, setIsVisible] = useState(false)

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[
          styles.filterButton,
          {
            borderWidth: filter !== FilterEnum.All ? 1.5 : 0,
            borderColor: filter !== FilterEnum.All ? '#2F6BFF' : '#424242',
          },
        ]}
        onPress={() => setIsVisible(true)}
      >
        <FilterIcon style={{ width: 18, height: 18 }} color={filter !== FilterEnum.All ? '#2F6BFF' : '#C0C0C2'} />
      </TouchableOpacity>

      <Modal visible={isVisible} transparent={true} animationType="fade" onRequestClose={() => setIsVisible(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setIsVisible(false)}>
          <View style={styles.dropdown}>
            <View style={styles.dropdownContent}>
              <TouchableOpacity
                style={[styles.filterItem, { backgroundColor: filter === FilterEnum.All ? '#5B5B5C' : 'transparent' }]}
                activeOpacity={0.7}
                onPress={() => {
                  onFilter(FilterEnum.All)
                  setIsVisible(false)
                }}
              >
                <AppText style={[styles.filterText]}>All</AppText>
              </TouchableOpacity>

              <View style={{ height: 1, width: '100%', backgroundColor: '#282829' }} />

              {Object.values(FilterEnum)
                .filter((item) => item !== FilterEnum.All)
                .map((item, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[styles.filterItem, { backgroundColor: item === filter ? '#5B5B5C' : 'transparent' }]}
                    activeOpacity={0.7}
                    onPress={() => {
                      onFilter(item)
                      setIsVisible(false)
                    }}
                  >
                    <AppText style={[styles.filterText]}>
                      {Object.keys(FilterEnum)[Object.values(FilterEnum).indexOf(item)]}
                    </AppText>
                  </TouchableOpacity>
                ))}
            </View>
          </View>
        </Pressable>
      </Modal>
    </View>
  )
}

export default HistoryFilter

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#000',
  },

  filterButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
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
    marginTop: 20,
    marginRight: 16,
    alignSelf: 'flex-end',
    width: 104,
  },
  dropdownContent: {
    backgroundColor: '#1C1C1C',
    borderRadius: 12,
    padding: 8,
    shadowColor: '#000',
    gap: 6,
    borderWidth: 1,
    borderColor: '#424242',
  },
  filterItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 4,
    height: 32,
  },
  filterItemSelected: {
    backgroundColor: '#2a2a2a',
  },

  filterText: {
    fontSize: 12,
    fontFamily: 'Rubik_500Medium',
    lineHeight: 16,
    color: '#A7A7A8',
    textAlign: 'left',
  },
})
