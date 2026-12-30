import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";

export default function Ring({ groups }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    const canvas = ref.current;
    if (reduce || !canvas.getContext("webgl2")) return;
    let stopped = false,
      dispose;
    import("three")
      .then((T) => {
        if (stopped) return;
        const renderer = new T.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: true,
        });
        renderer.setSize(600, 480, false);
        const scene = new T.Scene(),
          camera = new T.OrthographicCamera(-1.25, 1.25, 1, -1, 0.1, 20);
        camera.position.z = 5;
        const ring = new T.Group();
        const key = new T.DirectionalLight(0xfff5ee, 2);
        key.position.set(-2, 3, 4);
        scene.add(ring, key, new T.AmbientLight(0xffffff, 1.5));
        let angle = Math.PI / 2;
        const total = groups.reduce((sum, g) => sum + g[1], 0);
        for (const [, amount, color] of groups) {
          const end = angle - (2 * Math.PI * amount) / total;
          const path = new T.Shape();
          path.absarc(0, 0, 1, angle - 0.025, end + 0.025, true);
          path.absarc(0, 0, 0.66, end + 0.025, angle - 0.025, false);
          path.closePath();
          const geometry = new T.ExtrudeGeometry(path, {
            depth: 0.19,
            bevelSize: 0.012,
            bevelThickness: 0.012,
            curveSegments: 64,
          });
          ring.add(
            new T.Mesh(
              geometry,
              new T.MeshStandardMaterial({ color, roughness: 0.45 }),
            ),
          );
          angle = end;
        }
        let frame,
          start = performance.now();
        function draw(time) {
          const progress = Math.min(1, (time - start) / 1150);
          ring.rotation.set(-0.52, 0, (1 - progress) ** 3 * 1.8);
          renderer.render(scene, camera);
          if (progress < 1) frame = requestAnimationFrame(draw);
        }
        function tilt(e) {
          const rect = canvas.getBoundingClientRect();
          ring.rotation.y = ((e.clientX - rect.left) / rect.width - 0.5) * 0.7;
          renderer.render(scene, camera);
        }
        canvas.addEventListener("pointermove", tilt);
        canvas.dataset.ready = "true";
        frame = requestAnimationFrame(draw);
        dispose = () => {
          cancelAnimationFrame(frame);
          canvas.removeEventListener("pointermove", tilt);
          ring.children.forEach((m) => {
            m.geometry.dispose();
            m.material.dispose();
          });
          renderer.dispose();
        };
      })
      .catch(() => {
        delete canvas.dataset.ready;
      });
    return () => {
      stopped = true;
      dispose?.();
    };
  }, [groups, reduce]);
  return (
    <div className="previewRing">
      <canvas ref={ref} aria-hidden="true" />
      <span>
        Total<b>₹24,000</b>
      </span>
    </div>
  );
}
