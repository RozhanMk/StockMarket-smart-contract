"use client"

import type React from "react"

import { useState, useEffect, useCallback } from "react"
import { ethers } from "ethers"
import { TrendingUp, AlertCircle } from "lucide-react"
import WalletConnection from "./components/WalletConnection"
import StocksList from "./components/StocksList"
import UserTokens from "./components/UserTokens"
import AddStock from "./components/AddStock"
import ContractConfig from "./components/ContractConfig"
import { STOCK_MARKET_ABI } from "./contracts/abis"

// Client-only wrapper to prevent hydration issues
function ClientOnly({ children }: { children: React.ReactNode }) {
  const [hasMounted, setHasMounted] = useState(false)

  useEffect(() => {
    setHasMounted(true)
  }, [])

  if (!hasMounted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading DApp...</p>
        </div>
      </div>
    )
  }

  return <>{children}</>
}

const SEPOLIA_CHAIN_ID = "0xaa36a7" // 11155111 in hex
const STOCK_MARKET_ADDRESS_KEY = "0x2b0C1D175768Fca9461A6f2742caFd6c174a2036"

interface Stock {
  name: string
  symbol: string
  price: string
  lastUpdated: string
  exists: boolean
  tokenAddress: string
}

function App() {
  const [provider, setProvider] = useState<ethers.BrowserProvider | null>(null)
  const [signer, setSigner] = useState<ethers.JsonRpcSigner | null>(null)
  const [account, setAccount] = useState<string>("")
  const [contract, setContract] = useState<ethers.Contract | null>(null)
  const [isOwner, setIsOwner] = useState<boolean>(false)
  const [stocks, setStocks] = useState<Stock[]>([])
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string>("")
  const [contractAddress, setContractAddress] = useState<string>("")

  // Load contract address from localStorage on mount
  useEffect(() => {
    const savedAddress = localStorage.getItem(STOCK_MARKET_ADDRESS_KEY)
    if (savedAddress && ethers.isAddress(savedAddress)) {
      setContractAddress(savedAddress)
    }
  }, [])

  // Initialize Web3 provider
  useEffect(() => {
    if (typeof window !== "undefined" && window.ethereum) {
      const web3Provider = new ethers.BrowserProvider(window.ethereum)
      setProvider(web3Provider)
    }
  }, [])

  // Initialize contract when address and provider are available
  useEffect(() => {
    if (provider && contractAddress && account) {
      initializeContract()
    }
  }, [provider, contractAddress, account])

  const initializeContract = async () => {
    if (!provider || !contractAddress || !account) return

    try {
      const signer = await provider.getSigner()
      setSigner(signer)

      const stockMarketContract = new ethers.Contract(contractAddress, STOCK_MARKET_ABI, signer)
      setContract(stockMarketContract)

      // Check if current user is owner
      const owner = await stockMarketContract.owner()
      setIsOwner(owner.toLowerCase() === account.toLowerCase())
    } catch (err) {
      console.error("Error initializing contract:", err)
      setError("Failed to initialize contract. Please check the contract address.")
    }
  }

  const connectWallet = async () => {
    if (typeof window === "undefined" || !window.ethereum) {
      setError("MetaMask is not installed")
      return
    }

    try {
      setLoading(true)
      setError("")

      // Request account access
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      })

      // Check if we're on Sepolia
      const chainId = await window.ethereum.request({ method: "eth_chainId" })
      if (chainId !== SEPOLIA_CHAIN_ID) {
        try {
          await window.ethereum.request({
            method: "wallet_switchEthereumChain",
            params: [{ chainId: SEPOLIA_CHAIN_ID }],
          })
        } catch (switchError: any) {
          if (switchError.code === 4902) {
            // Chain not added to MetaMask
            await window.ethereum.request({
              method: "wallet_addEthereumChain",
              params: [
                {
                  chainId: SEPOLIA_CHAIN_ID,
                  chainName: "Sepolia Test Network",
                  nativeCurrency: {
                    name: "SepoliaETH",
                    symbol: "SEP",
                    decimals: 18,
                  },
                  rpcUrls: ["https://sepolia.infura.io/v3/"],
                  blockExplorerUrls: ["https://sepolia.etherscan.io/"],
                },
              ],
            })
          }
        }
      }

      setAccount(accounts[0])
    } catch (err: any) {
      setError(err.message || "Failed to connect wallet")
    } finally {
      setLoading(false)
    }
  }

  const disconnectWallet = () => {
    setAccount("")
    setProvider(null)
    setSigner(null)
    setContract(null)
    setIsOwner(false)
    setStocks([])
  }

  const loadStocks = useCallback(async () => {
    if (!contract) return

    try {
      setLoading(true)
      // For demo purposes, we'll try to load some common stock symbols
      // In a real implementation, you'd get this from contract events or maintain a registry
      const stockSymbols = ["AAPL", "GOOGL", "MSFT", "TSLA", "AMZN"]

      const stocksData = []
      for (const symbol of stockSymbols) {
        try {
          const stock = await contract.stocks(symbol)
          if (stock.exists) {
            stocksData.push({
              name: stock.name,
              symbol: symbol,
              price: ethers.formatUnits(stock.price, 5), // Assuming 5 decimals based on contract
              lastUpdated: new Date(Number(stock.lastUpdated) * 1000).toLocaleString(),
              exists: stock.exists,
              tokenAddress: stock.tokenAddress,
            })
          }
        } catch (err) {
          // Stock doesn't exist, continue
        }
      }

      setStocks(stocksData)
    } catch (err) {
      console.error("Error loading stocks:", err)
      setError("Failed to load stocks")
    } finally {
      setLoading(false)
    }
  }, [contract])

  useEffect(() => {
    if (contract) {
      loadStocks()
    }
  }, [contract, loadStocks])

  const handleAddressSet = (address: string) => {
    localStorage.setItem(STOCK_MARKET_ADDRESS_KEY, address)
    setContractAddress(address)
    setError("")
  }

  return (
    <ClientOnly>
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2 flex items-center gap-3">
              <TrendingUp className="text-blue-600" />
              Stock Market DApp
            </h1>
            <p className="text-gray-600">Trade tokenized stocks on Sepolia testnet</p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
              <AlertCircle className="text-red-500 w-5 h-5" />
              <span className="text-red-700">{error}</span>
            </div>
          )}

          {!contractAddress && <ContractConfig onAddressSet={handleAddressSet} />}

          <WalletConnection
            account={account}
            isOwner={isOwner}
            loading={loading}
            onConnect={connectWallet}
            onDisconnect={disconnectWallet}
            contractAddress={contractAddress}
          />

          {account && contract && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
              <div className="space-y-6">
                <StocksList
                  stocks={stocks}
                  contract={contract}
                  account={account}
                  isOwner={isOwner}
                  onRefresh={loadStocks}
                  loading={loading}
                />

                {isOwner && <AddStock contract={contract} onStockAdded={loadStocks} />}
              </div>

              <div>
                <UserTokens stocks={stocks} account={account} provider={provider} />
              </div>
            </div>
          )}
        </div>
      </div>
    </ClientOnly>
  )
}

export default App
