import { auth, firestore } from '@/config/firebase'
import { AuthContextType, UserType } from '@/types'
import { useRouter } from 'expo-router'
import { createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword } from 'firebase/auth'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { createContext, useContext, useEffect, useState } from 'react'

const AuthContext = createContext<AuthContextType | null>(null)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserType>(null)
  const router = useRouter()

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firestoreUser) => {
      if (firestoreUser) {
        setUser({
          uid: firestoreUser?.uid,
          email: firestoreUser?.email,
          name: firestoreUser?.displayName,
        })
        updateUserData(firestoreUser.uid)
        router.replace('/(tabs)')
      } else {
        setUser(null)
        // repalce so user can not go back in rout
        router.replace('/(auth)/welcome')
      }
    })
    return () => unsub()
  }, [])

  const login = async (email: string, password: string) => {
    try {
      await signInWithEmailAndPassword(auth, email, password)
      return { success: true }
    } catch (error: any) {
      let message = error.message
      if (message.includes('(auth/invalid-email)')) {
        message = 'Invalid Email'
      }
      if (message.includes('(auth/invalid-credential)')) {
        message = 'Invalid Credential'
      }
      return {
        success: false,
        msg: message,
      }
    }
  }

  const register = async (email: string, password: string, name: string) => {
    try {
      const response = await createUserWithEmailAndPassword(auth, email, password)
      await setDoc(doc(firestore, 'users', response?.user.uid), {
        name,
        email,
        userId: response?.user?.uid,
      })

      return {
        success: true,
        userId: response?.user?.uid,
      }
    } catch (error: any) {
      let msg = error.message
      if (msg.includes('(auth/invalid-email)')) {
        msg = 'Invali Email'
      }
      if (msg.includes('(auth/email-already-in-use)')) {
        msg = 'Email Already in use'
      }

      return {
        success: false,
        msg,
      }
    }
  }
  const updateUserData = async (uid: string) => {
    try {
      const docRef = doc(firestore, 'users', uid)
      const docSnap = await getDoc(docRef)

      if (docSnap.exists()) {
        let data = docSnap.data()
        const userDate: UserType = {
          uid: data?.userId || null,
          email: data.email || null,
          name: data.name || null,
          image: data.image || null,
        }
        setUser({ ...userDate })
      }
    } catch (error: any) {
      let message = error.message
      console.log(message)
    }
  }

  const contextValue: AuthContextType = {
    user,
    setUser,
    login,
    register,
    updateUserData,
  }

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
}

// This hook can be used to access the user infos.
export const useAuth = (): AuthContextType => {
  const constext = useContext(AuthContext)
  if (!constext) {
    throw new Error('useAuth must be wrapped in a AuthProvider')
  }
  return constext
}
