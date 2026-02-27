import { AppText } from '@/components/app-text'
import { ChartIcon } from '@/components/icons'
import SpinningRefreshIcon from '@/components/spinning-refresh-icon'
import { JupiterForecastMarketResponse } from '@/models/event.model'
import { eventService } from '@/services/event-service'
import { useEventStore } from '@/stores/event-store'
import { convertLargeNumber } from '@/utils/format.utils'
import { format } from 'date-fns'
import { isNil } from 'lodash'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Pressable, StyleSheet, TouchableWithoutFeedback, View, useWindowDimensions } from 'react-native'
import { LineChart } from 'react-native-gifted-charts'

type PeriodKey = '24H' | '7D' | '30D' | 'ALL'
type PreprocessedData = {
  '24H': JupiterForecastMarketResponse[]
  '7D': JupiterForecastMarketResponse[]
  '30D': JupiterForecastMarketResponse[]
  ALL: JupiterForecastMarketResponse[]
}

const PredictionChart = () => {
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodKey>('ALL')
  const [selectedPoint, setSelectedPoint] = useState<number | null>(null)
  const { width: screenWidth } = useWindowDimensions()
  const [preprocessedData, setPreprocessedData] = useState<PreprocessedData[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const chartWidth = screenWidth - 38

  const { detailEvent } = useEventStore()

  const abortControllerRef = useRef<AbortController | null>(null)

  const topMarkets = useMemo(() => {
    if (isNil(detailEvent) || detailEvent?.markets?.length === 0) return []
    return detailEvent?.markets?.slice(0, 3) || []
  }, [detailEvent])

  const handleGetDataChart = useCallback(async () => {
    if (topMarkets.length === 0) return

    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }

    abortControllerRef.current = new AbortController()

    try {
      setIsLoading(true)
      const markets = topMarkets?.map((item) => item.marketId)

      const allData = await Promise.all(markets.map((item) => eventService.getForecastMarketAllPeriods(item)))

      if (!abortControllerRef.current?.signal.aborted && allData) {
        setPreprocessedData(allData)
      }
    } catch (error: any) {
      if (error.name !== 'AbortError') {
        console.error('Error fetching chart data:', error)
      }
    } finally {
      setIsLoading(false)
    }
  }, [topMarkets])

  useEffect(() => {
    if (!topMarkets || topMarkets.length === 0) return

    handleGetDataChart()

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handleGetDataChart])

  const handlePeriodChange = (period: PeriodKey) => {
    setSelectedPeriod(period)
    setSelectedPoint(null) // Reset selected point when changing period
  }

  const periods: { label: string; value: PeriodKey }[] = [
    {
      label: '24H',
      value: '24H',
    },
    {
      label: '7D',
      value: '7D',
    },
    {
      label: '30D',
      value: '30D',
    },
    {
      label: 'ALL',
      value: 'ALL',
    },
  ]

  const chartColors = ['#D2FF52', '#4A9EFF', '#FF6B9D']

  // Get current period data
  const allData = useMemo(() => {
    return preprocessedData.map((marketData) => marketData[selectedPeriod] || [])
  }, [preprocessedData, selectedPeriod])

  const maxDataLength = useMemo(() => {
    return Math.max(...allData.map((arr) => arr?.length || 0))
  }, [allData])

  const chartMaxValue = useMemo(() => {
    let maxVal = 0

    allData.forEach((dataArray) => {
      if (!dataArray || dataArray.length === 0) return

      dataArray.forEach((item) => {
        if (item.value > maxVal) {
          maxVal = item.value
        }
      })
    })

    return Math.ceil(maxVal) + 5
  }, [allData])

  const dataLength = maxDataLength
  const spacing = dataLength > 1 ? (chartWidth - 20) / (dataLength - 1) : 0

  const dataPointPositions = useMemo(() => {
    const positions = []
    const initialSpacing = 10
    for (let i = 0; i < dataLength; i++) {
      positions.push(initialSpacing + i * spacing)
    }
    return positions
  }, [dataLength, spacing])

  const handleChartPress = (event: any) => {
    const { locationX } = event.nativeEvent

    let closestIndex = 0
    let minDistance = Math.abs(locationX - dataPointPositions[0])

    for (let i = 1; i < dataPointPositions.length; i++) {
      const distance = Math.abs(locationX - dataPointPositions[i])
      if (distance < minDistance) {
        minDistance = distance
        closestIndex = i
      }
    }

    if (minDistance < 20) {
      setSelectedPoint(closestIndex)
    } else {
      setSelectedPoint(null)
    }
  }

  const chartData = useMemo(() => {
    const result = allData.map((dataArray) => {
      if (!dataArray || dataArray.length === 0) {
        return Array(maxDataLength)
          .fill(null)
          .map(() => ({
            value: null as any,
            hideDataPoint: true,
            showStrip: false,
          }))
      }

      const currentLength = dataArray.length
      const paddingNeeded = maxDataLength - currentLength

      const nullPadding = Array(paddingNeeded)
        .fill(null)
        .map(() => ({
          value: null as any,
          hideDataPoint: true,
          showStrip: false,
        }))

      const actualData = dataArray.map((item, index) => {
        const pointIndex = paddingNeeded + index

        return {
          value: item.value,
          dataPointText: `${item.value}%`,
          showStrip: selectedPoint === pointIndex,
          stripHeight: selectedPoint === pointIndex ? 500 : 0,
          stripWidth: 1,
          stripColor: '#5b5b5c5f',
          stripOpacity: 0.8,
          stripStrokeDashArray: [4, 4],
          dataPointHeight: selectedPoint === pointIndex ? 4 : 2,
          dataPointWidth: selectedPoint === pointIndex ? 4 : 2,
          dataPointRadius: selectedPoint === pointIndex ? 5 : 1,
          hideDataPoint: false,
        }
      })

      return [...nullPadding, ...actualData]
    })
    return result
  }, [allData, selectedPoint, maxDataLength])

  const selectedDate = useMemo(() => {
    if (selectedPoint === null) return null

    for (const dataArray of allData) {
      if (!dataArray || dataArray.length === 0) continue

      const paddingNeeded = maxDataLength - dataArray.length
      const actualIndex = selectedPoint - paddingNeeded

      if (actualIndex >= 0 && actualIndex < dataArray.length) {
        return dataArray[actualIndex].date
      }
    }

    return null
  }, [selectedPoint, allData, maxDataLength])

  const getLatestValue = useCallback((dataArray: JupiterForecastMarketResponse[] | undefined) => {
    if (!dataArray || dataArray.length === 0) return '0%'
    return `${dataArray[dataArray.length - 1].value}%`
  }, [])

  const getSelectedValue = useCallback(
    (dataArray: JupiterForecastMarketResponse[] | undefined) => {
      if (!dataArray || selectedPoint === null || dataArray.length === 0) return null

      const paddingNeeded = maxDataLength - dataArray.length
      const actualIndex = selectedPoint - paddingNeeded

      if (actualIndex < 0 || actualIndex >= dataArray.length) return null

      return `${dataArray[actualIndex].value}%`
    },
    [selectedPoint, maxDataLength],
  )

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.candidateRow}>
          {topMarkets.map((market, index) => (
            <View key={market.marketId} style={styles.candidate}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <View style={{ width: 8, height: 8, borderRadius: 8, backgroundColor: chartColors[index] }} />
                <AppText style={[styles.percentage, { color: chartColors[index] }]}>{market?.metadata?.title}</AppText>
              </View>
              <AppText style={styles.candidateName}>
                {getSelectedValue(allData[index]) || getLatestValue(allData[index])}
              </AppText>
            </View>
          ))}
        </View>
      </View>

      <View style={{ position: 'relative' }}>
        {isLoading && (
          <View
            style={{
              width: '100%',
              height: '100%',
              position: 'absolute',
              backgroundColor: '#000000c8',
              zIndex: 160,
              alignItems: 'center',
              justifyContent: 'center',
              gap: 4,
              flexDirection: 'row',
            }}
          >
            <SpinningRefreshIcon />
            <AppText style={{ fontSize: 14, color: '#ffffffc0' }}>Loading chart...</AppText>
          </View>
        )}
        <TouchableWithoutFeedback onPress={handleChartPress}>
          <View style={styles.chartContainer}>
            <LineChart
              data={chartData[0]}
              data2={chartData[1]}
              data3={chartData[2]}
              width={chartWidth}
              spacing={spacing}
              color1={chartColors[0]}
              color2={chartColors[1]}
              color3={chartColors[2]}
              thickness={2}
              stepHeight={25}
              hideDataPoints={false}
              dataPointsColor1={chartColors[0]}
              dataPointsColor2={chartColors[1]}
              dataPointsColor3={chartColors[2]}
              dataPointsRadius={1}
              dataPointsHeight={2}
              dataPointsWidth={2}
              textColor1="transparent"
              textColor2="transparent"
              textColor3="transparent"
              curved
              isAnimated={false}
              hideAxesAndRules={false}
              xAxisColor="#5b5b5cbb"
              yAxisColor="transparent"
              xAxisThickness={1}
              yAxisThickness={0}
              rulesColor="#2a2a2a83"
              rulesType="solid"
              dashWidth={4}
              dashGap={8}
              rulesThickness={1}
              hideRules={false}
              yAxisTextStyle={styles.yAxisText}
              xAxisLabelTextStyle={styles.xAxisText}
              hideYAxisText
              initialSpacing={5}
              endSpacing={0}
              noOfSections={10}
              maxValue={chartMaxValue}
              disableScroll={true}
              focusEnabled={false}
              showStripOnFocus={false}
              interpolateMissingValues={false}
            />

            {selectedPoint !== null && selectedDate && (
              <View style={[styles.dateLabel, { left: dataPointPositions[selectedPoint] - 12 }]}>
                <AppText style={styles.dateLabelText}>{format(new Date(selectedDate), 'MMM d')}</AppText>
              </View>
            )}
          </View>
        </TouchableWithoutFeedback>
      </View>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: '#000000',
          paddingTop: 16,
          position: 'relative',
          zIndex: 150,
        }}
      >
        <View style={styles.periodSelector}>
          {periods.map((period, index) => (
            <Pressable
              key={index}
              style={[styles.periodButton, selectedPeriod === period.value && styles.periodButtonActive]}
              onPress={() => handlePeriodChange(period.value)}
              disabled={isLoading || preprocessedData.length === 0}
            >
              <AppText style={[styles.periodText, selectedPeriod === period.value && styles.periodTextActive]}>
                {period.label}
              </AppText>
            </Pressable>
          ))}
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <ChartIcon color="#747475" />
          <AppText style={{ fontSize: 12, lineHeight: 14, color: '#747475' }}>
            ${convertLargeNumber((Number(detailEvent?.volumeUsd) || 0) / Math.pow(10, 6))} Vol
          </AppText>
        </View>
      </View>
    </View>
  )
}

