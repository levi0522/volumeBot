import { expect } from "chai";
import type { Signer } from "ethers";
import { network } from "hardhat";
import type { IERC20, IPermit2, PancakeVolumeBot, UniversalRouter } from "../types/ethers-contracts";

console.log("开始加载测试...");

const { ethers } = await network.connect();

console.log("Ethers 已连接");

describe("PancakeVolumeBot", function () {
  const walletAddress = "0xF977814e90dA44bFA03b6295A0616a897441aceC";
  const wbnbAddress = "0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c"
  const usdtAddress = "0x55d398326f99059fF775485246999027B3197955"
  const permit2Address = "0x000000000022D473030F116dDEE9F6B43aC78BA3"
  const weth9Address = "0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c"
  const v2FactoryAddress = "0x8909Dc15e40173Ff4699343b6eB8132c65e18eC6"
  const v3FactoryAddress = "0xdB1d10011AD0Ff90774D0C6Bb92e5C5c8b4461F7"
  const pairInitCodeHash = "0x96e8ac4277198ff8b6f785478aa9a39f403cb768dd02cbee326c3e7da348845f"
  const poolInitCodeHash = "0xe34f199b19b2b4f47f68442619d555527d244f78a3297ea89325f843f87b8b54"
  const v4PoolManagerAddress = "0x28e2Ea090877bF75740558f6BFB36A5ffeE9e9dF"
  const v3NFTPositionManagerAddress = "0x7b8A01B39D58278b5DE7e48c8449c9f4F5170613"
  const v4PositionManagerAddress = "0x7A4a5c919aE2541AeD11041A1AEeE68f1287f95b"

  let impersonatedSigner: Signer;

  let pancakeVolumeBot: PancakeVolumeBot;
  let usdt: IERC20;
  let wbnb: IERC20;
  let permit2: IPermit2;
  let universalRouter: UniversalRouter;

  before(async function () {

    await ethers.provider.send("hardhat_setBalance", [
      walletAddress,
      "0x56BC75E2D63100000" // 100 ETH
    ]);
    
    await ethers.provider.send("hardhat_impersonateAccount", [walletAddress]);
    
    impersonatedSigner = await ethers.getSigner(walletAddress);

    universalRouter = await ethers.deployContract("UniversalRouter", [{
      permit2: permit2Address,
      weth9: weth9Address,
      v2Factory: v2FactoryAddress,
      v3Factory: v3FactoryAddress,
      pairInitCodeHash: pairInitCodeHash,
      poolInitCodeHash: poolInitCodeHash,
      v4PoolManager: v4PoolManagerAddress,
      v3NFTPositionManager: v3NFTPositionManagerAddress,
      v4PositionManager: v4PositionManagerAddress
    }]);
    await universalRouter.waitForDeployment();
    console.log("universalRouter:", universalRouter.target);
    pancakeVolumeBot = await ethers.deployContract("PancakeVolumeBot", [universalRouter.target, permit2Address]);
    await pancakeVolumeBot.waitForDeployment();
    usdt = await ethers.getContractAt("IERC20", usdtAddress);
    wbnb = await ethers.getContractAt("IERC20", wbnbAddress);
    permit2 = await ethers.getContractAt("IPermit2", permit2Address);
  });

  it("trade", async function () {
    console.log("pancakeVolumeBot address:", pancakeVolumeBot.target);
    const amountIn = ethers.parseEther("1");
    const path = [usdtAddress, wbnbAddress];

    const tx1 =await usdt.connect(impersonatedSigner).approve(pancakeVolumeBot.target, ethers.parseEther("100"));
    await tx1.wait();

    const trade = await pancakeVolumeBot.connect(impersonatedSigner).tradeV2(walletAddress, amountIn, path);
    const receipt = await trade.wait();
    console.log(receipt);

    const fee = 500;
    const tradeV3 = await pancakeVolumeBot.connect(impersonatedSigner).tradeV3(walletAddress, amountIn, path, fee);
    const receiptV3 = await tradeV3.wait();
    console.log(receiptV3);
  });

  

  
});
