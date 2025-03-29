import Header from '@/components/Header'
import ScreenWrapper from '@/components/ScreenWrapper'
import { barData } from '@/constants/data'
import { colors, radius, spacingX, spacingY } from '@/constants/theme'
import { scale, verticalScale } from '@/utils/styling'
import SegmentedControl from '@react-native-segmented-control/segmented-control'
import React, { useState } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import { BarChart } from 'react-native-gifted-charts'

// const chatData: barDataItem[] = [{ value: 50 }, { value: 80 }, { value: 90 }, { value: 70 }]

const Statistics = () => {
  const [activeIndex, setActiveIndex] = useState(0)
  const [chatData, setChatData] = useState(barData)

  return (
    <ScreenWrapper>
      <View style={styles.container}>
        {/* header */}
        <View style={styles.header}>
          <Header title="Statistics" />
        </View>
        <ScrollView
          contentContainerStyle={{
            gap: spacingY._20,
            paddingTop: spacingY._5,
            paddingBottom: verticalScale(100),
          }}
          showsVerticalScrollIndicator={false}
        >
          <SegmentedControl
            values={['Weekly', 'Monthly', 'Yearly']}
            selectedIndex={activeIndex}
            onChange={(event) => {
              setActiveIndex(event.nativeEvent.selectedSegmentIndex)
            }}
            tintColor={colors.neutral200}
            backgroundColor={colors.neutral800}
            appearance="dark"
            activeFontStyle={styles.segmentFrontSyle}
            style={styles.segmentStyle}
            fontStyle={{ ...styles.segmentFrontSyle, color: colors.white }}
          />
          <View style={styles.chartContainer}>
            {chatData.length > 0 ? (
              <BarChart
                data={chatData}
                barWidth={scale(12)}
                spacing={scale(25)}
                roundedTop
                roundedBottom
                hideRules
                yAxisLabelPrefix="$"
                yAxisThickness={0}
                xAxisThickness={0}
                yAxisLabelWidth={scale(40)}
                yAxisTextStyle={{ color: colors.neutral350 }}
                xAxisLabelTextStyle={{
                  color: colors.neutral350,
                  fontSize: verticalScale(12),
                }}
                // noOfSections={12} => nomber to show in the axis line
                minHeight={5}
              />
            ) : (
              <View style={styles.noChart}></View>
            )}
          </View>
        </ScrollView>
      </View>
    </ScreenWrapper>
  )
}

export default Statistics

const styles = StyleSheet.create({
  chartContainer: {
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  chatLoadingContainer: {
    position: 'absolute',
    height: '100%',
    width: '100%',
    borderRadius: radius._12,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  header: {},
  noChart: {
    backgroundColor: 'rgba(0,0,0,0.6)',
    height: verticalScale(210),
  },
  searchIcon: {
    backgroundColor: colors.neutral700,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 100,
    height: verticalScale(35),
    width: verticalScale(35),
    borderCurve: 'continuous',
  },
  segmentStyle: {
    height: scale(37),
  },
  segmentFrontSyle: {
    height: verticalScale(13),
    fontWeight: 'bold',
    color: colors.black,
  },
  container: {
    paddingHorizontal: spacingX._20,
    paddingVertical: spacingY._5,
    gap: spacingY._10,
  },
})
