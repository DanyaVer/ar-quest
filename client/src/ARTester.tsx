import React, { useEffect, useRef } from "react";
import { getMindAR } from "./lib/mindar";

const ARView: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const { THREE, MindARThree } = getMindAR();

    console.log(THREE, MindARThree);

    if (!THREE || !MindARThree) {
      console.error("THREE or MindARThree not on window");
      return;
    }

    let mindarThree: any;

    (async () => {
      // IMPORTANT: this path must exist
      mindarThree = new MindARThree({
        container: containerRef.current,
        imageTargetSrc: "/targets/card.mind",
      });

      const { renderer, scene, camera } = mindarThree;

      // show something when target 0 is found
      const anchor = mindarThree.addAnchor(0);
      const cube = new THREE.Mesh(
        new THREE.BoxGeometry(0.5, 0.5, 0.5),
        new THREE.MeshNormalMaterial()
      );
      anchor.group.add(cube);

      await mindarThree.start();

      // this is the official way in their examples
      renderer.setAnimationLoop(() => {
        renderer.render(scene, camera);
      });
    })().catch((err) => {
      console.error("MindAR failed to start:", err);
    });

    // NOTE: do NOT call mindarThree.stop() here for now.
    // The library is throwing because start() didn't finish.
    return () => {
      // leave empty
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{
        position: "fixed",
        inset: 0,
        background: "#000",
        overflow: "hidden",
      }}
    />
  );
};

export default ARView;