export default PredictionChart

const styles = StyleSheet.create({
  container: {
    gap: 6,
  },
  tooltip: {
    backgroundColor: '#1F1F1F',
    borderRadius: 8,
    padding: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  tooltipDate: {
    fontSize: 11,
    color: '#8D8E8F',
    fontFamily: 'Rubik_400Regular',
    textAlign: 'center',
  },
  tooltipRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  tooltipItem: {
    flex: 1,
    gap: 2,
  },
  tooltipName: {
    fontSize: 10,
    color: '#8D8E8F',
    fontFamily: 'Rubik_400Regular',
  },
  tooltipValue: {
    fontSize: 12,
    fontFamily: 'Rubik_500Medium',
  },
  header: {
    gap: 12,
    marginBottom: 12,
  },
  candidateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 12,
  },
  candidate: {
    gap: 2,
    width: '29%',
    alignItems: 'flex-start',
  },
  candidateName: {
    fontSize: 11,
    lineHeight: 14,
    color: '#C0C0C2',
    fontFamily: 'Rubik_400Regular',
    marginLeft: 12,
  },
  percentage: {
    fontSize: 14,
    fontFamily: 'Rubik_500Medium',
    textAlign: 'left',
    lineHeight: 18,
    maxWidth: 90,
  },
  chartContainer: {
    width: '100%',
    position: 'relative',
    marginLeft: -10,
    marginBottom: -10,
  },
  yAxisText: {
    color: '#5B5B5C',
    fontSize: 4,
    fontFamily: 'Rubik_400Regular',
  },
  xAxisText: {
    color: '#5B5B5C',
    fontSize: 10,
    fontFamily: 'Rubik_400Regular',
  },
  dateLabel: {
    position: 'absolute',
    top: -14,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    zIndex: 10,
  },
  dateLabelText: {
    fontSize: 11,
    lineHeight: 14,
    color: '#ffffffa4',
    fontFamily: 'Rubik_500Medium',
    textAlign: 'center',
  },
  periodSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  periodButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  periodButtonActive: {
    backgroundColor: '#747475',
    borderRadius: 4,
  },
  periodText: {
    fontSize: 12,
    lineHeight: 14,
    color: '#5B5B5C',
    fontFamily: 'Rubik_500Medium',
  },
  periodTextActive: {
    color: '#282829',
  },
})
