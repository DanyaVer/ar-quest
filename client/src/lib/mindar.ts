export function getMindAR() {
  const THREE = window.THREE;
  const MindARThree = window.MindARThree;

  if (!THREE || !MindARThree) {
    throw new Error(
      "MindAR or THREE not loaded on window. Check index.html script order."
    );
  }

  return { THREE, MindARThree };
}
