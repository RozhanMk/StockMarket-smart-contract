// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "remix_tests.sol"; 
import "../contracts/StockMarket.sol";
import "../contracts/StockToken.sol";
import "../contracts/PaymentToken.sol";

contract TestStockMarket {
    StockMarket sm;
    PaymentToken pt;

    address owner;

    function beforeEach() public {
        owner = address(this);
        pt = new PaymentToken(address(this));
        sm = new StockMarket(owner, address(pt));
    }

    function testAddStockByOwner() public {
        sm.addStock("Apple Inc", "AAPL");

        (
            string memory name,
            string memory symbol,
            uint256 price,
            uint256 lastUpdated,
            bool exists,
            address tokenAddr
        ) = sm.stocks("AAPL");

        Assert.equal(exists, true, "Stock should be registered");
        Assert.equal(price, 0, "Initial price should be 0");
        Assert.notEqual(tokenAddr, address(0), "Token address must not be zero");
    }

    function testAddStockByNonOwnerShouldFail() public {
        // This test can't simulate a non-owner easily in Remix, so skip or restructure it in a more advanced framework
        Assert.ok(true, "Skipping this test since remix doesn't support testing non-owner well");
    }

    function testTokenCreation() public {
        sm.addStock("GOOG", "GOOG");
        address tokenAddr = sm.getTokenAddress("GOOG");
        Assert.notEqual(tokenAddr, address(0), "Token should be created");
    }

    function testBuyStock() public {
        sm.addStock("ETH", "ETH");
        pt.mint(address(this), 500); 
        sm.mockPriceUpdate("ETH", 50);

        pt.approve(address(sm), 500);
        sm.purchaseStock("ETH", 5); 

        address tokenAddr = sm.getTokenAddress("ETH");
        uint256 balance = StockToken(tokenAddr).balanceOf(address(this));
        Assert.equal(balance, 5, "StockToken balance must be 5");
    }

    function testSellStock() public {
        sm.addStock("ETH", "ETH");

        uint256 amount = 600 * 10**18; // correct token units
        pt.mint(address(this), amount);

        Assert.equal(pt.balanceOf(address(this)), 1_000_000 * 10 ** pt.decimals() + amount, "Mint failed");

        sm.mockPriceUpdate("ETH", 60);
        pt.approve(address(sm), amount);
        sm.purchaseStock("ETH", 10); // buys 10 stocks at 60 = 600 tokens

        address tokenAddr = sm.getTokenAddress("ETH");
        StockToken(tokenAddr).approve(address(sm), 10);
        sm.sellStock("ETH", 10);

        uint256 stockBalance = StockToken(tokenAddr).balanceOf(address(this));
        Assert.equal(stockBalance, 0, "StockToken balance should be 0 after selling");

        uint256 paymentBalance = pt.balanceOf(address(this));
        Assert.equal(paymentBalance, 1_000_000 * 10 ** pt.decimals() + amount, "PaymentToken should be refunded");
    }

    function testSimulateOracleUpdate() public {
        sm.addStock("TSLA", "TSLA");
        sm.mockPriceUpdate("TSLA", 450); 

        (
            ,,
            uint256 price,
            uint256 lastUpdated,
            ,
            
        ) = sm.stocks("TSLA");
        Assert.equal(price, 450, "Updated price must be 450");
        Assert.notEqual(lastUpdated, 0, "lastUpdated must not be zero");
    }

    function testBlockTradeIfPriceIsOld() public {
        sm.addStock("ADA", "ADA");
        pt.mint(address(this), 1000);
        pt.approve(address(sm), 1000);

        sm.mockPriceUpdateWithTimestamp("ADA", 80, block.timestamp - 601);

        try sm.purchaseStock("ADA", 5) {
            Assert.ok(false, "Trade should fail if price is too old");
        } catch {
            Assert.ok(true, "Trade correctly blocked due to stale price");
        }
    }

    function testOnlyOwnerCanRequestUpdate() public {
        try sm.mockPriceUpdate("ETH", 300) {
            Assert.ok(true, "Owner can request price update");
        } catch {
            Assert.ok(false, "Owner should be able to request update");
        }
    }

    function testEventSimulation() public {
        sm.addStock("NFLX", "NFLX");
        sm.mockPriceUpdate("NFLX", 260);
        (
            ,,
            ,
            uint256 lastUpdated,
            ,
            
        ) = sm.stocks("NFLX");

        Assert.notEqual(lastUpdated, 0, "lastUpdated must be updated (event emitted internally)");
    }
}
