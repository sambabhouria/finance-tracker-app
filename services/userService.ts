import { firestore } from '@/config/firebase'
import { ResponseType, UserDataType } from '@/types'
import { doc, updateDoc } from 'firebase/firestore'

export const updateUserService = async (uid: string, updatedData: UserDataType): Promise<ResponseType> => {
  try {
    // image upload logic here
    const userRef = doc(firestore, 'users', uid)
    await updateDoc(userRef, updatedData)
    // here we can fetch and update the user context or state we have all already do it in the authContext
    return { success: true, msg: 'User updated successfully' }
  } catch (error: any) {
    return { success: false, msg: error.message }
  }
}
