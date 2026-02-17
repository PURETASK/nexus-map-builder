import { WorldState } from '@shared/types/world';
import { DomainInfluence } from '@shared/types/domains';
import { DOMAIN_DEFINITIONS } from '@shared/types/domains';
import { PresetSettings } from '@shared/types/presets';
import { vertexShaderSource, fragmentShaderSource } from './shaders';

function hexToRgb(hex: string): [number, number, number] {
  const m = hex.match(/^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i);
  if (!m) return [0.5, 0.5, 0.5];
  return [
    parseInt(m[1], 16) / 255,
    parseInt(m[2], 16) / 255,
    parseInt(m[3], 16) / 255
  ];
}

export class WebGLRenderer {
  private gl: WebGLRenderingContext;
  private program: WebGLProgram;
  private texture: WebGLTexture;
  private domainTexture: WebGLTexture;
  private matrixLocation: WebGLUniformLocation;
  private renderModeLocation: WebGLUniformLocation;
  private useSepiaLocation: WebGLUniformLocation;
  private useDomainTintsLocation: WebGLUniformLocation;
  private texUnitLocation: WebGLUniformLocation | null;
  private domainTexUnitLocation: WebGLUniformLocation | null;
  private texScaleLocation: WebGLUniformLocation | null;
  private texOffsetLocation: WebGLUniformLocation | null;
  private currentMode: number = 1;

  constructor(canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl');
    if (!gl) throw new Error('WebGL not supported');
    this.gl = gl;

    const vertShader = this.compileShader(gl.VERTEX_SHADER, vertexShaderSource);
    const fragShader = this.compileShader(gl.FRAGMENT_SHADER, fragmentShaderSource);

    this.program = gl.createProgram()!;
    gl.attachShader(this.program, vertShader);
    gl.attachShader(this.program, fragShader);
    gl.linkProgram(this.program);

    if (!gl.getProgramParameter(this.program, gl.LINK_STATUS)) {
      throw new Error('Program link failed: ' + gl.getProgramInfoLog(this.program));
    }

    const positions = new Float32Array([
      -1, -1, 0, 1,
      1, -1, 1, 1,
      -1, 1, 0, 0,
      1, 1, 1, 0
    ]);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);

