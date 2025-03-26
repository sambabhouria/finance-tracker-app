import { firestore } from '@/config/firebase'
import { ResponseType, TransactionType, WalletType } from '@/types'
import { collection, doc, getDoc, setDoc, updateDoc } from 'firebase/firestore'
import { uploadFileToCloudinary } from './imageService'

const updateWalletForNewTransaction = async (walletId: string, amount: number, type: string) => {
  try {
    const walletRef = doc(firestore, 'wallets', walletId)
    const walletSnapShot = await getDoc(walletRef)
    if (!walletSnapShot.exists()) {
      console.log('error updating wallet for new transaction')
      return {
        success: false,
        msg: 'Wallet not found',
      }
    }
    const walletData = walletSnapShot.data() as WalletType
    if (type === 'expense' && walletData.amount! - amount < 0) {
      return {
        success: false,
        msg: "Selected wallet don't have enough balance",
      }
    }
    const updateType = type === 'income' ? 'totalIncome' : 'totalExpenses'
    const updatedWalletAmount = type === 'income' ? Number(walletData.amount) + amount : Number(walletData.amount) - amount

    const updatedTotals = type === 'income' ? Number(walletData.totalIncome) + amount : Number(walletData.totalExpenses) + amount

    updateDoc(walletRef, {
      amount: updatedWalletAmount,
      [updateType]: updatedTotals,
    })

    return {
      success: true,
    }
  } catch (error: any) {
    return {
      success: false,
      msg: error.message,
    }
  }
}

export const createOrUpdateTransaction = async (transactionData: Partial<TransactionType>): Promise<ResponseType> => {
  try {
    const { id, type, walletId, amount, image } = transactionData

    if (!amount || amount <= 0 || !walletId || !type) {
      return {
        success: false,
        msg: 'Invalid transaction data!',
      }
    }
    if (id) {
      // TODO: Update existing transaction
    } else {
      // here we update wallet for new transacion
      let response = await updateWalletForNewTransaction(walletId!, Number(amount!), type)
      if (!response.success) return response
    }

    // verify if wallet has image
    if (image) {
      const imageUploadResponse = await uploadFileToCloudinary(image, 'transactions')
      if (!imageUploadResponse.success) {
        return { success: false, msg: imageUploadResponse.msg || 'Failed to upload the receipt' }
      }
      transactionData.image = imageUploadResponse.data
    }

    const transactionRef = id ? doc(firestore, 'transactions', id) : doc(collection(firestore, 'transactions'))
    await setDoc(transactionRef, transactionData, { merge: true })
    return {
      success: true,
      data: { ...transactionData, id: transactionRef.id },
    }
  } catch (error: any) {
    console.log('error creating or updating transacton: ', error)
    return {
      success: false,
      msg: error.message,
    }
  }
}
