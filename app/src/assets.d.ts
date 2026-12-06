/** Lets TypeScript accept `import sound from "./x.wav"`: Metro bundles it as an asset and hands back its id. */
declare module "*.wav" {
  const asset: number;
  export default asset;
}
