"use client"

import type React from "react"
import { useState } from "react"
import { RefreshCw, TrendingUp, Clock, Loader2 } from "lucide-react"
import { ethers } from "ethers"

interface Stock {
  name: string
  symbol: string
  price: string
  lastUpdated: string
  exists: boolean
  tokenAddress: string
}

interface StocksListProps {
  stocks: Stock[]
  contract: ethers.Contract
  account: string
  isOwner: boolean
  onRefresh: () => void
  loading: boolean
}

const StocksList: React.FC<StocksListProps> = ({ stocks, contract, account, isOwner, onRefresh, loading }) => {
  const [updatingPrice, setUpdatingPrice] = useState<string>("")
  const [purchaseAmount, setPurchaseAmount] = useState<{ [key: string]: string }>({})

  const updatePrice = async (symbol: string) => {
    if (!contract || !isOwner) return

    try {
      setUpdatingPrice(symbol)
      const tx = await contract.requestPriceUpdate(symbol)
      await tx.wait()

      // Refresh stocks after price update
      setTimeout(() => {
        onRefresh()
        setUpdatingPrice("")
      }, 2000)
    } catch (err: any) {
      console.error("Error updating price:", err)
      alert("Failed to update price: " + (err.message || "Unknown error"))
      setUpdatingPrice("")
    }
  }

  const purchaseStock = async (symbol: string, amount: string) => {
    if (!contract || !amount || Number.parseFloat(amount) <= 0) return

    try {
      const amountWei = ethers.parseUnits(amount, 18)
      const tx = await contract.purchaseStock(symbol, amountWei)
      await tx.wait()

      alert(`Successfully purchased ${amount} ${symbol} tokens!`)
      setPurchaseAmount({ ...purchaseAmount, [symbol]: "" })
    } catch (err: any) {
      console.error("Error purchasing stock:", err)
      alert("Failed to purchase stock: " + (err.message || "Unknown error"))
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <TrendingUp className="text-green-600 w-6 h-6" />
          <h2 className="text-xl font-semibold">Available Stocks</h2>
        </div>
        <button
          onClick={onRefresh}
          disabled={loading}
          className="p-2 text-gray-600 hover:text-gray-800 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-5 h-5 ${loading ? "animate-spin" : ""}`} />
        </button>
      </div>

      {loading && stocks.length === 0 ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
          <span className="ml-2 text-gray-600">Loading stocks...</span>
        </div>
      ) : stocks.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          No stocks available. {isOwner && "Add some stocks to get started!"}
        </div>
      ) : (
        <div className="space-y-4">
          {stocks.map((stock) => (
            <div key={stock.symbol} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-lg">{stock.symbol}</h3>
                  <p className="text-gray-600 text-sm">{stock.name}</p>
                </div>
                <div className="text-right">
                  <div className="text-xl font-bold text-green-600">${Number.parseFloat(stock.price).toFixed(5)}</div>
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <Clock className="w-3 h-3" />
                    {stock.lastUpdated}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 mt-4">
                {isOwner && (
                  <button
                    onClick={() => updatePrice(stock.symbol)}
                    disabled={updatingPrice === stock.symbol}
                    className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center gap-1"
                  >
                    {updatingPrice === stock.symbol ? (
                      <>
                        <Loader2 className="w-3 h-3 animate-spin" />
                        Updating...
                      </>
                    ) : (
                      <>
                        <RefreshCw className="w-3 h-3" />
                        Update Price
                      </>
                    )}
                  </button>
                )}

                <div className="flex items-center gap-2 ml-auto">
                  <input
                    type="number"
                    placeholder="Amount"
                    value={purchaseAmount[stock.symbol] || ""}
                    onChange={(e) =>
                      setPurchaseAmount({
                        ...purchaseAmount,
                        [stock.symbol]: e.target.value,
                      })
                    }
                    className="w-20 px-2 py-1 border border-gray-300 rounded text-sm"
                    step="0.01"
                    min="0"
                  />
                  <button
                    onClick={() => purchaseStock(stock.symbol, purchaseAmount[stock.symbol] || "0")}
                    disabled={!purchaseAmount[stock.symbol] || Number.parseFloat(purchaseAmount[stock.symbol]) <= 0}
                    className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700 transition-colors disabled:opacity-50"
                  >
                    Buy
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default StocksList
