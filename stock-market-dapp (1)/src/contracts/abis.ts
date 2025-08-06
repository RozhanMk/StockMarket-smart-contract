export const STOCK_MARKET_ABI = [
  "function owner() view returns (address)",
  "function stocks(string) view returns (string name, string symbol, uint256 price, uint256 lastUpdated, bool exists, address tokenAddress)",
  "function addStock(string memory _name, string memory _symbol)",
  "function removeStock(string memory _symbol)",
  "function purchaseStock(string memory _symbol, uint256 _amount)",
  "function sellStock(string memory _symbol, uint256 _amount)",
  "function requestPriceUpdate(string memory _symbol)",
  "function getTokenAddress(string memory _symbol) view returns (address)",
  "event StockAdded(string symbol, string name, address token)",
  "event StockRemoved(string symbol)",
  "event StockPurchased(string symbol, address buyer, uint256 amount)",
  "event StockSold(string symbol, address seller, uint256 amount)",
  "event PriceUpdated(string symbol, uint256 price, uint256 timestamp)",
]

export const STOCK_TOKEN_ABI = [
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function totalSupply() view returns (uint256)",
  "function balanceOf(address owner) view returns (uint256)",
  "function transfer(address to, uint256 amount) returns (bool)",
  "function allowance(address owner, address spender) view returns (uint256)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function transferFrom(address from, address to, uint256 amount) returns (bool)",
]
