import { AppView } from '@/components/app-view'
import React from 'react'
import { ViewProps } from 'react-native'
import QRCode from 'react-qr-code'

export function AppQrCode({ value, style = {}, ...props }: ViewProps & { value: string }) {
  return (
    <AppView style={[{ backgroundColor: 'white', marginHorizontal: 'auto', padding: 16 }, style]} {...props}>
      <QRCode value={value} style={{ color: '#FFFFFF' }} />
    </AppView>
  )
}
