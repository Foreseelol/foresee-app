import { AppButton } from '@/components/app-button'
import AppDialog from '@/components/app-dialog'
import AppInput from '@/components/app-input'
import { AppText } from '@/components/app-text'
import { SwapIcon, WalletBalanceIcon } from '@/components/icons'
import TransactionError from '@/components/TransactionError'
import TransactionProcessing from '@/components/TransactionProcessing'
import TransactionSuccess from '@/components/TransactionSuccess'
import { MINIMUM_SWAP } from '@/constants/app.const'
import useAsyncMemo from '@/hooks/useAsyncMemo'
import useSwapBalance from '@/hooks/useSwapBalance'
import { SupportedTokenEnum } from '@/models/common.model'
import { userService } from '@/services/user-service'
import { useUserStore, WalletBalanceType } from '@/stores/user-store'
import { isStablecoin } from '@/utils/asset.utils'
import { formatNumber } from '@/utils/format.utils'
import { debounce } from 'lodash'
import React, { FC, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native'
import SelectSwapToken from './SelectSwapToken'

enum ActionStatusEnum {
  Processing = 'Precessing',
  Success = 'Success',
  Error = 'Error',
}

const SwapDialog: FC<SwapDialogProps> = ({ isOpen, onClose }) => {
  const requestIdRef = useRef(0)
  const abortControllerRef = useRef<AbortController | null>(null)

  const { userProfile, walletBalances, swapDialogSource } = useUserStore()
  const { handleSwapBalance } = useSwapBalance()

  const source = swapDialogSource

  const [inputAmount, setInputAmount] = useState('0')
  const [outputAmount, setOutputAmount] = useState(0)
  const [isCalculating, setIsCalculating] = useState(false)
  const [messageError, setMessageError] = useState('')
  const [actionStatus, setActionStatus] = useState<ActionStatusEnum | undefined>(undefined)

  const getDefaultInputToken = () => {
    if (source === 'levelup') {
      return walletBalances?.balances?.find((item) => item.assetSymbol === SupportedTokenEnum.JUP_USD)
    }
    return walletBalances?.balances?.find((item) => item.assetSymbol === SupportedTokenEnum.USDC)
  }

  const getDefaultOutputToken = () => {
    if (source === 'levelup') {
      return walletBalances?.balances?.find((item) => item.assetSymbol === SupportedTokenEnum.SEE)
    }
    return walletBalances?.balances?.find((item) => item.assetSymbol === SupportedTokenEnum.JUP_USD)
  }

  const [inputSwap, setInputSwap] = useState<WalletBalanceType | undefined>(getDefaultInputToken())
  const [outputSwap, setOutputSwap] = useState<WalletBalanceType | undefined>(getDefaultOutputToken())

  const walletAddress = useMemo(() => {
    return userProfile?.walletAddresses.find((item) => item.chain === 'solana')?.address || ''
  }, [userProfile])

  const disableButton = useMemo(() => {
    if (
      outputAmount === 0 ||
      Number(inputAmount) === 0 ||
      !inputAmount ||
      Number(inputAmount) > (inputSwap?.totalBalance || 0) ||
      inputSwap?.assetSymbol === outputSwap?.assetSymbol
    ) {
      return true
    }

    const isInputStablecoin = isStablecoin(inputSwap?.assetSymbol)
    const isOutputStablecoin = isStablecoin(outputSwap?.assetSymbol)

    if (isInputStablecoin || isOutputStablecoin) {
      const inputValue = Number(inputAmount)
      const outputValue = outputAmount

      if (isInputStablecoin && inputValue < MINIMUM_SWAP) {
        return true
      }
      if (isOutputStablecoin && outputValue < MINIMUM_SWAP) {
        return true
      }
    }

    return false
  }, [outputAmount, inputAmount, inputSwap, outputSwap])

  const getButtonTitle = () => {
    if (Number(inputAmount) > (inputSwap?.totalBalance || 0)) {
      return 'Insufficient balance'
    }
    if (isStablecoin(inputSwap?.assetSymbol) && Number(inputAmount) < MINIMUM_SWAP) {
      return `Minimum swap amount: $${MINIMUM_SWAP}`
    }
    if (isStablecoin(outputSwap?.assetSymbol) && outputAmount < MINIMUM_SWAP) {
      return `Minimum swap amount: $${MINIMUM_SWAP}`
    }
    return 'Swap now'
  }

  const handleSelectInputAmount = (token: SupportedTokenEnum) => {
    const input = walletBalances?.balances?.find((item) => item.assetSymbol === token)
    setInputSwap(input)
  }

  const handleSelectOutAmount = (token: SupportedTokenEnum) => {
    const input = walletBalances?.balances?.find((item) => item.assetSymbol === token)
    setOutputSwap(input)
  }

  const swapTokens = () => {
    const tempInput = inputSwap
    const tempOutput = outputSwap

    setInputSwap(tempOutput)
    setOutputSwap(tempInput)

    setInputAmount('0')
    setOutputAmount(0)
  }

  const performCalculation = useCallback(async () => {
    if (!inputSwap || !outputSwap || !inputAmount || Number(inputAmount) === 0 || isNaN(Number(inputAmount))) {
      setOutputAmount(0)
      setIsCalculating(false)
      return
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }

    abortControllerRef.current = new AbortController()
    const currentRequestId = ++requestIdRef.current

    setIsCalculating(true)

    try {
      const amount = Number(inputAmount) * Math.pow(10, inputSwap.decimals)

      const res = await userService.convertTokenPrice(
        inputSwap.tokenAddress,
        outputSwap.tokenAddress,
        amount,
        outputSwap.decimals,
      )

      if (currentRequestId === requestIdRef.current) {
        setOutputAmount(res)

        setIsCalculating(false)
      }
    } catch (error: any) {
      if (error.name !== 'AbortError' && currentRequestId === requestIdRef.current) {
        setOutputAmount(0)
        setIsCalculating(false)
        console.log('Calculate output amount error:', error)
      }
    }
  }, [inputSwap, outputSwap, inputAmount])

  const debouncedCalculate = useMemo(() => debounce(performCalculation, 500), [performCalculation])

  const exchangeRate =
    useAsyncMemo(async () => {
      if (!inputSwap || !outputSwap) return 0

      if (inputSwap.assetSymbol === outputSwap.assetSymbol) return 1

      const amount = 1 * Math.pow(10, inputSwap.decimals)

      const res = await userService.convertTokenPrice(
        inputSwap.tokenAddress,
        outputSwap.tokenAddress,
        amount,
        outputSwap.decimals,
      )

      return res || 0
    }, [inputSwap, outputSwap]) || 0

  const handleSwap = async () => {
    if (!inputSwap || !outputSwap) return
    setActionStatus(ActionStatusEnum.Processing)

    const amount = Number(inputAmount) * Math.pow(10, inputSwap.decimals)
    if (!walletAddress) return

    try {
      const res = await handleSwapBalance(walletAddress, inputSwap.tokenAddress, outputSwap.tokenAddress, amount)

      if (res?.messageError) {
        setMessageError(res?.messageError)
        setActionStatus(ActionStatusEnum.Error)
      } else {
        setActionStatus(ActionStatusEnum.Success)
      }
    } catch (error: any) {
      console.log('error', error)
      setMessageError(error.message)
      setActionStatus(ActionStatusEnum.Error)
    }
  }

  useEffect(() => {
    if (!isOpen) return

    setIsCalculating(true)
    debouncedCalculate()

    return () => {
      debouncedCalculate.cancel()
    }
  }, [isOpen, inputSwap, outputSwap, inputAmount, debouncedCalculate])

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
      debouncedCalculate.cancel()
    }
  }, [debouncedCalculate])

  useEffect(() => {
    if (!isOpen) {
      setInputAmount('0')
      setOutputAmount(0)
      setMessageError('')
      setActionStatus(undefined)
      setIsCalculating(false)
      requestIdRef.current = 0

      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
        abortControllerRef.current = null
      }
    }
  }, [isOpen])

  useEffect(() => {
    if (isOpen) {
      setInputSwap(getDefaultInputToken())
      setOutputSwap(getDefaultOutputToken())
      setInputAmount('0')
      setOutputAmount(0)
    }
  }, [isOpen, source])

  return (
    <AppDialog isOpen={isOpen} onClose={onClose}>
      {actionStatus === ActionStatusEnum.Processing ? (
        <TransactionProcessing />
      ) : actionStatus === ActionStatusEnum.Success ? (
        <TransactionSuccess />
      ) : actionStatus === ActionStatusEnum.Error ? (
        <TransactionError messageError={messageError} />
      ) : (
        <View style={styles.container}>
          <View style={styles.headerContainer}>
            <AppText style={styles.title}>Swap Assets</AppText>
            <AppText style={styles.subtitle}>Swap instantly at the best available rate</AppText>
          </View>

          <View style={styles.swapContainer}>
            <View style={styles.inputCard}>
              <View style={styles.inputSection}>
                <AppText style={styles.labelText}>You pay</AppText>

                <View style={styles.inputRow}>
                  <AppInput
                    keyboardType="numeric"
                    style={styles.amountInput}
                    placeholder="Input Amount"
                    value={inputAmount}
                    onChangeText={(value) => {
                      const sanitizedValue = value.replace(/[^0-9.]/g, '')
                      const parts = sanitizedValue.split('.')
                      const formattedValue =
                        parts.length > 2 ? parts[0] + '.' + parts.slice(1).join('') : sanitizedValue

                      setInputAmount(formattedValue)
                    }}
                  />

                  <SelectSwapToken
                    selectedToken={inputSwap?.assetSymbol || SupportedTokenEnum.USDC}
                    onSelectToken={handleSelectInputAmount}
                  />
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.balanceInfo}>
                <WalletBalanceIcon width={16} height={16} color="#8D8E8F" />
                <AppText style={styles.balanceLabel}>Balance</AppText>
                <AppText
                  style={styles.balanceAmount}
                >{`${formatNumber(inputSwap?.totalBalance || 0)} ${inputSwap?.assetSymbol || ''}`}</AppText>
              </View>
            </View>

            <View style={styles.inputCard}>
              <View style={styles.inputSection}>
                <AppText style={styles.labelText}>You receive</AppText>

                <View style={styles.inputRow}>
                  {isCalculating ? (
                    <ActivityIndicator size="small" color="#A3A3A3" />
                  ) : (
                    <AppText style={styles.outputAmount}>{formatNumber(outputAmount, 6)}</AppText>
                  )}
                  <SelectSwapToken
                    selectedToken={outputSwap?.assetSymbol || SupportedTokenEnum.JUP_USD}
                    onSelectToken={handleSelectOutAmount}
                  />
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.balanceInfo}>
                <WalletBalanceIcon width={16} height={16} color="#8D8E8F" />
                <AppText style={styles.balanceLabel}>Balance</AppText>
                <AppText
                  style={styles.balanceAmount}
                >{`${formatNumber(outputSwap?.totalBalance || 0)} ${outputSwap?.assetSymbol || ''}`}</AppText>
              </View>
            </View>

            <Pressable style={styles.swapIconContainer} onPress={swapTokens}>
              <SwapIcon width={16} height={16} style={styles.swapIconRotated} />
            </Pressable>
          </View>

          <View style={styles.exchangeRateContainer}>
            <AppText style={styles.exchangeRateText}>
              {exchangeRate > 0
                ? `1 ${inputSwap?.assetSymbol} ≈ ${formatNumber(exchangeRate, 4)} ${outputSwap?.assetSymbol}`
                : `1 ${inputSwap?.assetSymbol || 'USDC'} ≈ 0 ${outputSwap?.assetSymbol || 'SEE'}`}
            </AppText>
            <View style={styles.exchangeIconButton}>
              <SwapIcon color="#282829" width={12} height={12} />
            </View>
          </View>

          <AppButton title={getButtonTitle()} disabled={disableButton} onPress={handleSwap} />
        </View>
      )}
    </AppDialog>
  )
}

