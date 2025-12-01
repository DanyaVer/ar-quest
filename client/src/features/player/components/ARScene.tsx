import React, { useEffect, useRef } from "react";
import { getMindAR } from "../../../lib/mindar";

/**
 * Fullscreen container for the AR view.
 * We set pointerEvents: "none" so your UI on top is still usable.
 */
const sceneContainerStyles: React.CSSProperties = {
  position: "absolute",
  top: 0,
  left: 0,
  width: "100%",
  height: "100%",
  zIndex: 0,
  pointerEvents: "none",
};

interface ARSceneProps {
  /**
   * Public URL to the .mind file (e.g. "/targets/card.mind")
   */
  imageTargetSrc: string;
  facingMode: "environment" | "user";
  /**
   * Called when MindAR recognizes target index 0.
   */
  onTargetFound: () => void;
  /**
   * Called when MindAR loses target index 0.
   */
  onTargetLost: () => void;
}

/**
 * ARScene
 *
 * Responsibilities:
 * - create MindARThree when mounted
 * - attach anchor 0 and forward events to the caller
 * - start tracking and run the render loop
 * - stop / dispose cleanly on unmount or when the target changes
 *
 * NOTE: this component assumes `window.THREE` and `window.MindARThree`
 * were already injected via <script type="module"> in index.html
 */
export const ARScene: React.FC<ARSceneProps> = ({
  imageTargetSrc,
  facingMode,
  onTargetFound,
  onTargetLost,
}) => {
  // DOM node MindAR will render into
  const containerRef = useRef<HTMLDivElement | null>(null);

  // keep the current MindAR instance so we can stop it later
  const mindarRef = useRef<any>(null);

  // did .start() actually finish? we must not call .stop() before that
  const startedRef = useRef(false);

  // we also store callbacks in refs so that re-renders in the parent
  // don't force us to re-create the whole MindAR instance
  const foundCbRef = useRef(onTargetFound);
  const lostCbRef = useRef(onTargetLost);

  // keep callback refs in sync with latest props
  useEffect(() => {
    foundCbRef.current = onTargetFound;
  }, [onTargetFound]);
  useEffect(() => {
    lostCbRef.current = onTargetLost;
  }, [onTargetLost]);

  useEffect(() => {
    // guard for missing container or missing target
    if (!containerRef.current || !imageTargetSrc) return;

    // this can throw if index.html scripts didn't load
    const { MindARThree } = getMindAR();

    // this flag lets us know if React unmounted while we were still starting
    let cancelled = false;

    // create instance
    const mindar = new MindARThree({
      container: containerRef.current,
      imageTargetSrc,
      filterMinCF: 0.0001, // Reduce jitter
      filterBeta: 0.001,
      uiLoading: "no", // Turn off default loading UI
      uiScanning: "no", // Turn off default scanning UI
      videoConstraint: {
        facingMode: facingMode,
      },
    });

    mindarRef.current = mindar;

    // prepare scene
    const { renderer, scene, camera } = mindar;

    // anchor for the **first** target in the .mind file
    const anchor = mindar.addAnchor(0);

    // forward events to the latest props
    anchor.onTargetFound = () => foundCbRef.current?.();
    anchor.onTargetLost = () => lostCbRef.current?.();

    // start MindAR in an async IIFE so we can await
    (async () => {
      try {
        await mindar.start();

        // if component was unmounted while we were starting, bail out
        if (cancelled) {
          // important: stop the engine we just started
          await mindar.stop();
          return;
        }

        startedRef.current = true;

        // run the render loop
        renderer.setAnimationLoop(() => {
          renderer.render(scene, camera);
        });
      } catch (err) {
        console.error("MindAR failed to start:", err);
      }
    })();

    // cleanup
    return () => {
      cancelled = true;

      const current = mindarRef.current;
      if (current) {
        // always stop the render loop first
        current.renderer?.setAnimationLoop(null);

        // only stop the engine if it actually started
        if (startedRef.current) {
          current
            .stop()
            .catch((err: any) =>
              console.warn("MindAR stop failed (probably half-started):", err)
            );
        }

        // release GL resources
        current.renderer?.dispose?.();
      }

      // Force removal of the video element if MindAR left it behind
      const video = containerRef.current?.querySelector("video");
      if (video && video.srcObject) {
        const stream = video.srcObject as MediaStream;
        stream.getTracks().forEach((track) => track.stop());
        video.srcObject = null;
        video.remove();
      }

      // reset refs
      mindarRef.current = null;
      startedRef.current = false;
    };

    // we only depend on the target source here.
    // callback changes are handled via refs above, so we don't re-init MindAR
  }, [imageTargetSrc, facingMode]);

  return <div ref={containerRef} style={sceneContainerStyles} />;
};
