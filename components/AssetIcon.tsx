import { AppText } from '@/components/app-text'
import { Colors } from '@/constants/colors'
import { ASSET_CONFIG, SupportedAsset } from '@/constants/trading.const'
import React from 'react'
import { StyleSheet, View, ViewStyle } from 'react-native'

interface AssetIconProps {
  asset: SupportedAsset
  size?: number
  showSymbol?: boolean
  style?: ViewStyle
}

const AssetIcon: React.FC<AssetIconProps> = ({ asset, size = 24, showSymbol = false, style }) => {
  const config = ASSET_CONFIG[asset]

  if (!config) {
    console.warn(`Unknown asset: ${asset}`)
    return null
  }

  const getAssetColor = (asset: SupportedAsset): string => {
    switch (asset) {
      case 'USDC':
        return '#2775CA' // USDC brand blue
      default:
        return Colors.light.tint
    }
  }

  const iconStyle = [
    styles.iconContainer,
    {
      width: size,
      height: size,
      borderRadius: size / 2,
      backgroundColor: getAssetColor(asset),
    },
    style,
  ]

  return (
    <View style={iconStyle}>
      <AppText style={[styles.iconText, { fontSize: size * 0.5 }]}>{config.symbol.substring(0, 2)}</AppText>
      {showSymbol && <AppText style={[styles.symbolText, { fontSize: size * 0.4 }]}>{config.symbol}</AppText>}
    </View>
  )
}

const styles = StyleSheet.create({
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
  },
  iconText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  symbolText: {
    color: '#666666',
    fontSize: 10,
    marginTop: 2,
  },
})

export default AssetIcon
