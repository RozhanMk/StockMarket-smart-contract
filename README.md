## The final project of cryptocurrency course at SBU

Read the documentation from this [link](https://github.com/RozhanMk/StockMarket-smart-contract/blob/master/StockMarket%20Documentation.pdf).

We implemented the StockMarket contract, a blockchain system that enables anyone to buy, sell and see the price of stocks in the market in the form of ERC20 tokens. 
The prices get updated each ten minutes from the chainlink oracle. Although the time between each update may vary in the future. 
The address of the StockMarket contract is ```0x2b0C1D175768Fca9461A6f2742caFd6c174a2036``` in the sepolia network. All selling and purchasing stocks are done using PaymentToken with the address of ```0xb5df7f9d10308540b8198e5bb065d21dfb684ea4``` which is an ERC20 token.

## The frontend
<img width="1902" height="772" alt="image" src="https://github.com/user-attachments/assets/20d1ed4b-4a76-477e-ac34-d7ae14c94e4f" />

## Run the code
- Clone the repo
- Run these:
  ```
  cd stock-market-dapp (1) 
  npm install
  npm run dev
  ```
- visit [http://localhost:3000/](http://localhost:3000/)


## Data
Data is received from a public chainlink oracle, you can read more about it in the document.
