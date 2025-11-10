export {};

declare global {
  interface Window {
    THREE: any;
    MindARThree: any;
    MINDAR: {
      // browser-side compiler (new MINDAR.Compiler())
      Compiler?: new () => {
        compileImageTargets: (
          images: (HTMLImageElement | string)[],
          onProgress?: (progress: number) => void
        ) => Promise<void>;
        exportData: () => Promise<ArrayBuffer>;
      };

      // if you ever use the object-style API
      IMAGECOMPILER?: {
        compileImageTargets: (input: {
          images: (HTMLImageElement | string)[];
          onProgress?: (progress: number) => void;
        }) => Promise<Uint8Array>;
      };
    };
  }
}
