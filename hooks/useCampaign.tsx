import { PostBuyFreeTicket } from '@/models/campaign.model'
import { campaignService } from '@/services/campaign-service'
import { getConnection } from '@/utils/common.utils'
import { useEmbeddedSolanaWallet } from '@privy-io/expo'
import { PublicKey, VersionedTransaction } from '@solana/web3.js'

const useCampaign = () => {
  const { wallets } = useEmbeddedSolanaWallet()

  const handlePostBuyFreeTicket = async (data: PostBuyFreeTicket) => {
    const res = await campaignService.postBuyFreeTicketService(data)

    return res
  }

  const handleBuyTicketTransaction = async (senderAddress: string, data: PostBuyFreeTicket) => {
    try {
      const connection = await getConnection()

      const res = await campaignService.postBuyTicketService(data)

      const purchaseTxSerialized = res?.transaction
      const wallet = wallets && wallets[0]

      if (!wallet || !purchaseTxSerialized)
        return {
          txHash: '',
          messageError: 'Something went wrong!',
        }

      const purchaseTx = VersionedTransaction.deserialize(new Uint8Array(Buffer.from(purchaseTxSerialized, 'base64')))

      const serializedMessage = Buffer.from(purchaseTx.message.serialize())

      const walletProvider = await wallet.getProvider()

      const { signature: serializedUserSignature } = await walletProvider.request({
        method: 'signMessage',
        params: {
          message: serializedMessage.toString(),
        },
      })

      purchaseTx.addSignature(
        new PublicKey(senderAddress),
        new Uint8Array(Buffer.from(serializedUserSignature, 'base64')),
      )
      const finalTxSerialized = Buffer.from(purchaseTx.serialize())

      const finalPurchaseTx = VersionedTransaction.deserialize(new Uint8Array(finalTxSerialized))

      const finalPurchaseTxRes = await walletProvider.request({
        method: 'signAndSendTransaction',
        params: {
          transaction: finalPurchaseTx,
          connection: connection,
          options: {
            preflightCommitment: 'confirmed',
          },
        },
      })

      if (!finalPurchaseTxRes.signature) {
        return {
          txHash: '',
          messageError: 'Something went wrong!',
        }
      }

      return {
        txHash: finalPurchaseTxRes.signature,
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

  return { handlePostBuyFreeTicket, handleBuyTicketTransaction }
}

export default useCampaign
