import { firestore } from '@/config/firebase'
import { ResponseType, WalletType } from '@/types'
import { collection, deleteDoc, doc, getDocs, query, setDoc, where, writeBatch } from 'firebase/firestore'
import { uploadFileToCloudinary } from './imageService'

export const createOrUpdateWallet = async (walletData: Partial<WalletType>): Promise<ResponseType> => {
  try {
    let walletToSave = { ...walletData }

    try {
      if (walletData.image) {
        const imageUploadResponse = await uploadFileToCloudinary(walletData.image, 'wallets')

        if (!imageUploadResponse.success) {
          return { success: false, msg: imageUploadResponse.msg || 'Failed to upload wallet image' }
        }
        //walletToSave = { ...walletData, image: imageUploadResponse.data }
        walletToSave.image = imageUploadResponse.data
      }
      // test if it's not a new wallet
      if (!walletData.id) {
        // new wallet
        walletToSave.amount = 0
        walletToSave.totalIncome = 0
        walletToSave.totalExpenses = 0
        walletToSave.created = new Date()
      }

      // update wallet in database
      const walletRef = walletData?.id ? doc(firestore, 'wallets', walletData.id) : doc(collection(firestore, 'wallets'))
      await setDoc(walletRef, walletToSave, { merge: true }) // updates only the data provided
      return { success: true, data: { ...walletToSave, id: walletRef?.id } }
    } catch (error: any) {
      return { success: false, msg: error.message }
    }
  } catch (error: any) {
    return {
      success: false,
      msg: 'Error while creating or updation wallet' + error.message,
    }
  }
}

export const deleteWallet = async (walletId: string): Promise<ResponseType> => {
  try {
    const walletRef = doc(firestore, 'wallets', walletId)
    await deleteDoc(walletRef)

    // delete all transactions relative to this wallet
    // i dont add the await , batch is running the firebase part
    deleteTransactionByWalletId(walletId)

    return {
      success: true,
      msg: 'Wallet deleted successfully',
    }
  } catch (error: any) {
    return {
      success: false,
      msg: error.message,
    }
  }
}

export const deleteTransactionByWalletId = async (walletId: string): Promise<ResponseType> => {
  try {
    let hasMoreTransactions = true
    while (hasMoreTransactions) {
      const transactionQuery = query(collection(firestore, 'transactions'), where('walletId', '==', walletId))
      const transactionSnapshot = await getDocs(transactionQuery)
      if (transactionSnapshot.size === 0) {
        hasMoreTransactions = false
        break
      }

      const batch = writeBatch(firestore)

      transactionSnapshot.forEach((transactionDoc) => {
        batch.delete(transactionDoc.ref)
      })

      await batch.commit()
      console.log(`${transactionSnapshot.size} transactions deleted in this batch`)
    }

    return {
      success: true,
      msg: 'All transaction was deleted successfully',
    }
  } catch (error: any) {
    return {
      success: false,
      msg: error.message,
    }
  }
}
