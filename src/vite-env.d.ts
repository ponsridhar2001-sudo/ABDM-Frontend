/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_Client_id: string;
  readonly VITE_Client_secret: string;
  
  // add more here if needed
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
