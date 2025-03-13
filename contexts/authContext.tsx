import { auth, firestore } from '@/config/firebase'
import { AuthContextType, UserType } from '@/types'
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { createContext, useContext, useState } from 'react'

const AuthContext = createContext<AuthContextType | null>(null)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserType>(null)

  const login = async (email: string, password: string) => {
    try {
      await signInWithEmailAndPassword(auth, email, password)
      return { success: true }
    } catch (error: any) {
      let message = error.message
      return {
        success: false,
        message,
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
      return {
        success: false,
        msg,
      }
    }
  }
  const updateUserData = async (uid: string) => {
    const docRef = doc(firestore, 'users', uid)
    const docSnap = await getDoc(docRef)
    if (docSnap.exists()) {
      let data = docSnap.data()
      const userDate: UserType = {
        uid: data?.uid || null,
        email: data.email || null,
        name: data.name || null,
        image: data.image || null,
      }
      user && setUser({ ...userDate })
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
