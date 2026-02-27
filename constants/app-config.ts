import { Cluster } from '@/components/cluster/cluster'
import { ClusterNetwork } from '@/components/cluster/cluster-network'
import { clusterApiUrl } from '@solana/web3.js'

export class AppConfig {
  static name = 'foresee'
  static uri = 'https://foresee.lol'
  static clusters: Cluster[] = [
    {
      id: 'mainnet-beta' as any,
      name: 'Mainnet',
      endpoint: 'https://ensofi-solanam-386b.mainnet.rpcpool.com',
      network: ClusterNetwork.Mainnet,
      active: true,
    },
    {
      id: 'solana:devnet',
      name: 'Devnet',
      endpoint: clusterApiUrl('devnet'),
      network: ClusterNetwork.Devnet,
    },
  ]
}
