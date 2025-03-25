import { colors, spacingX, spacingY } from '@/constants/theme'
import { TransactionListType } from '@/types'
import { verticalScale } from '@/utils/styling'
import { FlashList } from '@shopify/flash-list'
import React from 'react'
import { StyleSheet, View } from 'react-native'
import Loading from './Loading'
import TransactionItem from './TransactionItem'
import Typo from './Typo'

const TransactionList = ({ data, title, loading, emptyListMessage }: TransactionListType) => {
  const handleClick = (item: any) => {
    // TODO: open transacion details
  }

  return (
    <View style={styles.container}>
      {title && (
        <Typo size={20} fontWeight={'500'}>
          {title}
        </Typo>
      )}
      <View style={styles.list}>
        <FlashList data={data} renderItem={({ item, index }) => <TransactionItem item={item} index={index} handleClick={handleClick} />} estimatedItemSize={60} />
      </View>
      {!loading && data.length === 0 && (
        <Typo size={15} color={colors.neutral400} style={{ textAlign: 'center', marginTop: spacingX._15 }}>
          {emptyListMessage}
        </Typo>
      )}
      {loading && (
        <View style={{ top: verticalScale(100) }}>
          <Loading />
        </View>
      )}
    </View>
  )
}

export default TransactionList

const styles = StyleSheet.create({
  container: {
    gap: spacingY._17,
    //  flex:1,
    //  backgroundColor: "red"
  },
  list: {
    minHeight: 3,
  },
})
