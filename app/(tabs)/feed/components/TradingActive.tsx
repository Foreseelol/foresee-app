import { AppText } from '@/components/app-text'
import { useRemoteConfigFireBase } from '@/hooks/useRemoteConfigFireBase'
import { useEventStore } from '@/stores/event-store'
import React, { Fragment } from 'react'
import { View } from 'react-native'

const TradingActive = () => {
  const { tradingActive } = useEventStore()
  const { config } = useRemoteConfigFireBase()

  return !tradingActive ? (
    <View style={{ paddingHorizontal: 20, paddingVertical: 16 }}>
      <AppText
        style={{
          backgroundColor: '#FFE58F1A',
          color: '#FAAD14',
          fontSize: 12,
          fontFamily: 'Rubik_500Medium',
          paddingVertical: 4,
          paddingHorizontal: 8,
          borderRadius: 8,
          textAlign: 'center',
        }}
      >
        {config.jupiter_maintenance_message?.asString() || 'Trading paused from 03:00 - 05:00 AM ET for maintenance.'}
      </AppText>
    </View>
  ) : (
    <Fragment />
  )
}

export default TradingActive
