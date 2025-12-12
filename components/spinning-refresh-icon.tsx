import React, { ReactNode, useEffect, useRef } from 'react'

import { Animated, Easing } from 'react-native'
import { RefreshIcon } from './icons'

// Component RefreshIcon spinning
interface SpinningRefreshIconProps {
  width?: number
  height?: number
  color?: string
  duration?: number // milliseconds
  children?: ReactNode
  style?: any
}

const SpinningRefreshIcon: React.FC<SpinningRefreshIconProps> = ({
  width = 20,
  height = 20,
  color = '#FFFFFF',
  duration = 1000,
  children,
  style,
}) => {
  const spinValue = useRef(new Animated.Value(0)).current

  useEffect(() => {
    // Reset về 0 trước khi bắt đầu
    spinValue.setValue(0)

    // Tạo animation loop vô tận
    const spinAnimation = Animated.loop(
      Animated.timing(spinValue, {
        toValue: 1,
        duration: duration,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    )

    spinAnimation.start()

    // Cleanup function
    return () => {
      spinAnimation.stop()
      spinValue.setValue(0)
    }
  }, [duration])

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  })

  return (
    <Animated.View
      style={[
        style,
        {
          transform: [{ rotate: spin }],
        },
      ]}
    >
      {children || <RefreshIcon width={width} height={height} color={color} />}
    </Animated.View>
  )
}

export default SpinningRefreshIcon
