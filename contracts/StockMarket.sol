// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/access/Ownable.sol";
import "./StockToken.sol";
import "@chainlink/contracts/src/v0.8/ChainlinkClient.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract StockMarket is Ownable, ChainlinkClient {
    using Chainlink for Chainlink.Request;

    address private oracle;
    bytes32 private jobId;
    uint256 private fee;

    uint256 public maxPriceAge = 10 minutes;
    IERC20 public paymentToken;

    struct Stock {
        string name;
        string symbol;
        uint256 price;
        uint256 lastUpdated;
        bool exists;
        address tokenAddress;
    }

    mapping(string => Stock) public stocks;
    mapping(bytes32 => string) private requestIdToSymbol;

    event StockAdded(string symbol, string name, address token);
    event StockRemoved(string symbol);
    event StockPurchased(string symbol, address buyer, uint256 amount);
    event StockSold(string symbol, address seller, uint256 amount);
    event PriceUpdated(string symbol, uint256 price, uint256 timestamp);

    constructor(address initialOwner, address _paymentTokenAddress) Ownable(initialOwner) {
        paymentToken = IERC20(_paymentTokenAddress);

        _setChainlinkToken(0x779877A7B0D9E8603169DdbD7836e478b4624789);
        oracle = 0x6090149792dAAeE9D1D568c9f9a6F6B46AA29eFD;
        jobId = stringToBytes32("ca98366cc7314957b8c012c72f05aeeb");
        fee = 0.1 * 10 ** 18; // 0.1 LINK
    }

    function addStock(string memory _name, string memory _symbol) public onlyOwner {
        require(!stocks[_symbol].exists, "Stock already exists");
        StockToken token = new StockToken(_name, _symbol, address(this));

        stocks[_symbol] = Stock({
            name: _name,
            symbol: _symbol,
            price: 0,
            lastUpdated: 0,
            exists: true,
            tokenAddress: address(token)
        });

        emit StockAdded(_symbol, _name, address(token));
    }

    function removeStock(string memory _symbol) public onlyOwner {
        require(stocks[_symbol].exists, "Stock does not exist");
        delete stocks[_symbol];
        emit StockRemoved(_symbol);
    }

    function purchaseStock(string memory _symbol, uint256 _amount) public {
        require(stocks[_symbol].exists, "Stock does not exist");
        require(block.timestamp - stocks[_symbol].lastUpdated <= maxPriceAge, "Price data is outdated");

        Stock memory stock = stocks[_symbol];
        uint256 totalCost = stock.price * _amount;
        require(totalCost > 0, "Invalid stock price");

        // Transfer tokens from buyer to contract
        require(paymentToken.transferFrom(msg.sender, address(this), totalCost), "Payment failed");

        StockToken token = StockToken(stock.tokenAddress);
        token.mint(msg.sender, _amount);

        emit StockPurchased(_symbol, msg.sender, _amount);
    }

    function sellStock(string memory _symbol, uint256 _amount) public {
        require(stocks[_symbol].exists, "Stock not found");
        require(block.timestamp - stocks[_symbol].lastUpdated <= maxPriceAge, "Price data is outdated");

        Stock memory stock = stocks[_symbol];
        uint256 payout = stock.price * _amount;
        require(payout > 0, "Invalid stock price");

        StockToken token = StockToken(stock.tokenAddress);
        token.burn(msg.sender, _amount);

        // Pay user in paymentToken
        require(paymentToken.transfer(msg.sender, payout), "Payout failed");

        emit StockSold(_symbol, msg.sender, _amount);
    }

    function getTokenAddress(string memory _symbol) public view returns (address) {
        require(stocks[_symbol].exists, "Stock not found");
        return stocks[_symbol].tokenAddress;
    }

    function requestPriceUpdate(string memory _symbol) public onlyOwner {
        require(stocks[_symbol].exists, "Stock does not exist");

        Chainlink.Request memory req = _buildChainlinkRequest(jobId, address(this), this.fulfill.selector);

        string memory url = string(abi.encodePacked(
            "https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=",
            _symbol,
            "&apikey=8PX1VMQ4FW3X6CDT"
        ));

        req._add("get", url);
        req._add("path", "Global Quote,05. price");
        req._addInt("times", 100000);
        

        bytes32 requestId = _sendChainlinkRequestTo(oracle, req, fee);
        requestIdToSymbol[requestId] = _symbol;
    }

    function fulfill(bytes32 _requestId, uint256 _price) public recordChainlinkFulfillment(_requestId) {
        string memory symbol = requestIdToSymbol[_requestId];
        require(stocks[symbol].exists, "Symbol not found");
        require(_price > 0, "Invalid price");

        stocks[symbol].price = _price;
        stocks[symbol].lastUpdated = block.timestamp;
        

        emit PriceUpdated(symbol, _price, block.timestamp);
    }

    function setMaxPriceAge(uint256 _age) public onlyOwner {
        maxPriceAge = _age;
    }

    function stringToBytes32(string memory source) internal pure returns (bytes32 result) {
        bytes memory temp = bytes(source);
        require(temp.length <= 32, "String too long for bytes32");
        assembly {
            result := mload(add(source, 32))
        }
    }

}
