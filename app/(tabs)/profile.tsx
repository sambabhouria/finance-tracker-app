import Header from '@/components/Header'
import ScreenWrapper from '@/components/ScreenWrapper'
import Typo from '@/components/Typo'
import { auth } from '@/config/firebase'
import { colors, radius, spacingX, spacingY } from '@/constants/theme'
import { useAuth } from '@/contexts/authContext'
import { getProfileImage } from '@/services/imageService'
import { accountOptionType } from '@/types'
import { verticalScale } from '@/utils/styling'
import { Image } from 'expo-image'
import { useRouter } from 'expo-router'
import { signOut } from 'firebase/auth'
import * as Icons from 'phosphor-react-native'
import React from 'react'
import { Alert, StyleSheet, TouchableOpacity, View } from 'react-native'
import Animated, { FadeInDown } from 'react-native-reanimated'

const Profile = () => {
  const { user } = useAuth()
  const router = useRouter()

  const handleLogout = async () => {
    await signOut(auth)
  }

  const accountOptions: accountOptionType[] = [
    {
      title: 'Edit Profile',
      routeName: '/(modals)/profileModal',
      icon: <Icons.User size={26} color={colors.white} weight="fill" />,
      bgColor: '#6366f1',
    },
    {
      title: 'Settings',
      // routeName: '/(modals)/profileModal',
      icon: <Icons.GearSix size={26} color={colors.white} weight="fill" />,
      bgColor: '#059669',
    },
    {
      title: 'Privacy Policy',
      // routeName: '/(modals)/profileModal',
      icon: <Icons.Lock size={26} color={colors.white} weight="fill" />,
      bgColor: colors.neutral600,
    },
    {
      title: 'Logout',
      routeName: '/(modals)/profileModal',
      icon: <Icons.Power size={26} color={colors.white} weight="fill" />,
      bgColor: '#e11d48',
    },
  ]

  const showLogoutAlert = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
          onPress: () => {},
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: () => {
            handleLogout()
          },
        },
      ],
      { cancelable: true }
    )
  }

  const handlePress = (option: accountOptionType): void => {
    if (option.title === 'Logout') {
      showLogoutAlert()
    }
    if (option?.routeName) router.push(option.routeName)
  }

  return (
    <ScreenWrapper>
      <View style={styles.container}>
        <Header title="Profile" style={{ marginVertical: spacingY._10 }} />
        {/* user infos */}
        <View style={styles.userInfo}>
          {/* avatar */}
          <View>
            {/* user image */}
            <Image source={getProfileImage(user?.image)} style={styles.avatar} contentFit="cover" transition={100} />
          </View>

          {/* user name  & email*/}
          <View style={styles.nameContainer}>
            <Typo size={24} fontWeight="600" color={colors.neutral100}>
              {user?.name}
            </Typo>
            <Typo size={15} color={colors.neutral400}>
              {user?.email}
            </Typo>
          </View>
        </View>
        {/* account options */}
        <View style={styles.accountOptions}>
          {accountOptions.map((option, index) => (
            <Animated.View
              entering={FadeInDown.delay(index * 50)
                .springify()
                .damping(40)}
              key={index.toString()}
              style={styles.listItem}
            >
              <TouchableOpacity style={styles.flexRow} onPress={() => handlePress(option)}>
                {/* icon */}
                {option?.icon && <View style={[styles.listIcon, { backgroundColor: option?.bgColor }]}>{option.icon}</View>}

                <Typo size={16} style={{ flex: 1 }} fontWeight={'500'}>
                  {option.title}
                </Typo>
                <Icons.CaretRight size={verticalScale(20)} color={colors.white} weight="bold" />
              </TouchableOpacity>
            </Animated.View>
          ))}
        </View>
      </View>
    </ScreenWrapper>
  )
}

export default Profile

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: spacingX._20,
  },

  userInfo: {
    marginTop: verticalScale(30),
    alignItems: 'center',
    gap: spacingY._15,
  },

  avatarContainer: {
    position: 'relative',
    alignSelf: 'center',
  },

  avatar: {
    alignSelf: 'center',
    backgroundColor: colors.neutral300,
    width: verticalScale(135),
    height: verticalScale(135),
    borderRadius: 200,
    //overflow: "hidden"
    //position: "relative"
  },

  eidtIcon: {
    position: 'absolute',
    bottom: 5,
    right: 8,
    borderRadius: 50,
    backgroundColor: colors.neutral100,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
    padding: 5,
  },
  nameContainer: {
    gap: verticalScale(4),
    alignItems: 'center',
  },
  listIcon: {
    height: verticalScale(44),
    width: verticalScale(44),
    backgroundColor: colors.neutral500,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius._15,
    borderCurve: 'continuous',
  },
  listItem: {
    marginBottom: verticalScale(17),
  },
  accountOptions: {
    marginTop: spacingY._35,
  },
  flexRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacingX._10,
  },
})
