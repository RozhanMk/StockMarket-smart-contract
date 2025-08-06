"use client"

import type React from "react"
import { useState } from "react"
import { Settings, Save, AlertTriangle } from "lucide-react"
import { ethers } from "ethers"

interface ContractConfigProps {
  onAddressSet: (address: string) => void
}

const ContractConfig: React.FC<ContractConfigProps> = ({ onAddressSet }) => {
  const [address, setAddress] = useState<string>("")
  const [isValid, setIsValid] = useState<boolean>(false)

  const handleAddressChange = (value: string) => {
    setAddress(value)
    setIsValid(ethers.isAddress(value))
  }

  const handleSave = () => {
    if (isValid) {
      onAddressSet(address)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <div className="flex items-center gap-3 mb-4">
        <Settings className="text-orange-600 w-6 h-6" />
        <h2 className="text-xl font-semibold">Contract Configuration</h2>
      </div>

      <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-4">
        <div className="flex items-start gap-2">
          <AlertTriangle className="text-orange-600 w-5 h-5 mt-0.5" />
          <div className="text-orange-800 text-sm">
            <p className="font-medium mb-1">Contract address required</p>
            <p>Please enter your deployed StockMarket contract address on Sepolia testnet to continue.</p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label htmlFor="contractAddress" className="block text-sm font-medium text-gray-700 mb-1">
            Contract Address
          </label>
          <input
            type="text"
            id="contractAddress"
            value={address}
            onChange={(e) => handleAddressChange(e.target.value)}
            placeholder="0x1234567890123456789012345678901234567890"
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              address && !isValid ? "border-red-300 bg-red-50" : "border-gray-300"
            }`}
          />
          {address && !isValid && <p className="text-red-600 text-sm mt-1">Please enter a valid Ethereum address</p>}
        </div>

        <button
          onClick={handleSave}
          disabled={!isValid}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          <Save className="w-4 h-4" />
          Set Contract Address
        </button>
      </div>
    </div>
  )
}

export default ContractConfig
