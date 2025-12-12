import AsyncStorage from '@react-native-async-storage/async-storage'

const FIRST_SIGN_IN_KEY = '@foresee_first_sign_in'

export const storageHelper = {
  setFirstSignIn: async (value: boolean) => {
    try {
      await AsyncStorage.setItem(FIRST_SIGN_IN_KEY, JSON.stringify(value))
    } catch (error) {
      console.error('Failed to save first sign in flag:', error)
    }
  },

  getFirstSignIn: async (): Promise<boolean> => {
    try {
      const value = await AsyncStorage.getItem(FIRST_SIGN_IN_KEY)
      return value ? JSON.parse(value) : false
    } catch (error) {
      console.error('Failed to get first sign in flag:', error)
      return false
    }
  },

  clearFirstSignIn: async () => {
    try {
      await AsyncStorage.removeItem(FIRST_SIGN_IN_KEY)
    } catch (error) {
      console.error('Failed to clear first sign in flag:', error)
    }
  },
}
