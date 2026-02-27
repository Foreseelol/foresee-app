import { userService } from '@/services/user-service'
import { getConnection } from '@/utils/common.utils'
import { useEmbeddedSolanaWallet } from '@privy-io/expo'
import { PublicKey, VersionedTransaction } from '@solana/web3.js'

const useSwapBalance = () => {
  const { wallets } = useEmbeddedSolanaWallet()

  const handleSwapBalance = async (
    walletAddress: string,
    inTokenAddress: string,
    outTokenAddress: string,
    amount: number,
  ) => {
    try {
      const connection = await getConnection()

      const wallet = wallets && wallets[0]

      const swapTransaction = await userService.swapTransactionService(inTokenAddress, outTokenAddress, amount)

      if (!wallet || !swapTransaction)
        return {
          txHash: '',
          messageError: 'Something went wrong!',
        }

      const swapTx = VersionedTransaction.deserialize(new Uint8Array(Buffer.from(swapTransaction, 'base64')))

      const serializedMessage = Buffer.from(swapTx.message.serialize())

      const walletProvider = await wallet.getProvider()

      const { signature: serializedUserSignature } = await walletProvider.request({
        method: 'signMessage',
        params: {
          message: serializedMessage.toString(),
        },
      })

      swapTx.addSignature(new PublicKey(walletAddress), new Uint8Array(Buffer.from(serializedUserSignature, 'base64')))
      const finalTxSerialized = Buffer.from(swapTx.serialize())

      const finalSwapTx = VersionedTransaction.deserialize(new Uint8Array(finalTxSerialized))

      const finalSwapTxRes = await walletProvider.request({
        method: 'signAndSendTransaction',
        params: {
          transaction: finalSwapTx,
          connection: connection,
          options: {
            preflightCommitment: 'confirmed',
          },
        },
      })

      if (!finalSwapTxRes.signature) {
        return {
          txHash: '',
          messageError: 'Something went wrong!',
        }
      }

      return {
        txHash: finalSwapTxRes.signature,
        messageError: '',
      }
    } catch (error: any) {
      console.log('error', error)

      return {
        txHash: '',
        messageError: error.message,
      }
    }
  }

  return { handleSwapBalance }
}

export default useSwapBalance
