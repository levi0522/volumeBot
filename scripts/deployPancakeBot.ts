import { network } from "hardhat";


async function main() {
    const { ethers } = await network.connect();
    //bsc
    // const universalRouter = "0xd9C500DfF816a1Da21A48A732d3498Bf09dc9AEB";
    // const permit2 = "0x31c2F6fcFf4F8759b3Bd5Bf0e1084A055615c768";
    //base
    const universalRouter = "0x6fF5693b99212Da76ad316178A184AB56D299b43";
    const permit2 = "0x000000000022D473030F116dDEE9F6B43aC78BA3";

    console.log("Deploying PancakeVolumeBot...");

    const PancakeVolumeBot = await ethers.getContractFactory("PancakeVolumeBot");
    const bot = await PancakeVolumeBot.deploy(universalRouter, permit2);

    await bot.waitForDeployment();
    
    console.log("PancakeVolumeBot deployed to:", await bot.getAddress());

    // 等待几个区块确认后验证
    console.log("Waiting for block confirmations...");
    await bot.deploymentTransaction()?.wait(5);
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});