import { TransactionType } from '@/types'
import { doc, getDoc } from 'firebase/firestore'
import { firebase } from './../node_modules/@react-native-firebase/auth/lib/index.d'

const updateWalletForNewTransaction = async (walletId: string, amount: string, type: string) => {
  try {
    const walletRef = doc(firebase, 'wallets', walletId)
    const walletSnapShot = await getDoc(walletRef)
    if (!walletSnapShot.exists()) {
      console.log('error updating wallet for new transaction')
      return {
        success: false,
        msg: 'Wallet not found',
      }
    }
  } catch (error: any) {
    return {
      success: false,
      msg: error.message,
    }
  }
}

export const createOrUpdateTransaction = async (transactionData: Partial<TransactionType>) => {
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
      // TODO: update wallet for new transacion
      // update
    }
  } catch (error: any) {
    return {
      success: false,
      msg: error.message,
    }
  }
}
