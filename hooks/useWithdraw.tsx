import { userService } from '@/services/user-service'
import { getConnection } from '@/utils/common.utils'
import { useEmbeddedSolanaWallet } from '@privy-io/expo'
import { PublicKey, VersionedTransaction } from '@solana/web3.js'

const useWithdraw = () => {
  const { wallets } = useEmbeddedSolanaWallet()

  const handleWithdraw = async (
    senderAddress: string,
    receiveAddress: string,
    withdrawAmount: number,
    tokenAddress: string,
  ) => {
    try {
      const connection = await getConnection()

      const res = await userService.postWithdrawService(receiveAddress, withdrawAmount, tokenAddress)

      const transferFeeTxSerialized = res?.transaction
      const wallet = wallets && wallets[0]

      if (!wallet || !transferFeeTxSerialized)
        return {
          txHash: '',
          messageError: 'Something went wrong!',
        }

      const transferFeeTx = VersionedTransaction.deserialize(
        new Uint8Array(Buffer.from(transferFeeTxSerialized, 'base64')),
      )

      const serializedMessage = Buffer.from(transferFeeTx.message.serialize())

      const walletProvider = await wallet.getProvider()

      const { signature: serializedUserSignature } = await walletProvider.request({
        method: 'signMessage',
        params: {
          message: serializedMessage.toString(),
        },
      })

      transferFeeTx.addSignature(
        new PublicKey(senderAddress),
        new Uint8Array(Buffer.from(serializedUserSignature, 'base64')),
      )
      const finalTxSerialized = Buffer.from(transferFeeTx.serialize())

      const finalTransferFeeTx = VersionedTransaction.deserialize(new Uint8Array(finalTxSerialized))

      const finalTransferFeeTxRes = await walletProvider.request({
        method: 'signAndSendTransaction',
        params: {
          transaction: finalTransferFeeTx,
          connection: connection,
          options: {
            preflightCommitment: 'confirmed',
          },
        },
      })

      if (!finalTransferFeeTxRes.signature) {
        return {
          txHash: '',
          messageError: 'Something went wrong!',
        }
      }

      return {
        txHash: finalTransferFeeTxRes.signature,
        messageError: '',
      }
    } catch (error: any) {
      console.log('error', error)
      return {
        txHash: '',
        messageError: error.message || 'Transaction failed',
      }
    }
  }

  return {
    handleWithdraw,
  }
}

export default useWithdraw
