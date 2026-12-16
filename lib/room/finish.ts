import * as T from "three";

// Uma única passagem de oclusão em espaço de tela. A distância é em metros,
// para que as sombras entre teclas e nos cantos não mudem ao aproximar a câmera.
export function finish(renderer: T.WebGLRenderer, camera: T.PerspectiveCamera) {
  const small = matchMedia("(pointer: coarse)").matches;
  const target = new T.WebGLRenderTarget(1, 1, {
    depthTexture: new T.DepthTexture(1, 1),
    samples: small ? 0 : 2,
    colorSpace: T.SRGBColorSpace,
  });
  const screen = new T.Scene();
  const lens = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const material = new T.ShaderMaterial({
    uniforms: {
      image: { value: target.texture },
      depthImage: { value: target.depthTexture },
      projection: { value: camera.projectionMatrix },
      pixel: { value: new T.Vector2() },
    },
    vertexShader: `
 varying vec2 coord;
 void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}
 `,
    fragmentShader: `
 uniform sampler2D image, depthImage;
 uniform mat4 projection;
 uniform vec2 pixel;
 varying vec2 coord;
 vec3 pointAt(vec2 uv){
   float z=projection[3][2]/(texture2D(depthImage,uv).r*2.-1.+projection[2][2]);
   return vec3((uv*2.-1.)*z/vec2(projection[0][0],projection[1][1]),-z);
 }
 void main(){
   vec3 point=pointAt(coord);
   vec3 n=normalize(cross(dFdx(point),dFdy(point)));
   vec2 span=vec2(projection[0][0],projection[1][1]) * .092 / max(-point.z,.6);
   float noise=fract(52.982 * fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
   float angle=noise*6.28318;
   vec2 dir=vec2(cos(angle),sin(angle));
   float occlusion=0.;
   for(int i=0;i<${small ? 10 : 18};i++){
     float r=(float(i)+1.)/${small ? "10." : "18."};
     vec3 delta=pointAt(coord+dir*(span*r*r+pixel*1.8))-point;
     float d=length(delta);
     occlusion+=max(0.,dot(delta,n)/max(.0001,d)-.065)*(1.-smoothstep(.018,.17,d));
     dir=mat2(-.7374,.6755,-.6755,-.7374)*dir;
   }
   vec3 color=texture2D(image,coord).rgb;
   color*=exp(-occlusion*${small ? ".285" : ".158"});
   color=pow(color,vec3(1.09,1.085,1.052))*vec3(1.1,1.095,1.07);
   gl_FragColor=vec4(color,1.);
   #include <colorspace_fragment>
   gl_FragColor.rgb += (noise-.5)*.019;
 }
 `,
  });
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), material);
  screen.add(quad);
  return {
    resize() {
      const { width, height } = renderer.domElement;
      target.setSize(width, height);
      material.uniforms.pixel.value.set(1 / width, 1 / height);
    },
    draw(scene: T.Scene) {
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      renderer.render(screen, lens);
    },
    dispose() {
      quad.geometry.dispose();
      material.dispose();
      target.dispose();
    },
  };
}
