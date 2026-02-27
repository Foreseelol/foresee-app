import { AppImage } from '@/components/app-image'
import { AppText } from '@/components/app-text'
import { ArrowIcon } from '@/components/icons'
import { SupportedTokenEnum } from '@/models/common.model'
import React, { FC, useEffect, useRef, useState } from 'react'
import { Animated, StyleSheet, TouchableOpacity, View } from 'react-native'
import { getLogoToken } from './WalletBalance'

interface SelectSwapTokenProps {
  selectedToken: SupportedTokenEnum
  onSelectToken: (selectedToken: SupportedTokenEnum) => void
}

const SelectSwapToken: FC<SelectSwapTokenProps> = ({ selectedToken, onSelectToken }) => {
  const [isOpen, setIsOpen] = useState(false)
  const [showDropdown, setShowDropdown] = useState(false)

  const rotateAnim = useRef(new Animated.Value(0)).current
  const scaleAnim = useRef(new Animated.Value(0)).current
  const opacityAnim = useRef(new Animated.Value(0)).current

  useEffect(() => {
    if (isOpen) {
      setShowDropdown(true)

      Animated.parallel([
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 8,
          tension: 40,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start()
    } else {
      Animated.parallel([
        Animated.timing(rotateAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setShowDropdown(false)
      })
    }
  }, [isOpen])

  const rotateInterpolate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['180deg', '0deg'],
  })

  const translateYInterpolate = scaleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-10, 0],
  })

  return (
    <View style={styles.wrapper}>
      <View style={styles.container}>
        <TouchableOpacity style={styles.header} onPress={() => setIsOpen(!isOpen)} activeOpacity={0.7}>
          <AppImage source={getLogoToken(selectedToken)} style={styles.tokenIcon} />
          <AppText style={styles.tokenText}>{selectedToken}</AppText>
          <Animated.View style={{ transform: [{ rotate: rotateInterpolate }] }}>
            <ArrowIcon width={12} height={12} color="#DEDFE0" />
          </Animated.View>
        </TouchableOpacity>

        {showDropdown && (
          <>
            <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={() => setIsOpen(false)} />

            <Animated.View
              style={[
                styles.list,
                {
                  opacity: opacityAnim,
                  transform: [{ scaleY: scaleAnim }, { translateY: translateYInterpolate }],
                },
              ]}
            >
              {Object.values(SupportedTokenEnum)
                .filter((item) => item !== SupportedTokenEnum.SOL)
                .map((option, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.item,
                      {
                        borderBottomWidth:
                          index + 1 ===
                          Object.values(SupportedTokenEnum).filter((item) => item !== SupportedTokenEnum.SOL).length
                            ? 0
                            : 1,
                      },
                    ]}
                    onPress={() => {
                      onSelectToken(option)
                      setIsOpen(false)
                    }}
                    activeOpacity={0.7}
                  >
                    <AppImage source={getLogoToken(option)} style={styles.tokenIcon} />
                    <AppText style={styles.tokenText}>{option}</AppText>
                  </TouchableOpacity>
                ))}
            </Animated.View>
          </>
        )}
      </View>
    </View>
  )
}

export default SelectSwapToken

const styles = StyleSheet.create({
  wrapper: {},
  container: {
    width: 'auto',
    position: 'relative',
  },
  header: {
    paddingVertical: 4,
    paddingHorizontal: 6,
    borderRadius: 12,
    backgroundColor: '#424242',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    zIndex: 1,
  },
  tokenIcon: {
    width: 20,
    height: 20,
    borderRadius: 20,
  },
  tokenText: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: 'Rubik_600SemiBold',
    fontWeight: '600',
  },
  backdrop: {
    position: 'absolute',
    top: -1000,
    left: -1000,
    right: -1000,
    bottom: -1000,
    zIndex: 2,
  },
  list: {
    borderRadius: 5,
    marginTop: 4,
    width: 'auto',
    position: 'absolute',
    top: '100%',
    zIndex: 3,
    backgroundColor: '#424242',
    right: 0,
    minWidth: 100,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  item: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderColor: '#16161670',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
})
