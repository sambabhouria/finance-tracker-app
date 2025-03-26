import { colors } from '@/constants/theme'
import { ScreenWrapperProps } from '@/types'
import React from 'react'
import { Dimensions, Platform, StatusBar, StyleSheet, View } from 'react-native'

const { height } = Dimensions.get('window')

const ScreenWrapper = ({ style, children }: ScreenWrapperProps) => {
  // let paddingTop = Platform.OS === 'ios' ? height * 0.06 : 50
  // padding top zero for android to remove the empty space on android emulator
  let paddingTop = Platform.OS === 'ios' ? height * 0.06 : 0
  return (
    <View
      style={[
        {
          paddingTop,
          flex: 1,
          backgroundColor: colors.neutral900,
        },
        style,
      ]}
    >
      {/* background color for hide android header */}
      <StatusBar barStyle="light-content" backgroundColor={colors.neutral900} />
      {children}
    </View>
  )
}

export default ScreenWrapper

const styles = StyleSheet.create({})
