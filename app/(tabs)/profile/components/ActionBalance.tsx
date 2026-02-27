import { AppImage } from '@/components/app-image'
import { AppText } from '@/components/app-text'
import { SupportedTokenEnum } from '@/models/common.model'
import { formatNumber } from '@/utils/format.utils'
import React, { FC } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { getLogoToken } from './WalletBalance'

interface ActionBalanceProps {
  token: SupportedTokenEnum
  balance: number
  onAction: (amount: number) => void
}

const ActionBalance: FC<ActionBalanceProps> = ({ token, balance, onAction }) => {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        padding: 16,
        backgroundColor: '#FFFFFF12',
        borderWidth: 1,
        borderColor: '#FFFFFF1A',
        borderRadius: 16,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <AppImage source={getLogoToken(token)} style={{ width: 32, height: 32 }} />
        <View>
          <AppText style={{ fontSize: 12, lineHeight: 16, fontFamily: 'Rubik_400Regular', color: '#A7A7A8' }}>
            Balance:
          </AppText>
          <AppText
            style={{ fontSize: 14, lineHeight: 20, fontFamily: 'Rubik_500Medium', color: '#FFFFFF' }}
          >{`${formatNumber(balance || 0)} ${token}`}</AppText>
        </View>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Pressable
          style={{
            paddingVertical: 8,
            paddingHorizontal: 16,
            borderColor: '#FFFFFF1A',
            borderWidth: 1,
            backgroundColor: '#FFFFFF12',
            borderRadius: 40,
          }}
          onPress={() => onAction(balance / 2)}
        >
          <AppText style={{ fontSize: 12, lineHeight: 14, color: '#FFFFFF', fontFamily: 'Rubik_500Medium' }}>
            Half
          </AppText>
        </Pressable>
        <Pressable
          style={{
            paddingVertical: 8,
            paddingHorizontal: 16,
            borderColor: '#FFFFFF1A',
            borderWidth: 1,
            backgroundColor: '#FFFFFF12',
            borderRadius: 40,
          }}
          onPress={() => onAction(balance)}
        >
          <AppText style={{ fontSize: 12, lineHeight: 14, color: '#FFFFFF', fontFamily: 'Rubik_500Medium' }}>
            Max
          </AppText>
        </Pressable>
      </View>
    </View>
  )
}

export default ActionBalance

const styles = StyleSheet.create({})
