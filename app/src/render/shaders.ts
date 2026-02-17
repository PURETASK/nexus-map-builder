export const vertexShaderSource = `
  attribute vec2 a_position;
  attribute vec2 a_texCoord;
  varying vec2 v_texCoord;
  uniform mat3 u_matrix;

  void main() {
    vec2 pos = (u_matrix * vec3(a_position, 1.0)).xy;
    gl_Position = vec4(pos, 0.0, 1.0);
    v_texCoord = a_texCoord;
  }
`;

export const fragmentShaderSource = `
  precision mediump float;
  varying vec2 v_texCoord;
  uniform sampler2D u_texture;
  uniform sampler2D u_domainTexture;
  uniform int u_renderMode;
  uniform bool u_useSepiaTone;
  uniform bool u_useDomainTints;
  uniform vec2 u_texScale;
  uniform vec2 u_texOffset;

  vec3 sepia(vec3 c) {
    return vec3(
      dot(c, vec3(0.393, 0.769, 0.189)),
      dot(c, vec3(0.349, 0.686, 0.168)),
      dot(c, vec3(0.272, 0.534, 0.131))
    );
  }

  vec3 getTerrainColor(float height) {
    if (height < 0.3) return vec3(0.1, 0.3, 0.1);
    if (height < 0.5) return vec3(0.2, 0.5, 0.2);
    if (height < 0.7) return vec3(0.4, 0.4, 0.3);
    return vec3(0.6, 0.6, 0.6);
  }

  vec3 getBiomeColor(float biomeIdx) {
    int biome = int(biomeIdx * 255.0);
    if (biome == 0) return vec3(0.1, 0.2, 0.4);
    if (biome == 1) return vec3(0.8, 0.8, 0.5);
    if (biome == 2) return vec3(0.6, 0.7, 0.3);
    if (biome == 3) return vec3(0.2, 0.4, 0.2);
    if (biome == 4) return vec3(0.2, 0.6, 0.2);
    if (biome == 5) return vec3(0.9, 0.8, 0.5);
    if (biome == 6) return vec3(0.8, 0.9, 0.9);
    if (biome == 7) return vec3(0.7, 0.7, 0.8);
    if (biome == 8) return vec3(0.3, 0.4, 0.3);
    if (biome == 9) return vec3(0.5, 0.2, 0.1);
    if (biome == 10) return vec3(0.4, 0.2, 0.4);
    return vec3(0.5, 0.5, 0.5);
  }

  void main() {
    vec2 uv = v_texCoord * u_texScale + u_texOffset;
    vec4 texel = texture2D(u_texture, uv);
    vec3 color;

    if (u_renderMode == 0) {
      color = getTerrainColor(texel.r);
    } else if (u_renderMode == 1) {
      color = getBiomeColor(texel.r);
    } else if (u_renderMode == 2) {
      color = texel.g > 0.5 ? vec3(0.2, 0.4, 0.8) : vec3(0.0, 0.0, 0.0);
    } else {
      color = vec3(texel.r);
    }

    if (u_useDomainTints) {
      vec4 domainTex = texture2D(u_domainTexture, uv);
      vec3 domainTint = domainTex.rgb;
      float strength = domainTex.a;
      color = mix(color, domainTint, strength * 0.4);
    }

    if (u_useSepiaTone) {
      color = sepia(color);
    }

    gl_FragColor = vec4(color, 1.0);
  }
`;