export default SwapDialog

interface SwapDialogProps {
  isOpen: boolean
  onClose: () => void
  onSwapSuccess: () => void
}

const styles = StyleSheet.create({
  container: {
    gap: 18,
  },
  headerContainer: {
    gap: 4,
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
  },
  subtitle: {
    fontSize: 12,
    fontFamily: 'Rubik_400Regular',
    lineHeight: 16,
    color: '#747475',
  },
  swapContainer: {
    gap: 8,
    position: 'relative',
  },
  inputCard: {
    padding: 12,
    backgroundColor: '#282829',
    borderRadius: 8,
    gap: 8,
  },
  inputSection: {
    gap: 4,
  },
  labelText: {
    fontSize: 12,
    lineHeight: 18,
    color: '#A3A3A3',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  amountInput: {
    fontSize: 16,
    lineHeight: 18,
    fontFamily: 'Rubik_700Bold',
    paddingVertical: 0,
    borderWidth: 0,
    paddingHorizontal: 0,
    minWidth: 200,
    maxWidth: '60%',
    color: '#FAFAFC',
  },
  outputAmount: {
    fontSize: 16,
    lineHeight: 18,
    fontFamily: 'Rubik_700Bold',
    color: '#FAFAFC',
  },
  divider: {
    height: 1,
    width: '100%',
    backgroundColor: '#424242',
  },
  balanceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  balanceLabel: {
    fontSize: 12,
    lineHeight: 18,
    fontFamily: 'Rubik_400Regular',
    color: '#8D8E8F',
  },
  balanceAmount: {
    color: '#DEDFE0',
    fontSize: 12,
    lineHeight: 16,
    fontFamily: 'Rubik_500Medium',
  },
  swapIconContainer: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -16 }, { translateY: -16 }],
    width: 32,
    height: 32,
    backgroundColor: '#DEDFE0',
    borderWidth: 2,
    borderColor: '#0F0F0F',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swapIconRotated: {
    transform: [{ rotate: '90deg' }],
    marginLeft: -2,
  },
  exchangeRateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  exchangeRateText: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: 'Rubik_400Regular',
    color: '#8D8E8F',
  },
  exchangeIconButton: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#A7A7A8',
    width: 20,
    height: 20,
    borderRadius: 8,
  },
  contentContainer: {
    gap: 12,
  },
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  balanceText: {
    fontSize: 12,
    fontFamily: 'Rubik_400Regular',
    lineHeight: 16,
    color: '#747475',
  },
  balanceValue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  tokenIconSmall: {
    width: 14,
    height: 14,
  },
  receiveContainer: {
    padding: 12,
    backgroundColor: '#F2F3F5',
    borderRadius: 8,
    alignItems: 'center',
    gap: 9,
  },
  receiveLabel: {
    fontSize: 12,
    lineHeight: 16,
    color: '#282829',
  },
  receiveValue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  tokenIconLarge: {
    width: 20,
    height: 20,
  },
  receiveAmount: {
    fontSize: 18,
    lineHeight: 24,
    color: '#1C46F5',
  },
})
