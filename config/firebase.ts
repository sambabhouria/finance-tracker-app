// Import the functions you need from the SDKs you need
import { initializeApp } from 'firebase/app'
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries
import { getReactNativePersistence, initializeAuth } from 'firebase/auth'
// import getReactNativePersistence from '@react-native-firebase/auth'
// import { initializeAuth } from 'firebase/auth'

import AsyncStorage from '@react-native-async-storage/async-storage'
import { getFirestore } from 'firebase/firestore'

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: 'AIzaSyDfZO5YP5sjcBuzMGIf0LZfix0qZnIKQFA',
  authDomain: 'expense-tracker-a7976.firebaseapp.com',
  projectId: 'expense-tracker-a7976',
  storageBucket: 'expense-tracker-a7976.firebasestorage.app',
  messagingSenderId: '659959488163',
  appId: '1:659959488163:web:edac5b299e3b0577c66916',
}

// Initialize Firebase
const app = initializeApp(firebaseConfig)

// auth
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
})

// db
export const firestore = getFirestore(app)
