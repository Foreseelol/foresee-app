import React, { FC } from 'react'
import { StyleProp, StyleSheet, TextInput, TextInputProps, View, ViewStyle } from 'react-native'

const AppInput: FC<AppInputProps> = ({ style, suffix, prefix, wrapperStyle, ...otherProps }) => {
  return (
    <View style={[styles.wrapper, wrapperStyle]}>
      {prefix}
      <TextInput style={[styles.input, style]} {...otherProps} />
      {suffix}
    </View>
  )
}

export default AppInput

interface AppInputProps extends TextInputProps {
  wrapperStyle?: StyleProp<ViewStyle>
  suffix?: React.ReactNode
  prefix?: React.ReactNode
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
  },

  input: {
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderWidth: 1,
    borderColor: '#D4D4D4',
    borderRadius: 12,
    color: '#A3A3A3',
  },
})
