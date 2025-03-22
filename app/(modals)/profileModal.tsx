import BackButton from '@/components/BackButton'
import Button from '@/components/Button'
import Header from '@/components/Header'
import Input from '@/components/Input'
import ModalWraaper from '@/components/ModalWraaper'
import Typo from '@/components/Typo'
import { colors, spacingX, spacingY } from '@/constants/theme'
import { useAuth } from '@/contexts/authContext'
import { getProfileImage } from '@/services/imageService'
import { updateUserService } from '@/services/userService'
import { UserDataType } from '@/types'
import { scale, verticalScale } from '@/utils/styling'
import { Image } from 'expo-image'
import * as ImagePicker from 'expo-image-picker'
import { useRouter } from 'expo-router'
import * as Icons from 'phosphor-react-native'
import React, { useEffect, useState } from 'react'
import { Alert, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native'

//2h30m
const ProfileModal = () => {
  const { user, updateUserData } = useAuth()
  const [userData, setUserData] = useState<UserDataType>({
    name: '',
    image: '',
  })
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const onSubmit = async () => {
    let { name, image } = userData
    if (!name.trim()) {
      Alert.alert('User', 'Please fill all the fields')
      return
    }
    setLoading(true)
    // const res = await updateUserService(user?.uid || '', { name, image })
    const res = await updateUserService(user?.uid || '', userData)
    setLoading(false)
    if (res.success) {
      // Alert.alert('User', 'Profile updated successfully')
      // update the user context or state
      updateUserData(user?.uid || '')
      router.back()
    } else {
      Alert.alert('User', res.msg)
    }
  }

  const onPickImage = async () => {
    // No permissions request is necessary for launching the image library
    let result = await ImagePicker.launchImageLibraryAsync({
      // mediaTypes: ['images', 'videos'],
      mediaTypes: ['images'],
      // allowsEditing: true,
      aspect: [4, 3],
      quality: 0.5,
    })

    // console.log(result.assets[0])

    if (!result.canceled) {
      setUserData({ ...userData, image: result.assets[0] })
    }
  }

  useEffect(() => {
    setUserData({
      name: user?.name || '',
      image: user?.image || '',
    })
  }, [])

  return (
    <ModalWraaper>
      <View style={styles.container}>
        <Header title="Update Profile" leftIcon={<BackButton />} style={{ marginBottom: spacingY._10 }} />
        {/* form */}
        <ScrollView contentContainerStyle={styles.form}>
          <View style={styles.avatarContainer}>
            <Image source={getProfileImage(userData?.image)} style={styles.avatar} contentFit="cover" transition={100} />
            <TouchableOpacity style={styles.editIcon} onPress={onPickImage}>
              <Icons.Pencil size={verticalScale(20)} color={colors.neutral800} />
            </TouchableOpacity>
          </View>
          <View style={styles.inputContainer}>
            <Typo color={colors.neutral200}>Name</Typo>
            <Input placeholder="Name" value={userData?.name} onChangeText={(value) => setUserData({ ...userData, name: value })} />
          </View>
        </ScrollView>
      </View>
      <View style={styles.footer}>
        <Button style={{ flex: 1 }} onPress={onSubmit} loading={loading}>
          <Typo color={colors.black} fontWeight={'700'}>
            Update
          </Typo>
        </Button>
      </View>
    </ModalWraaper>
  )
}

export default ProfileModal

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: spacingY._20,
    // paddingVertical: spacingY._30,
  },
  footer: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: spacingX._20,
    gap: scale(12),
    paddingTop: spacingY._15,
    borderTopColor: colors.neutral700,
    marginBottom: spacingY._5,
    borderTopWidth: 1,
  },
  form: {
    gap: spacingY._30,
    marginTop: spacingY._15,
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
    borderWidth: 1,
    borderColor: colors.neutral500,
    // overflow: 'hidden',
    // position: 'relative',
  },
  editIcon: {
    position: 'absolute',
    bottom: spacingY._5,
    right: spacingY._7,
    borderRadius: 100,
    backgroundColor: colors.neutral100,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
    padding: spacingY._7,
  },
  inputContainer: {
    gap: spacingY._10,
  },
})
