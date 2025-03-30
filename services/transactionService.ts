import { firestore } from '@/config/firebase';
import { colors } from '@/constants/theme';
import { ResponseType, TransactionType, WalletType } from '@/types';
import { getLast12Months, getLast7Days, getYearsRange } from '@/utils/common';
import { scale } from '@/utils/styling';
import { collection, deleteDoc, doc, getDoc, getDocs, orderBy, query, setDoc, Timestamp, updateDoc, where } from 'firebase/firestore';
import { uploadFileToCloudinary } from './imageService';
import { createOrUpdateWallet } from './walletService';

const updateWalletForNewTransaction = async (walletId: string, amount: number, type: string) => {
  try {
    const walletRef = doc(firestore, 'wallets', walletId);
    const walletSnapShot = await getDoc(walletRef);
    if (!walletSnapShot.exists()) {
      console.log('error updating wallet for new transaction');
      return {
        success: false,
        msg: 'Wallet not found',
      };
    }
    const walletData = walletSnapShot.data() as WalletType;
    if (type === 'expense' && walletData.amount! - amount < 0) {
      return {
        success: false,
        msg: "Selected wallet don't have enough balance",
      };
    }
    const updateType = type === 'income' ? 'totalIncome' : 'totalExpenses';
    const updatedWalletAmount = type === 'income' ? Number(walletData.amount) + amount : Number(walletData.amount) - amount;

    const updatedTotals = type === 'income' ? Number(walletData.totalIncome) + amount : Number(walletData.totalExpenses) + amount;

    updateDoc(walletRef, {
      amount: updatedWalletAmount,
      [updateType]: updatedTotals,
    });

    return {
      success: true,
    };
  } catch (error: any) {
    return {
      success: false,
      msg: error.message,
    };
  }
};

export const createOrUpdateTransaction = async (transactionData: Partial<TransactionType>): Promise<ResponseType> => {
  try {
    const { id, type, walletId, amount, image } = transactionData;

    if (!amount || amount <= 0 || !walletId || !type) {
      return {
        success: false,
        msg: 'Invalid transaction data!',
      };
    }
    if (id) {
      // TODO: Update existing transaction

      const oldTransactionSnapshot = await getDoc(doc(firestore, 'transactions', id));
      const oldTransacition = oldTransactionSnapshot.data() as TransactionType;
      const shouldRevertOriginal = oldTransacition.type !== type || oldTransacition.amount !== amount || oldTransacition.walletId !== walletId;
      if (shouldRevertOriginal) {
        let res = await revertAndUpdateWallets(oldTransacition, Number(amount), type, walletId);
        if (!res.success) return res;
      }
    } else {
      // here we update wallet for new transacion
      let response = await updateWalletForNewTransaction(walletId!, Number(amount!), type);
      if (!response.success) return response;
    }

    // verify if wallet has image
    if (image) {
      const imageUploadResponse = await uploadFileToCloudinary(image, 'transactions');
      if (!imageUploadResponse.success) {
        return { success: false, msg: imageUploadResponse.msg || 'Failed to upload the receipt' };
      }
      transactionData.image = imageUploadResponse.data;
    }

    const transactionRef = id ? doc(firestore, 'transactions', id) : doc(collection(firestore, 'transactions'));
    await setDoc(transactionRef, transactionData, { merge: true });
    return {
      success: true,
      data: { ...transactionData, id: transactionRef.id },
    };
  } catch (error: any) {
    console.log('error creating or updating transacton: ', error);
    return {
      success: false,
      msg: error.message,
    };
  }
};

