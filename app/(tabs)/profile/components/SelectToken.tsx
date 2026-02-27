import { AppImage } from '@/components/app-image'
import { AppText } from '@/components/app-text'
import { SupportedTokenEnum } from '@/models/common.model'
import React, { FC } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { getLogoToken } from './WalletBalance'

interface SelectTokenDepositProps {
  action: 'deposit' | 'withdraw'
  onSelectedToken: (selectedToken: SupportedTokenEnum) => void
}

const SelectToken: FC<SelectTokenDepositProps> = ({ action, onSelectedToken }) => {
  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <AppText style={styles.title}>{action === 'deposit' ? 'Deposit' : 'Withdraw'} crypto</AppText>
        <AppText style={styles.subtitle}>Choose asset to {action}</AppText>
      </View>
      <View style={styles.tokenListContainer}>
        {Object.values(SupportedTokenEnum)
          .filter((item) => item !== SupportedTokenEnum.SOL)
          .map((item, index) => (
            <Pressable key={index} onPress={() => onSelectedToken(item)} style={styles.tokenItem}>
              <AppText>{item}</AppText>
              <AppImage source={getLogoToken(item)} style={styles.tokenIcon} />
            </Pressable>
          ))}
      </View>
    </View>
  )
}

export default SelectToken

const styles = StyleSheet.create({
  container: {
    gap: 32,
    alignItems: 'center',
  },
  headerContainer: {
    alignItems: 'center',
    gap: 4,
  },
  title: {
    lineHeight: 18,
  },
  subtitle: {
    fontSize: 12,
    fontFamily: 'Rubik_400Regular',
    color: '#A7A7A8',
  },
  tokenListContainer: {
    gap: 12,
  },
  tokenItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    padding: 18,
    borderWidth: 1,
    borderColor: '#424242',
    borderRadius: 12,
  },
  tokenIcon: {
    width: 32,
    height: 32,
  },
})
