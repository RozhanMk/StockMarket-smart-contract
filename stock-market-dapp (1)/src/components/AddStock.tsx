"use client"

import type React from "react"
import { useState } from "react"
import { Plus, Loader2 } from "lucide-react"
import type { ethers } from "ethers"

interface AddStockProps {
  contract: ethers.Contract
  onStockAdded: () => void
}

const AddStock: React.FC<AddStockProps> = ({ contract, onStockAdded }) => {
  const [stockName, setStockName] = useState<string>("")
  const [stockSymbol, setStockSymbol] = useState<string>("")
  const [loading, setLoading] = useState<boolean>(false)

  const addStock = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!contract || !stockName.trim() || !stockSymbol.trim()) return

    try {
      setLoading(true)
      const tx = await contract.addStock(stockName.trim(), stockSymbol.trim().toUpperCase())
      await tx.wait()

      alert(`Successfully added ${stockSymbol.toUpperCase()} stock!`)
      setStockName("")
      setStockSymbol("")
      onStockAdded()
    } catch (err: any) {
      console.error("Error adding stock:", err)
      alert("Failed to add stock: " + (err.message || "Unknown error"))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center gap-3 mb-6">
        <Plus className="text-blue-600 w-6 h-6" />
        <h2 className="text-xl font-semibold">Add New Stock</h2>
      </div>

      <form onSubmit={addStock} className="space-y-4">
        <div>
          <label htmlFor="stockName" className="block text-sm font-medium text-gray-700 mb-1">
            Stock Name
          </label>
          <input
            type="text"
            id="stockName"
            value={stockName}
            onChange={(e) => setStockName(e.target.value)}
            placeholder="e.g., Apple Inc."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          />
        </div>

        <div>
          <label htmlFor="stockSymbol" className="block text-sm font-medium text-gray-700 mb-1">
            Stock Symbol
          </label>
          <input
            type="text"
            id="stockSymbol"
            value={stockSymbol}
            onChange={(e) => setStockSymbol(e.target.value.toUpperCase())}
            placeholder="e.g., AAPL"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            maxLength={10}
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading || !stockName.trim() || !stockSymbol.trim()}
          className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Adding Stock...
            </>
          ) : (
            <>
              <Plus className="w-4 h-4" />
              Add Stock
            </>
          )}
        </button>
      </form>
    </div>
  )
}

export default AddStock
