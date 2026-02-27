import React, { PropsWithChildren } from 'react'
import { ScrollView, ScrollViewProps } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

export function AppPage({ children, style, ...props }: PropsWithChildren<ScrollViewProps>) {
  return (
    <ScrollView style={{ flex: 1 }} {...props}>
      <SafeAreaView style={[{ flex: 1, gap: 16, paddingHorizontal: 16, paddingVertical: 20 }, style]}>
        {children}
      </SafeAreaView>
    </ScrollView>
  )
}
