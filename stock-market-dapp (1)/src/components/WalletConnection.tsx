"use client"

import type React from "react"
import { Wallet, Crown, Loader2 } from "lucide-react"

interface WalletConnectionProps {
  account: string
  isOwner: boolean
  loading: boolean
  onConnect: () => void
  onDisconnect: () => void
  contractAddress?: string
}

const WalletConnection: React.FC<WalletConnectionProps> = ({
  account,
  isOwner,
  loading,
  onConnect,
  onDisconnect,
  contractAddress,
}) => {
  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Wallet className="text-blue-600 w-6 h-6" />
          <h2 className="text-xl font-semibold">Wallet Connection</h2>
        </div>

        {account ? (
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{formatAddress(account)}</span>
                {isOwner && <Crown className="text-yellow-500 w-4 h-4" title="Contract Owner" />}
              </div>
              <div className="text-xs text-gray-500">Sepolia Testnet</div>
              {contractAddress && (
                <div className="text-xs text-blue-600">Contract: {formatAddress(contractAddress)}</div>
              )}
            </div>
            <button
              onClick={onDisconnect}
              className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
            >
              Disconnect
            </button>
          </div>
        ) : (
          <button
            onClick={onConnect}
            disabled={loading}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Connecting...
              </>
            ) : (
              <>
                <Wallet className="w-4 h-4" />
                Connect MetaMask
              </>
            )}
          </button>
        )}
      </div>

      {!contractAddress && (
        <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="text-yellow-800 text-sm">
            ⚠️ Contract address not set. Please update STOCK_MARKET_ADDRESS in App.tsx with your deployed contract
            address.
          </div>
        </div>
      )}
    </div>
  )
}

export default WalletConnection
