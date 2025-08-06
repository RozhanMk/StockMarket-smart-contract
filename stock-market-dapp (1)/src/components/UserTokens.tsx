"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Coins, Loader2 } from "lucide-react"
import { ethers } from "ethers"
import { STOCK_TOKEN_ABI } from "../contracts/abis"

interface Stock {
  name: string
  symbol: string
  price: string
  lastUpdated: string
  exists: boolean
  tokenAddress: string
}

interface UserTokensProps {
  stocks: Stock[]
  account: string
  provider: ethers.BrowserProvider | null
}

interface TokenBalance {
  symbol: string
  balance: string
  value: string
}

const UserTokens: React.FC<UserTokensProps> = ({ stocks, account, provider }) => {
  const [tokenBalances, setTokenBalances] = useState<TokenBalance[]>([])
  const [loading, setLoading] = useState<boolean>(false)

  useEffect(() => {
    if (stocks.length > 0 && account && provider) {
      loadTokenBalances()
    }
  }, [stocks, account, provider])

  const loadTokenBalances = async () => {
    if (!provider || !account) return

    try {
      setLoading(true)
      const balances: TokenBalance[] = []

      for (const stock of stocks) {
        try {
          const tokenContract = new ethers.Contract(stock.tokenAddress, STOCK_TOKEN_ABI, provider)

          const balance = await tokenContract.balanceOf(account)
          const balanceFormatted = ethers.formatUnits(balance, 18)
          const value = (Number.parseFloat(balanceFormatted) * Number.parseFloat(stock.price)).toFixed(2)

          if (Number.parseFloat(balanceFormatted) > 0) {
            balances.push({
              symbol: stock.symbol,
              balance: Number.parseFloat(balanceFormatted).toFixed(4),
              value: value,
            })
          }
        } catch (err) {
          console.error(`Error loading balance for ${stock.symbol}:`, err)
        }
      }

      setTokenBalances(balances)
    } catch (err) {
      console.error("Error loading token balances:", err)
    } finally {
      setLoading(false)
    }
  }

  const totalValue = tokenBalances.reduce((sum, token) => sum + Number.parseFloat(token.value), 0)

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center gap-3 mb-6">
        <Coins className="text-purple-600 w-6 h-6" />
        <h2 className="text-xl font-semibold">Your Stock Tokens</h2>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
          <span className="ml-2 text-gray-600">Loading balances...</span>
        </div>
      ) : tokenBalances.length === 0 ? (
        <div className="text-center py-8 text-gray-500">You don't own any stock tokens yet.</div>
      ) : (
        <div className="space-y-4">
          <div className="bg-gray-50 rounded-lg p-4 mb-4">
            <div className="text-sm text-gray-600">Total Portfolio Value</div>
            <div className="text-2xl font-bold text-green-600">${totalValue.toFixed(2)}</div>
          </div>

          {tokenBalances.map((token) => (
            <div key={token.symbol} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold">{token.symbol}</h3>
                  <p className="text-sm text-gray-600">{token.balance} tokens</p>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-green-600">${token.value}</div>
                  <div className="text-xs text-gray-500">Current Value</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default UserTokens
