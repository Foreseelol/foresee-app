import { FC, useMemo } from 'react'
import { Pressable, PressableProps, StyleProp, StyleSheet, Text, TextStyle, ViewStyle } from 'react-native'

export interface CommonButtonProps extends PressableProps {
  disabled?: boolean
  variant?: 'primary' | 'outline' | 'green' | 'white' | 'logout' | 'grey'
  children?: React.ReactNode
  suffix?: React.ReactNode
  prefix?: React.ReactNode
  title?: string
  style?: StyleProp<ViewStyle>
  titleStyle?: StyleProp<TextStyle>
}

export const AppButton: FC<CommonButtonProps> = ({
  title,
  disabled,
  children,
  variant = 'primary',
  style,
  titleStyle,
  suffix,
  prefix,
  onPress,
  ...otherProps
}) => {
  const { buttonStyle, textStyle } = useMemo(() => {
    switch (variant) {
      case 'primary':
        return {
          buttonStyle: {
            backgroundColor: '#1C46F5',
          },
          textStyle: {
            color: '#FFF8FE',
            fontFamily: 'Rubik_500Medium',
          },
        }

      case 'outline':
        return {
          buttonStyle: {
            borderWidth: 1,
            borderColor: '#1C46F5',
          },
          textStyle: {
            color: '#1C46F5',
          },
        }

      case 'green':
        return {
          buttonStyle: {
            backgroundColor: '#D2FF52',
          },
          textStyle: {
            color: '#5A7311',
          },
        }

      case 'white':
        return {
          buttonStyle: {
            backgroundColor: '#F2F3F5',
            paddingHorizontal: 4,
            paddingVertical: 4,
            borderRadius: 6,
          },
          textStyle: {
            color: '#0F0F0F',
            fontSize: 12,
          },
        }

      case 'logout':
        return {
          buttonStyle: {
            backgroundColor: '#4B1D14',
            paddingHorizontal: 8,
            borderWidth: 1,
            borderColor: '#791E0B',
          },
          textStyle: {
            color: '#FAFAFC',
          },
        }
      case 'grey':
        return {
          buttonStyle: {
            backgroundColor: '#0F0F0F',
            borderWidth: 1,
            borderColor: '#424242',
          },
          textStyle: {
            color: '#8D8E8F',
          },
        }

      default:
        return {
          buttonStyle: {},
          textStyle: {},
        }
    }
  }, [variant])
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        buttonStyle,
        pressed && { opacity: 0.8 },
        disabled && { opacity: 0.5 },
        style,
      ]}
      {...otherProps}
    >
      {prefix}
      {title && <Text style={[styles.text, textStyle, titleStyle]}>{title}</Text>}
      {suffix}
      {children}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  button: {
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    gap: 8,
  },
  primary: {
    backgroundColor: '#1C46F5',
  },
  text: {
    fontFamily: 'Rubik_500Medium',
  },
})
