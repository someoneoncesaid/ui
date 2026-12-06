declare module "*.css";

declare module "*?raw" {
  const content: string;
  export default content;
}

interface ImportMetaEnv {
  readonly SSG_MD: boolean;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
