import { CreateOrderInterface } from '@/models/event.model'
import { eventService } from '@/services/event-service'
import { getConnection } from '@/utils/common.utils'
import { useEmbeddedSolanaWallet } from '@privy-io/expo'
import { PublicKey, VersionedTransaction } from '@solana/web3.js'
import { isNil } from 'lodash'

const useEvent = () => {
  const { wallets } = useEmbeddedSolanaWallet()

  const handleCreateOrderEvent = async (walletAddress: string, data: CreateOrderInterface) => {
    try {
      const connection = await getConnection()

      const wallet = wallets && wallets[0]

      if (!wallet)
        return {
          txHash: '',
          messageError: 'Something went wrong!',
        }

      const walletProvider = await wallet.getProvider()

      const res = await eventService.postCreateOrderService(data)

      if (res.messageError || !res.data)
        return {
          txHash: '',
          messageError: res.messageError,
        }

      const transferFeeTxSerialized = res.data.transferFeeSystemTx

      if (!isNil(transferFeeTxSerialized)) {
        const transferFeeTx = VersionedTransaction.deserialize(
          new Uint8Array(Buffer.from(transferFeeTxSerialized, 'base64')),
        )

        const serializedMessage = Buffer.from(transferFeeTx.message.serialize())

        const { signature: serializedUserSignature } = await walletProvider.request({
          method: 'signMessage',
          params: {
            message: serializedMessage.toString(),
          },
        })

        transferFeeTx.addSignature(
          new PublicKey(walletAddress),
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
      }

      const createOrderTxSerialized = res.data.createOrderTx

      const createOrderTx = VersionedTransaction.deserialize(
        new Uint8Array(Buffer.from(createOrderTxSerialized, 'base64')),
      )

      const createOrderTxRes = await walletProvider.request({
        method: 'signAndSendTransaction',
        params: {
          transaction: createOrderTx,
          connection: connection,
          options: {
            preflightCommitment: 'confirmed',
          },
        },
      })

      if (createOrderTxRes.signature) {
        return {
          txHash: createOrderTxRes.signature,
          messageError: '',
        }
      }

      return {
        txHash: '',
        messageError: 'Something went wrong!',
      }
    } catch (error: any) {
      console.log('error', error)

      return {
        txHash: '',
        messageError: error.message,
      }
    }
  }

  const handleClaimPosition = async (walletAddress: string, positionId: string) => {
    try {
      const connection = await getConnection()

      const wallet = wallets && wallets[0]

      const res = await eventService.postClaimPositionService(positionId)

      const claimPositionTxSerialized = res?.transaction

      if (!wallet || !claimPositionTxSerialized)
        return {
          txHash: '',
          messageError: 'Something went wrong!',
        }

      const claimPositionTx = VersionedTransaction.deserialize(
        new Uint8Array(Buffer.from(claimPositionTxSerialized, 'base64')),
      )

      const serializedMessage = Buffer.from(claimPositionTx.message.serialize())

      const walletProvider = await wallet.getProvider()

      const { signature: serializedUserSignature } = await walletProvider.request({
        method: 'signMessage',
        params: {
          message: serializedMessage.toString(),
        },
      })

      claimPositionTx.addSignature(
        new PublicKey(walletAddress),
        new Uint8Array(Buffer.from(serializedUserSignature, 'base64')),
      )
      const finalTxSerialized = Buffer.from(claimPositionTx.serialize())

      const finalClaimPositionTx = VersionedTransaction.deserialize(new Uint8Array(finalTxSerialized))

      const finalClaimPositionTxRes = await walletProvider.request({
        method: 'signAndSendTransaction',
        params: {
          transaction: finalClaimPositionTx,
          connection: connection,
          options: {
            preflightCommitment: 'confirmed',
          },
        },
      })

      if (!finalClaimPositionTxRes.signature) {
        return {
          txHash: '',
          messageError: 'Something went wrong!',
        }
      }

      return {
        txHash: finalClaimPositionTxRes.signature,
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

  return { handleCreateOrderEvent, handleClaimPosition }
}

export default useEvent
