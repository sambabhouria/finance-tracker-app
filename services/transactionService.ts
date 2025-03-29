import { firestore } from '@/config/firebase'
import { ResponseType, TransactionType, WalletType } from '@/types'
import { collection, deleteDoc, doc, getDoc, setDoc, updateDoc } from 'firebase/firestore'
import { uploadFileToCloudinary } from './imageService'
import { createOrUpdateWallet } from './walletService'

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

      const oldTransactionSnapshot = await getDoc(doc(firestore, 'transactions', id))
      const oldTransacition = oldTransactionSnapshot.data() as TransactionType
      const shouldRevertOriginal = oldTransacition.type !== type || oldTransacition.amount !== amount || oldTransacition.walletId !== walletId
      if (shouldRevertOriginal) {
        let res = await revertAndUpdateWallets(oldTransacition, Number(amount), type, walletId)
        if (!res.success) return res
      }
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

const revertAndUpdateWallets = async (
  oldTransacition: TransactionType,
  newTransactionAmount: number,
  newTransactionType: string,
  newWalletId: string
): Promise<ResponseType> => {
  try {
    const originalWalletSnapShot = await getDoc(doc(firestore, 'wallets', oldTransacition.walletId))

    const originalWallet = originalWalletSnapShot.data() as WalletType

    let newWalletSnapshot = await getDoc(doc(firestore, 'wallets', newWalletId))
    let newWallet = newWalletSnapshot.data() as WalletType

    const revertType = oldTransacition.type === 'income' ? 'totalIncome' : 'totalExpenses'

    const revertIncomeExpense: number = oldTransacition.type === 'income' ? -Number(oldTransacition.amount) : Number(oldTransacition.amount)
    const revertedWalletAmount = Number(originalWallet.amount) + revertIncomeExpense
    // wallet amount , after the transaction is removed

    const revertedIncomeExpenseAmount = Number(originalWallet[revertType]) - Number(oldTransacition.amount)

    if (newTransactionType === 'expense') {
      // if user tries to convert income to expense on the same wallet
      // or if the user try to increases the expense amount and dont have enough balance
      if (oldTransacition.walletId === newWalletId && revertedWalletAmount < newTransactionAmount) {
        return {
          success: false,
          msg: "The selelcted wallet don't have enough balance",
        }
      }

      // if user tries to add expense from a new wallet but the wallet dont have enough balance
      if (newWallet.amount! < newTransactionAmount) {
        return {
          success: false,
          msg: "The selelcted wallet don't have enough balance",
        }
      }
    }

    await createOrUpdateWallet({
      id: oldTransacition.walletId,
      amount: revertedWalletAmount,
      [revertType]: revertedIncomeExpenseAmount,
    })

    // revert completed
    //////////////////////////////////////////////////////////////////////////////
    // refetch new wallet beacouse we may have just update it
    newWalletSnapshot = await getDoc(doc(firestore, 'wallets', newWalletId))
    newWallet = newWalletSnapshot.data() as WalletType

    const updateType = newTransactionType === 'income' ? 'totalIncome' : 'totalExpenses'
    const updatedTransactionAmount: number = newTransactionType === 'income' ? Number(newTransactionAmount) : -Number(newTransactionAmount)
    const newWalletAmount = Number(newWallet.amount) + updatedTransactionAmount
    const newIncomeExpenseAmount = Number(newWallet[updateType]! + Number(newTransactionAmount))

    await createOrUpdateWallet({
      id: newWalletId,
      amount: newWalletAmount,
      [revertType]: newIncomeExpenseAmount,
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

export const deleteTransaction = async (transactionId: string, walletId: string): Promise<ResponseType> => {
  try {
    const transactionRef = doc(firestore, 'transactions', transactionId)
    const transactionSnapshot = await getDoc(transactionRef)

    if (!transactionSnapshot.exists()) {
      return {
        success: false,
        msg: 'Transaction not found!!!',
      }
    }

    const transactionData = transactionSnapshot.data() as TransactionType
    const transactionType = transactionData.type
    const transactionAmount = transactionData.amount

    // fetch wallet and update amount, totalIncome or totalExpress
    const walletSnapShot = await getDoc(doc(firestore, 'wallets', walletId))
    const walletData = walletSnapShot.data() as WalletType

    // check fields to be updated base on transaction type
    const updateType = transactionType === 'income' ? 'totalIncome' : 'totalExpenses'
    const newWalletAmount = walletData?.amount! - (transactionType === 'income' ? transactionAmount : -transactionAmount)
    const newIncomeExpenseAmount = walletData[updateType]! - transactionAmount

    // if its expense and wallet amount can  go bellow zero
    if (transactionType === 'expense' && newWalletAmount < 0) {
      return {
        success: false,
        msg: 'You can not delete this transaction',
      }
    }

    await createOrUpdateWallet({
      id: walletId,
      amount: newWalletAmount,
      [updateType]: newIncomeExpenseAmount,
    })

    await deleteDoc(transactionRef)
    return {
      success: true,
      msg: 'Tranaction deleted successfully',
    }
  } catch (error: any) {
    return {
      success: false,
      msg: error.message,
    }
  }
}
