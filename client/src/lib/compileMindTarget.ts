/**
 * Compile a set of images into a .mind binary using the MindAR compiler.
 * @param images - Array of image URLs or HTMLImageElements.
 * @returns Uint8Array containing the compiled .mind data.
 */
export async function compileMindTargetFromImages(
  images: (HTMLImageElement | string)[]
): Promise<Uint8Array> {
  const compiler = window.MINDAR?.IMAGECOMPILER;
  if (!compiler) {
    throw new Error(
      "MindAR image compiler not loaded. Check index.html script tag."
    );
  }

  const result = await compiler.compileImageTargets({
    images,
    onProgress: (p) => console.log(`Compiling: ${(p * 100).toFixed(0)}%`),
  });

  return result;
}

/**
 * Compile a single image into a .mind binary using the browser MindAR compiler.
 * Requires:
 *   <script src="https://cdn.jsdelivr.net/npm/mind-ar@1.2.5/dist/mindar-image-compiler.prod.js"></script>
 */
export async function compileMindTarget(
  image: HTMLImageElement
): Promise<ArrayBuffer> {
  // 1) make sure the compiler script actually loaded
  const MindAR = (window as any).MINDAR;
  if (!MindAR || !MindAR.Compiler) {
    throw new Error(
      "MindAR compiler not found on window. Check the <script> tag in index.html."
    );
  }

  // 2) create a compiler instance
  const compiler = new MindAR.Compiler();

  // 3) compiler expects an array of images
  await compiler.compileImageTargets([image], (progress: number) => {
    // progress is 0..1
    console.log(`Compiling progress: ${(progress * 100).toFixed(0)}%`);
  });

  // 4) export as .mind binary (ArrayBuffer)
  const buffer: ArrayBuffer = await compiler.exportData();
  return buffer;
}
