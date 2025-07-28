// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";


contract StockToken is ERC20{
    address public stock_market;

    constructor(string memory name, string memory symbol, address _stock_market) ERC20(name, symbol) {
        stock_market = _stock_market;
    }

    function mint(address to, uint256 amount) external {
        require(msg.sender == stock_market, "Only stock market can mint");
        _mint(to, amount);
    }

    function burn(address from, uint256 amount) external {
        require(msg.sender == stock_market, "Only stock market can burn");
        _burn(from, amount);
    }
}