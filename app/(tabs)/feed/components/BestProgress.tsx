import { AppText } from '@/components/app-text'
import React, { FC } from 'react'
import { StyleSheet, View } from 'react-native'

const BestProgress: FC<BestProgressProps> = ({ betYesPercent, betNoPercent }) => {
  return (
    <View style={styles.progressContainer}>
      <AppText style={styles.percentageText}>{betYesPercent}%</AppText>
      <View style={styles.progressBarWrapper}>
        <View style={styles.progressBarBackground}>
          <View style={[styles.progressBarFill, { width: `${betYesPercent}%` }]} />
        </View>
      </View>
      <AppText style={styles.percentageText}>{betNoPercent}%</AppText>
    </View>
  )
}

export default BestProgress

interface BestProgressProps {
  betYesPercent: number
  betNoPercent: number
}

const styles = StyleSheet.create({
  progressContainer: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  percentageText: {
    fontSize: 12,
    lineHeight: 18,
    color: '#FFFFFF',
    fontFamily: 'Rubik_600SemiBold',
  },
  progressBarWrapper: {
    padding: 4,
    borderWidth: 1,
    borderColor: '#5B5B5C',
    borderRadius: 8,
    width: 'auto',
    flex: 1,
  },
  progressBarBackground: {
    height: 6,
    backgroundColor: '#1F18F2',
    borderRadius: 8,
    position: 'relative',
  },
  progressBarFill: {
    position: 'absolute',
    height: 6,
    borderBottomLeftRadius: 8,
    borderTopLeftRadius: 8,
    backgroundColor: '#D2FF52',
    top: 0,
    left: 0,
  },
})
