import { Buffer } from "buffer";
(globalThis as any).Buffer = Buffer;

import React, { useMemo } from "react";
import ReactDOM from "react-dom/client";
import { ConnectionProvider as CP, WalletProvider as WP } from "@solana/wallet-adapter-react";
import { WalletModalProvider as WMP } from "@solana/wallet-adapter-react-ui";

// wallet-adapter ships React 19 typings; cast for React 18.
const ConnectionProvider = CP as any;
const WalletProvider = WP as any;
const WalletModalProvider = WMP as any;
import "@solana/wallet-adapter-react-ui/styles.css";
import "./styles.css";
import { App } from "./App";
import { installPixelKit } from "./ui/pixelKit";
installPixelKit();
import { BASE_RPC } from "./chain/config";
import {
  registerMwa, createDefaultAuthorizationCache, createDefaultChainSelector, createDefaultWalletNotFoundHandler,
} from "@solana-mobile/wallet-standard-mobile";

// Solana Mobile Wallet Adapter: on Android (Seeker / Seed Vault) this registers a
// Wallet Standard wallet that hands signing to the phone's native wallet apps.
registerMwa({
  appIdentity: { name: "EXIT//ZERO", uri: window.location.origin, icon: "/icon-192.png" },
  authorizationCache: createDefaultAuthorizationCache(),
  chains: ["solana:devnet"],
  chainSelector: createDefaultChainSelector(),
  onWalletNotFound: createDefaultWalletNotFoundHandler(),
});

function Root() {
  // Wallet Standard auto-detects Phantom, Solflare, Backpack, Mobile Wallet Adapter, etc.
  const wallets = useMemo(() => [], []);
  return (
    <ConnectionProvider endpoint={BASE_RPC}>
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>
          <App />
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>,
);
