import Header from '@/components/Header';
import Loading from '@/components/Loading';
import ScreenWrapper from '@/components/ScreenWrapper';
import TransactionList from '@/components/TransactionList';
import { colors, radius, spacingX, spacingY } from '@/constants/theme';
import { useAuth } from '@/contexts/authContext';
import { fetchMonthlyStats, fetchWeaklyStats, fetchYearlyStats } from '@/services/transactionService';
import { scale, verticalScale } from '@/utils/styling';
import SegmentedControl from '@react-native-segmented-control/segmented-control';
import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { BarChart } from 'react-native-gifted-charts';

// const chatData: barDataItem[] = [{ value: 50 }, { value: 80 }, { value: 90 }, { value: 70 }]

const Statistics = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  // const [chatData, setChatData] = useState(barData);
  const [chatData, setChatData] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [chartLoading, setChartLoading] = useState(false);
  const { user } = useAuth();

  async function getWeeklyStats(): Promise<void> {
    setChartLoading(true);
    let response = await fetchWeaklyStats(user?.uid as string);
    setChartLoading(false);
    if (response.success) {
      setChatData(response.data.stats);
      setTransactions(response.data.transactions);
    } else {
      Alert.alert('Error', response.msg);
    }
  }

  async function getMonthlyStats(): Promise<void> {
    setChartLoading(true);
    let response = await fetchMonthlyStats(user?.uid as string);
    setChartLoading(false);
    if (response.success) {
      setChatData(response.data.stats);
      setTransactions(response.data.transactions);
    } else {
      Alert.alert('Error', response.msg);
    }
  }
  async function getYearStats(): Promise<void> {
    setChartLoading(true);
    let response = await fetchYearlyStats(user?.uid as string);
    setChartLoading(false);
    if (response.success) {
      setChatData(response.data.stats);
      setTransactions(response.data.transactions);
    } else {
      Alert.alert('Error', response.msg);
    }
  }

  useEffect(() => {
    const fetchData = async () => {
      switch (activeIndex) {
        case 0:
          await getWeeklyStats();
          break;
        case 1:
          await getMonthlyStats();
          break;
        case 2:
          await getYearStats();
          break;
        default:
          await getWeeklyStats();
          break;
      }
    };
    fetchData();
  }, [activeIndex]);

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
              setActiveIndex(event.nativeEvent.selectedSegmentIndex);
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
                spacing={[1, 2].includes(activeIndex) ? scale(25) : scale(16)}
                roundedTop
                roundedBottom
                hideRules
                yAxisLabelPrefix="$"
                yAxisThickness={0}
                xAxisThickness={0}
                yAxisLabelWidth={[1, 2].includes(activeIndex) ? scale(40) : scale(35)}
                yAxisTextStyle={{ color: colors.neutral350 }}
                xAxisLabelTextStyle={{
                  color: colors.neutral350,
                  fontSize: verticalScale(12),
                }}
                // noOfSections={12} => nomber to show in the axis line
                // hideYAxisText // to hide vertical labe
                minHeight={5}
                isAnimated
                animationDuration={1000}
              />
            ) : (
              <View style={styles.noChart}></View>
            )}
            {chartLoading && (
              <View style={styles.chatLoadingContainer}>
                <Loading color={colors.white} />
              </View>
            )}
          </View>
          {/* transacions */}
          <View>
            <TransactionList title="Transactions" emptyListMessage="No Transaction found" data={transactions} />
          </View>
        </ScrollView>
      </View>
    </ScreenWrapper>
  );
};

export default Statistics;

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
});