const revertAndUpdateWallets = async (
  oldTransacition: TransactionType,
  newTransactionAmount: number,
  newTransactionType: string,
  newWalletId: string
): Promise<ResponseType> => {
  try {
    const originalWalletSnapShot = await getDoc(doc(firestore, 'wallets', oldTransacition.walletId));

    const originalWallet = originalWalletSnapShot.data() as WalletType;

    let newWalletSnapshot = await getDoc(doc(firestore, 'wallets', newWalletId));
    let newWallet = newWalletSnapshot.data() as WalletType;

    const revertType = oldTransacition.type === 'income' ? 'totalIncome' : 'totalExpenses';

    const revertIncomeExpense: number = oldTransacition.type === 'income' ? -Number(oldTransacition.amount) : Number(oldTransacition.amount);
    const revertedWalletAmount = Number(originalWallet.amount) + revertIncomeExpense;
    // wallet amount , after the transaction is removed

    const revertedIncomeExpenseAmount = Number(originalWallet[revertType]) - Number(oldTransacition.amount);

    if (newTransactionType === 'expense') {
      // if user tries to convert income to expense on the same wallet
      // or if the user try to increases the expense amount and dont have enough balance
      if (oldTransacition.walletId === newWalletId && revertedWalletAmount < newTransactionAmount) {
        return {
          success: false,
          msg: "The selelcted wallet don't have enough balance",
        };
      }

      // if user tries to add expense from a new wallet but the wallet dont have enough balance
      if (newWallet.amount! < newTransactionAmount) {
        return {
          success: false,
          msg: "The selelcted wallet don't have enough balance",
        };
      }
    }

    await createOrUpdateWallet({
      id: oldTransacition.walletId,
      amount: revertedWalletAmount,
      [revertType]: revertedIncomeExpenseAmount,
    });

    // revert completed
    //////////////////////////////////////////////////////////////////////////////
    // refetch new wallet beacouse we may have just update it
    newWalletSnapshot = await getDoc(doc(firestore, 'wallets', newWalletId));
    newWallet = newWalletSnapshot.data() as WalletType;

    const updateType = newTransactionType === 'income' ? 'totalIncome' : 'totalExpenses';
    const updatedTransactionAmount: number = newTransactionType === 'income' ? Number(newTransactionAmount) : -Number(newTransactionAmount);
    const newWalletAmount = Number(newWallet.amount) + updatedTransactionAmount;
    const newIncomeExpenseAmount = Number(newWallet[updateType]! + Number(newTransactionAmount));

    await createOrUpdateWallet({
      id: newWalletId,
      amount: newWalletAmount,
      [revertType]: newIncomeExpenseAmount,
    });

    return {
      success: true,
    };
  } catch (error: any) {
    return {
      success: false,
      msg: error.message,
    };
  }
};

export const deleteTransaction = async (transactionId: string, walletId: string): Promise<ResponseType> => {
  try {
    const transactionRef = doc(firestore, 'transactions', transactionId);
    const transactionSnapshot = await getDoc(transactionRef);

    if (!transactionSnapshot.exists()) {
      return {
        success: false,
        msg: 'Transaction not found!!!',
      };
    }

    const transactionData = transactionSnapshot.data() as TransactionType;
    const transactionType = transactionData.type;
    const transactionAmount = transactionData.amount;

    // fetch wallet and update amount, totalIncome or totalExpress
    const walletSnapShot = await getDoc(doc(firestore, 'wallets', walletId));
    const walletData = walletSnapShot.data() as WalletType;

    // check fields to be updated base on transaction type
    const updateType = transactionType === 'income' ? 'totalIncome' : 'totalExpenses';
    const newWalletAmount = walletData?.amount! - (transactionType === 'income' ? transactionAmount : -transactionAmount);
    const newIncomeExpenseAmount = walletData[updateType]! - transactionAmount;

    // if its expense and wallet amount can  go bellow zero
    if (transactionType === 'expense' && newWalletAmount < 0) {
      return {
        success: false,
        msg: 'You can not delete this transaction',
      };
    }

    await createOrUpdateWallet({
      id: walletId,
      amount: newWalletAmount,
      [updateType]: newIncomeExpenseAmount,
    });

    await deleteDoc(transactionRef);
    return {
      success: true,
      msg: 'Tranaction deleted successfully',
    };
  } catch (error: any) {
    return {
      success: false,
      msg: error.message,
    };
  }
};

export const fetchWeaklyStats = async (uid: string): Promise<ResponseType> => {
  try {
    const db = firestore;
    const today = new Date();
    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(sevenDaysAgo.getDay() - 7);

    const sevenDaysTransactionQuery = query(
      collection(db, 'transactions'),
      where('date', '>=', Timestamp.fromDate(sevenDaysAgo)), //remove date before seven days
      where('date', '<=', Timestamp.fromDate(today)), // remove future date
      orderBy('date', 'desc'),
      where('uid', '==', uid)
    );

    const sevenDaysTransactionQuerySnapshot = await getDocs(sevenDaysTransactionQuery);
    const weeklyData = getLast7Days();
    const transactions: TransactionType[] = [];

    // maping each transaction in day
    sevenDaysTransactionQuerySnapshot.forEach((doc) => {
      const transaction = doc.data() as TransactionType;
      transaction.id = doc.id;
      transactions.push(transaction);

      const transactionDate = (transaction.date as Timestamp).toDate().toISOString().split('T')[0]; // as specific date

      const dayDate = weeklyData.find((day) => day.date === transactionDate);

      if (dayDate) {
        if (transaction.type === 'income') {
          dayDate.income += transaction.amount;
        } else if (transaction.type === 'expense') {
          dayDate.expense += transaction.amount;
        }
      }
    });

    // takes each day and creates two entries in array

    const stats = weeklyData.flatMap((day) => [
      {
        value: day.income,
        label: day.day,
        spacing: scale(4),
        labelWidth: scale(30),
        frontColor: colors.primary,
      },
      {
        value: day.expense,
        frontColor: colors.rose,
      },
    ]);

    return {
      success: true,
      data: {
        stats,
        transactions,
      },
    };
  } catch (error) {
    return {
      success: false,
      msg: 'Error while fetching weekly stats',
    };
  }
};

