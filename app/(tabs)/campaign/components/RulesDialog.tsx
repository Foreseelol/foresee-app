import AppDialog from '@/components/app-dialog'
import { AppText } from '@/components/app-text'
import React, { FC } from 'react'
import { StyleSheet, View } from 'react-native'

const RulesDialog: FC<RulesDialogProps> = ({ isOpen, onClose, rules }) => {
  return (
    <AppDialog isOpen={isOpen} onClose={onClose}>
      <View style={styles.container}>
        <AppText style={styles.labelText}>Rules</AppText>

        <AppText style={styles.rulesText}>{rules}</AppText>
      </View>
    </AppDialog>
  )
}

export default RulesDialog

interface RulesDialogProps {
  isOpen: boolean
  onClose: () => void
  rules: string
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 24,
  },

  labelText: {
    lineHeight: 28,
    fontSize: 20,
    fontFamily: 'Rubik_600SemiBold',
  },

  rulesText: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: 'Rubik_400Regular',
    color: '#A7A7A8',
  },
})
