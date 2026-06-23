import * as THREE from "three";
import { spiderverseFragment, fullscreenVertex } from "../shaders/spiderverse.glsl";

/** Recebe um canvas-fonte (a sequencia de quadros) e o re-renderiza com o shader Spider-Verse. */
export class SpiderverseOverlay {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.Camera();
  private material: THREE.ShaderMaterial;
  private texture: THREE.CanvasTexture;

  constructor(source: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ antialias: false });
    this.renderer.domElement.className = "frame-canvas";
    this.texture = new THREE.CanvasTexture(source);
    this.material = new THREE.ShaderMaterial({
      vertexShader: fullscreenVertex,
      fragmentShader: spiderverseFragment,
      uniforms: {
        uTex: { value: this.texture },
        uTime: { value: 0 },
        uIntensity: { value: 1 },
        uResolution: { value: new THREE.Vector2(1, 1) },
      },
    });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.material);
    this.scene.add(quad);
    this.resize();
  }

  get element(): HTMLCanvasElement { return this.renderer.domElement; }

  resize() {
    const w = window.innerWidth, h = window.innerHeight;
    this.renderer.setSize(w, h);
    this.material.uniforms.uResolution.value.set(w, h);
  }

  render(intensity: number) {
    this.material.uniforms.uIntensity.value = intensity;
    this.texture.needsUpdate = true;
    this.renderer.render(this.scene, this.camera);
  }

  dispose() { this.renderer.dispose(); this.texture.dispose(); }
}
