import { firestore } from '@/config/firebase'
import { ResponseType, UserDataType } from '@/types'
import { doc, updateDoc } from 'firebase/firestore'
import { uploadFileToCloudinary } from './imageService'

export const updateUserService = async (uid: string, updatedData: UserDataType): Promise<ResponseType> => {
  try {
    if (updatedData.image && typeof updatedData.image === 'object') {
      const imageUploadResponse = await uploadFileToCloudinary(updatedData.image, 'users')

      if (!imageUploadResponse.success) {
        return { success: false, msg: imageUploadResponse.msg || 'Failed to upload image' }
      }
      updatedData = { ...updatedData, image: imageUploadResponse.data }
      // updatedData.image = imageUploadResponse.data
    }
    // ici on met a jour les données de l'utilisateur
    const userRef = doc(firestore, 'users', uid)
    await updateDoc(userRef, updatedData)
    // here we can fetch and update the user context or state we have all already do it in the authContext
    return { success: true, msg: 'User updated successfully' }
  } catch (error: any) {
    return { success: false, msg: error.message }
  }
}