    const posLoc = gl.getAttribLocation(this.program, 'a_position');
    const texLoc = gl.getAttribLocation(this.program, 'a_texCoord');

    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 16, 0);
    gl.enableVertexAttribArray(texLoc);
    gl.vertexAttribPointer(texLoc, 2, gl.FLOAT, false, 16, 8);

    this.texture = gl.createTexture()!;
    this.domainTexture = gl.createTexture()!;
    this.matrixLocation = gl.getUniformLocation(this.program, 'u_matrix')!;
    this.renderModeLocation = gl.getUniformLocation(this.program, 'u_renderMode')!;
    this.useSepiaLocation = gl.getUniformLocation(this.program, 'u_useSepiaTone')!;
    this.useDomainTintsLocation = gl.getUniformLocation(this.program, 'u_useDomainTints')!;

    this.texUnitLocation = gl.getUniformLocation(this.program, 'u_texture');
    this.domainTexUnitLocation = gl.getUniformLocation(this.program, 'u_domainTexture');
    this.texScaleLocation = gl.getUniformLocation(this.program, 'u_texScale');
    this.texOffsetLocation = gl.getUniformLocation(this.program, 'u_texOffset');
  }

  private compileShader(type: number, source: string): WebGLShader {
    const shader = this.gl.createShader(type)!;
    this.gl.shaderSource(shader, source);
    this.gl.compileShader(shader);

    if (!this.gl.getShaderParameter(shader, this.gl.COMPILE_STATUS)) {
      const info = this.gl.getShaderInfoLog(shader);
      throw new Error('Shader compile failed: ' + info);
    }

    return shader;
  }

  updateTexture(
    world: WorldState,
    mode: 'terrain' | 'biomes' | 'water',
    compositeHeightmap?: Float32Array,
    domainInfluence?: DomainInfluence
  ): void {
    const gl = this.gl;
    const { width, height } = world.heightmap;
    const heightData = compositeHeightmap ?? world.heightmap.data;

    let data: Uint8Array;

    if (mode === 'terrain') {
      this.currentMode = 0;
      data = new Uint8Array(width * height * 4);
      for (let i = 0; i < width * height; i++) {
        const h = Math.floor(heightData[i] * 255);
        data[i * 4] = h;
        data[i * 4 + 1] = h;
        data[i * 4 + 2] = h;
        data[i * 4 + 3] = 255;
      }
    } else if (mode === 'biomes') {
      this.currentMode = 1;
      data = new Uint8Array(width * height * 4);
      for (let i = 0; i < width * height; i++) {
        data[i * 4] = world.biomes.data[i];
        data[i * 4 + 1] = 0;
        data[i * 4 + 2] = 0;
        data[i * 4 + 3] = 255;
      }
    } else {
      this.currentMode = 2;
      data = new Uint8Array(width * height * 4);
      for (let i = 0; i < width * height; i++) {
        const w = world.waterMask.data[i] * 255;
        data[i * 4] = 0;
        data[i * 4 + 1] = w;
        data[i * 4 + 2] = 0;
        data[i * 4 + 3] = 255;
      }
    }

    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    const domainData = new Uint8Array(width * height * 4);
    if (domainInfluence) {
      const domains: ('verdance' | 'radiance' | 'sanctuary' | 'abyss' | 'tempest')[] = [
        'verdance', 'radiance', 'sanctuary', 'abyss', 'tempest'
      ];
      for (let i = 0; i < width * height; i++) {
        let r = 0, g = 0, b = 0, total = 0;
        domains.forEach((d) => {
          const v = domainInfluence[d][i] ?? 0;
          const [dr, dg, db] = hexToRgb(DOMAIN_DEFINITIONS[d].color);
          r += dr * v;
          g += dg * v;
          b += db * v;
          total += v;
        });
        const s = Math.min(1, total);
        domainData[i * 4] = Math.floor((r / (total || 1)) * 255);
        domainData[i * 4 + 1] = Math.floor((g / (total || 1)) * 255);
        domainData[i * 4 + 2] = Math.floor((b / (total || 1)) * 255);
        domainData[i * 4 + 3] = Math.floor(s * 255);
      }
    }
    gl.bindTexture(gl.TEXTURE_2D, this.domainTexture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, domainData);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  render(
    pan: { x: number; y: number },
    zoom: number,
    preset?: PresetSettings,
    texRegion?: { x: number; y: number; width: number; height: number }
  ): void {
    const gl = this.gl;
    gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.useProgram(this.program);

    const matrix = [
      zoom, 0, 0,
      0, zoom, 0,
      pan.x, pan.y, 1
    ];

    gl.uniformMatrix3fv(this.matrixLocation, false, matrix);
    gl.uniform1i(this.renderModeLocation, this.currentMode);
    gl.uniform1i(this.useSepiaLocation, preset?.useSepiaTone ? 1 : 0);
    gl.uniform1i(this.useDomainTintsLocation, preset?.useDomainTints ? 1 : 0);
    if (this.texScaleLocation)
      gl.uniform2f(
        this.texScaleLocation,
        texRegion ? texRegion.width : 1,
        texRegion ? texRegion.height : 1
      );
    if (this.texOffsetLocation)
      gl.uniform2f(
        this.texOffsetLocation,
        texRegion ? texRegion.x : 0,
        texRegion ? texRegion.y : 0
      );
    if (this.texUnitLocation) gl.uniform1i(this.texUnitLocation, 0);
    if (this.domainTexUnitLocation) gl.uniform1i(this.domainTexUnitLocation, 1);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.domainTexture);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  readPixels(width: number, height: number): Uint8Array {
    const pixels = new Uint8Array(width * height * 4);
    this.gl.readPixels(0, 0, width, height, this.gl.RGBA, this.gl.UNSIGNED_BYTE, pixels);
    return pixels;
  }
}
