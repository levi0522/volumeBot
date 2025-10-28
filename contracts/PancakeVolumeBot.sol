// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import { IUniversalRouter } from "./interfaces/IUniversalRouter.sol";
import { IERC20 } from "./interfaces/IERC20.sol";
import { IPermit2 } from "./interfaces/IPermit2.sol";

contract PancakeVolumeBot {

    IUniversalRouter public immutable universalRouter;
    uint256 constant V3_SWAP_EXACT_IN = 0x00;
    uint256 constant V2_SWAP_EXACT_IN = 0x08;
    IPermit2 public immutable permit2;

    error InsufficientOutputAmount();

    constructor(address _universalRouter, address _permit2) {
        universalRouter = IUniversalRouter(_universalRouter);
        permit2 = IPermit2(_permit2);
    }

    function tradeV2(
        address recipient,
        uint256 amountIn,
        address[] memory path
    ) external {
        IERC20(path[0]).transferFrom(msg.sender, address(this), amountIn);
        IERC20(path[0]).approve(address(permit2), amountIn);
        permit2.approve(path[0], address(universalRouter), uint160(amountIn), uint48(block.timestamp + 300));

        bytes memory buyCommands = abi.encodePacked(bytes1(uint8(V2_SWAP_EXACT_IN)));
        bytes[] memory buyInputs = new bytes[](1);
        buyInputs[0] = abi.encode(address(this), amountIn, 0, path, true);
        universalRouter.execute{value: 0}(buyCommands, buyInputs, block.timestamp + 300);

        uint256 amountOut = IERC20(path[1]).balanceOf(address(this));

        IERC20(path[1]).approve(address(permit2), amountOut);
        permit2.approve(path[1], address(universalRouter), uint160(amountOut), uint48(block.timestamp + 300));

        address[] memory reversePath = new address[](2);
        reversePath[0] = path[1];
        reversePath[1] = path[0];
        bytes memory sellCommands = abi.encodePacked(bytes1(uint8(V2_SWAP_EXACT_IN)));
        bytes[] memory sellInputs = new bytes[](1);
        sellInputs[0] = abi.encode(recipient, amountOut, 0, reversePath, true);
        universalRouter.execute{value: 0}(sellCommands, sellInputs, block.timestamp + 300);
    }

    function tradeV3(
        address recipient,
        uint256 amountIn,
        address[] memory path,
        uint24 fee
    ) external {
        IERC20(path[0]).transferFrom(msg.sender, address(this), amountIn);
        IERC20(path[0]).approve(address(permit2), amountIn);
        permit2.approve(path[0], address(universalRouter), uint160(amountIn), uint48(block.timestamp + 300));

        bytes memory v3PathBuy = abi.encodePacked(
            path[0],
            fee,
            path[1]
        );

        bytes memory buyCommands = abi.encodePacked(bytes1(uint8(V3_SWAP_EXACT_IN)));
        bytes[] memory buyInputs = new bytes[](1);
        buyInputs[0] = abi.encode(address(this), amountIn, 0, v3PathBuy, true);
        universalRouter.execute{value: 0}(buyCommands, buyInputs, block.timestamp + 300);

        uint256 amountOut = IERC20(path[1]).balanceOf(address(this));

        IERC20(path[1]).approve(address(permit2), amountOut);
        permit2.approve(path[1], address(universalRouter), uint160(amountOut), uint48(block.timestamp + 300));

        bytes memory v3PathSell = abi.encodePacked(
            path[1],
            fee,
            path[0]
        );

        bytes memory sellCommands = abi.encodePacked(bytes1(uint8(V3_SWAP_EXACT_IN)));
        bytes[] memory sellInputs = new bytes[](1);
        sellInputs[0] = abi.encode(recipient, amountOut, 0, v3PathSell, true);
        universalRouter.execute{value: 0}(sellCommands, sellInputs, block.timestamp + 300);
    }

}
