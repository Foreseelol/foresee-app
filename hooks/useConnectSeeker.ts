import { useAuthorization } from '@/components/solana/use-authorization'
import { useMobileWallet } from '@/components/solana/use-mobile-wallet'
import { userService } from '@/services/user-service'
import { useUserStore } from '@/stores/user-store'
import bs58 from 'bs58'

const useConnectSeeker = () => {
  const { userProfile } = useUserStore()
  const { accounts } = useAuthorization()
  const { connect, signMessage } = useMobileWallet()

  const handleConnectWallet = async () => {
    let walletAddress = ''
    if (!accounts || !accounts[0].publicKey) {
      const res = await connect()

      walletAddress = res.publicKey.toBase58()
    } else {
      walletAddress = accounts[0].publicKey.toBase58()
    }

    if (userProfile?.linkedWallet?.walletAddress || !walletAddress) {
      return
    }

    const message = `Link wallet ${walletAddress} to your account user id ${userProfile?.id}`

    const messageBytes = new TextEncoder().encode(message)

    const signedMessage = await signMessage(messageBytes)

    if (!signedMessage) {
      const error = new Error('Failed to sign message')
      throw error
    }

    const signature = bs58.encode(signedMessage)

    const resPost = await userService.postLinkWalletService(walletAddress, signature)

    if (resPost) {
      await userService.fetchCurrentUser(true)
    }
  }
  return { handleConnectWallet }
}

export default useConnectSeeker
