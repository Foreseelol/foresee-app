import React, { FC } from 'react'
import { StyleProp, Text, View, ViewStyle } from 'react-native'
import { IconButton, IconButtonProps } from 'react-native-paper'

type AppPaginationProps = {
  currentPage: number
  totalPages: number
  style?: StyleProp<ViewStyle>
  onPrev: () => void
  onNext: () => void
}

export const AppPagination = ({ currentPage, totalPages, style = {}, onPrev, onNext }: AppPaginationProps) => {
  const isPrevDisabled = currentPage <= 1
  const isNextDisabled = currentPage >= totalPages

  return (
    <View
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          justifyContent: 'flex-start',
        },
        style,
      ]}
    >
      <PaginationButton icon="chevron-left" onPress={onPrev} disabled={isPrevDisabled} />
      <Text style={{ color: '#FFFFFF' }}>
        {currentPage}/{totalPages}
      </Text>
      <PaginationButton icon="chevron-right" onPress={onNext} disabled={isNextDisabled} />
    </View>
  )
}

const PaginationButton: FC<IconButtonProps> = ({ style, disabled, ...props }) => (
  <IconButton
    style={[
      {
        width: 40,
        height: 40,
        borderRadius: 4,
        backgroundColor: '#FFFFFF0D',
      },
      style,
    ]}
    iconColor={disabled ? '#5B5B5C' : '#FFFFFF'}
    {...props}
  />
)
