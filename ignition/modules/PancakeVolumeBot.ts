import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

const PancakeVolumeBotModule = buildModule("PancakeVolumeBotModule", (m) => {
  
  const networkConfig = {
    56: {
      universalRouter: "0xd9C500DfF816a1Da21A48A732d3498Bf09dc9AEB",
      permit2: "0x31c2F6fcFf4F8759b3Bd5Bf0e1084A055615c768",
    },
    8453: {
      universalRouter: "0x6fF5693b99212Da76ad316178A184AB56D299b43",
      permit2: "0x000000000022D473030F116dDEE9F6B43aC78BA3",
    },
  };

  const chainId = m.getParameter("chainId", 56); // 默认 BSC
  const config = networkConfig[chainId as unknown as keyof typeof networkConfig];

  if (!config) {
    throw new Error(`Unsupported chain ID: ${chainId}`);
  }

  if (!config.universalRouter) {
    throw new Error(
      "UniversalRouter address is required. Deploy UniversalRouter first or provide the address via --parameters"
    );
  }

  // 部署 PancakeVolumeBot
  const pancakeVolumeBot = m.contract("PancakeVolumeBot", [
    config.universalRouter,
    config.permit2,
  ]);

  return { pancakeVolumeBot };
});

export default PancakeVolumeBotModule;