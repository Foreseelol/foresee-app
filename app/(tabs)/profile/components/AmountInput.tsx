import React, { FC, useEffect, useRef, useState } from 'react'

import { StyleSheet, TextInput, TextInputProps } from 'react-native'

const AmountInput: FC<AmountInputProps> = ({ value, onChangeValue, autoFocus = false, ...otherProps }) => {
  const inputRef = useRef<TextInput>(null)
  const [displayValue, setDisplayValue] = useState('')
  const [rawValue, setRawValue] = useState('')

  useEffect(() => {
    if (autoFocus) {
      const timer = setTimeout(() => {
        inputRef.current?.focus()
      }, 500)

      return () => clearTimeout(timer)
    }
  }, [autoFocus])

  useEffect(() => {
    if (value !== undefined && value !== null && value !== '') {
      const stringValue = String(value)
      setRawValue(stringValue)
      setDisplayValue(formatDisplayValue(stringValue))
    } else {
      setRawValue('')
      setDisplayValue('0')
    }
  }, [value])

  const formatDisplayValue = (text: string) => {
    if (!text || text === '') return '0'

    const parts = text.split('.')
    const integerPart = parts[0]
    const decimalPart = parts[1]

    const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',')

    if (decimalPart !== undefined) {
      return `${formattedInteger}.${decimalPart}`
    }

    return formattedInteger
  }

  const parseDisplayValue = (text: string) => {
    return text.replace(/,/g, '')
  }

  const handleTextChange = (text: string) => {
    let cleanedText = parseDisplayValue(text)

    cleanedText = cleanedText.replace(/[^0-9.]/g, '')

    const dotCount = (cleanedText.match(/\./g) || []).length
    if (dotCount > 1) {
      const firstDotIndex = cleanedText.indexOf('.')
      cleanedText =
        cleanedText.substring(0, firstDotIndex + 1) + cleanedText.substring(firstDotIndex + 1).replace(/\./g, '')
    }

    const dotIndex = cleanedText.indexOf('.')
    if (dotIndex !== -1) {
      const decimalPart = cleanedText.substring(dotIndex + 1)
      if (decimalPart.length > 4) {
        cleanedText = cleanedText.substring(0, dotIndex + 5)
      }
    }

    if (cleanedText.length > 1 && cleanedText.startsWith('0') && cleanedText[1] !== '.') {
      cleanedText = cleanedText.substring(1)
    }

    if (cleanedText === '.') {
      cleanedText = '0.'
    } else if (cleanedText.startsWith('.')) {
      cleanedText = '0' + cleanedText
    }

    setRawValue(cleanedText)

    const formatted = formatDisplayValue(cleanedText)
    setDisplayValue(formatted)

    if (typeof onChangeValue === 'function') {
      onChangeValue(cleanedText)
    }
  }

  return (
    <TextInput
      ref={inputRef}
      value={displayValue}
      style={styles.textInput}
      keyboardType="decimal-pad"
      placeholder="0"
      placeholderTextColor="#6B7280"
      autoFocus={autoFocus}
      selectTextOnFocus={true}
      onChangeText={handleTextChange}
      onFocus={() => {
        if (displayValue === '0') {
          setDisplayValue('')
          setRawValue('')
        }
      }}
      onBlur={() => {
        if (!rawValue || rawValue === '') {
          setRawValue('0')
          setDisplayValue('0')
          onChangeValue?.('0')
        }
      }}
      {...otherProps}
    />
  )
}

export default AmountInput

interface AmountInputProps extends Omit<TextInputProps, 'onChangeText'> {
  value: any
  innitValue?: number
  decimalScale?: number
  autoFocus?: boolean

  onChangeValue?: (value: string) => void
}

const styles = StyleSheet.create({
  textInput: {
    color: '#FFFFFF',
    fontSize: 40,
    textAlign: 'center',
    fontFamily: 'Rubik_700Bold',
    padding: 0,
  },
})