export const fetchMonthlyStats = async (uid: string): Promise<ResponseType> => {
  try {
    const db = firestore;
    const today = new Date();
    const twelveMonthsAgo = new Date(today);
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);

    // define query to fetch transactions in the last 12 months
    const twelveMonthsAgoTransactionQuery = query(
      collection(db, 'transactions'),
      where('date', '>=', Timestamp.fromDate(twelveMonthsAgo)), //remove date before seven days
      where('date', '<=', Timestamp.fromDate(today)), // remove future date
      orderBy('date', 'desc'),
      where('uid', '==', uid)
    );

    const querySnapshot = await getDocs(twelveMonthsAgoTransactionQuery);
    const monthlyData = getLast12Months();
    const transactions: TransactionType[] = [];

    // Process transactions  to calculate income and expense for each month
    querySnapshot.forEach((doc) => {
      const transaction = doc.data() as TransactionType;
      transaction.id = doc.id; // include doc id in the transactions
      transactions.push(transaction);

      const transactionDate = (transaction.date as Timestamp).toDate();
      const monthName = transactionDate.toLocaleString('default', {
        month: 'short',
      });
      const shortYear = transactionDate.getFullYear().toString().slice(-2);

      const monthData = monthlyData.find((month) => month.month === `${monthName} ${shortYear}`);

      if (monthData) {
        if (transaction.type === 'income') {
          monthData.income += transaction.amount;
        } else if (transaction.type === 'expense') {
          monthData.expense += transaction.amount;
        }
      }
    });

    // takes each day and creates two entries in array

    const stats = monthlyData.flatMap((month) => [
      {
        value: month.income,
        label: month.month,
        spacing: scale(4),
        labelWidth: scale(30),
        frontColor: colors.primary,
      },
      {
        value: month.expense,
        frontColor: colors.rose,
      },
    ]);

    return {
      success: true,
      data: {
        stats,
        transactions, // include all transactions details
      },
    };
  } catch (error) {
    return {
      success: false,
      msg: 'Error while fetching monthly stats',
    };
  }
};

export const fetchYearlyStats = async (uid: string): Promise<ResponseType> => {
  try {
    const db = firestore;
    const twelveMonthsAgoTransactionQuery = query(collection(db, 'transactions'), orderBy('date', 'desc'), where('uid', '==', uid));

    const querySnapshot = await getDocs(twelveMonthsAgoTransactionQuery);
    const transactions: TransactionType[] = [];

    const firstTransaction = querySnapshot.docs.reduce((earliset, doc) => {
      const transactionDate = doc.data().date.toDate();
      return transactionDate < earliset ? transactionDate : earliset;
    }, new Date());

    const firstYear = firstTransaction.getFullYear();
    const currentYear = new Date().getFullYear();
    const yearlyData = getYearsRange(firstYear, currentYear);

    // Process transactions  to calculate income and expense for each month
    querySnapshot.forEach((doc) => {
      const transaction = doc.data() as TransactionType;
      transaction.id = doc.id; // include doc id in the transactions
      transactions.push(transaction);
      const transactionYear = (transaction.date as Timestamp).toDate().getFullYear();

      const yearData = yearlyData.find((item: any) => item.year === transactionYear.toString());

      if (yearData) {
        if (transaction.type === 'income') {
          yearData.income += transaction.amount;
        } else if (transaction.type === 'expense') {
          yearData.expense += transaction.amount;
        }
      }
    });

    // takes each day and creates two entries in array

    const stats = yearlyData.flatMap((year: any) => [
      {
        value: year.income,
        label: year.year,
        spacing: scale(4),
        labelWidth: scale(35),
        frontColor: colors.primary,
      },
      {
        value: year.expense,
        frontColor: colors.rose,
      },
    ]);

    return {
      success: true,
      data: {
        stats,
        transactions, // include all transactions details
      },
    };
  } catch (error) {
    return {
      success: false,
      msg: 'Error while fetching year stats',
    };
  }
};
