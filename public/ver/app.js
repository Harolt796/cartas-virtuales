import{a as At,b as U,c as Ht}from"./partes/chunk-H6MGG2I4.js";import{$ as gt,A as de,C as Le,D as ct,Da as Pt,E as ze,F as Be,Fa as Lt,G as dt,Ga as zt,H as R,N as pt,P as ft,Q as mt,T as Fe,X as Ue,Z as De,b as He,ba as V,c as et,ca as z,d as k,da as vt,e as tt,ea as J,f as it,fa as Tt,g as at,ga as pe,h as ue,ha as bt,i as st,ia as xt,j as rt,ja as Et,k as ot,l as j,la as _t,m as ce,ma as Ct,n as nt,na as Mt,o as lt,p as b,qa as fe,r as w,ra as B,s as ht,sa as F,t as Q,ta as A,ua as wt,va as Z,w as K,wa as St,x as S,xa as Rt,y as ut,ya as yt}from"./partes/chunk-QEVTNGXA.js";var q={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};var C=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},Vt=new xt(-1,1,1,-1,0,1),Ne=class extends ct{constructor(){super(),this.setAttribute("position",new Le([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new Le([0,2,0,0,2,0],2))}},Wt=new Ne,D=class{constructor(e){this._mesh=new R(Wt,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,Vt)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}};var me=class extends C{constructor(e,t="tDiffuse"){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof z?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=V.clone(e.uniforms),this.material=new z({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new D(this.material)}render(e,t,i){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=i.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var ee=class extends C{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,i){let s=e.getContext(),a=e.state;a.buffers.color.setMask(!1),a.buffers.depth.setMask(!1),a.buffers.color.setLocked(!0),a.buffers.depth.setLocked(!0);let n,l;this.inverse?(n=0,l=1):(n=1,l=0),a.buffers.stencil.setTest(!0),a.buffers.stencil.setOp(s.REPLACE,s.REPLACE,s.REPLACE),a.buffers.stencil.setFunc(s.ALWAYS,n,4294967295),a.buffers.stencil.setClear(l),a.buffers.stencil.setLocked(!0),e.setRenderTarget(i),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),a.buffers.color.setLocked(!1),a.buffers.depth.setLocked(!1),a.buffers.color.setMask(!0),a.buffers.depth.setMask(!0),a.buffers.stencil.setLocked(!1),a.buffers.stencil.setFunc(s.EQUAL,1,4294967295),a.buffers.stencil.setOp(s.KEEP,s.KEEP,s.KEEP),a.buffers.stencil.setLocked(!0)}},ge=class extends C{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}};var ve=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let i=e.getSize(new b);this._width=i.width,this._height=i.height,t=new Q(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:j}),t.texture.name="EffectComposer.rt1"}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new me(q),this.copyPass.material.blending=et,this.timer=new _t}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),i=!1;for(let s=0,a=this.passes.length;s<a;s++){let n=this.passes[s];if(n.enabled!==!1){if(n.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(s),n.render(this.renderer,this.writeBuffer,this.readBuffer,e,i),n.needsSwap){if(i){let l=this.renderer.getContext(),h=this.renderer.state.buffers.stencil;h.setFunc(l.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),h.setFunc(l.EQUAL,1,4294967295)}this.swapBuffers()}ee!==void 0&&(n instanceof ee?i=!0:n instanceof ge&&(i=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new b);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let i=this._width*this._pixelRatio,s=this._height*this._pixelRatio;this.renderTarget1.setSize(i,s),this.renderTarget2.setSize(i,s);for(let a=0;a<this.passes.length;a++)this.passes[a].setSize(i,s)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var Te=class extends C{constructor(e,t,i=null,s=null,a=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=i,this.clearColor=s,this.clearAlpha=a,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new S}render(e,t,i){let s=e.autoClear;e.autoClear=!1;let a,n;this.overrideMaterial!==null&&(n=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(a=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:i),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(a),this.overrideMaterial!==null&&(this.scene.overrideMaterial=n),e.autoClear=s}};var Bt={name:"LuminosityHighPassShader",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new S(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};var $=class o extends C{constructor(e,t=1,i,s){super(),this.strength=t,this.radius=i,this.threshold=s,this.resolution=e!==void 0?new b(e.x,e.y):new b(256,256),this.clearColor=new S(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let a=Math.round(this.resolution.x/2),n=Math.round(this.resolution.y/2);this.renderTargetBright=new Q(a,n,{type:j,depthBuffer:!1}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let d=0;d<this.nMips;d++){let c=new Q(a,n,{type:j,depthBuffer:!1});c.texture.name="UnrealBloomPass.h"+d,c.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(c);let p=new Q(a,n,{type:j,depthBuffer:!1});p.texture.name="UnrealBloomPass.v"+d,p.texture.generateMipmaps=!1,this.renderTargetsVertical.push(p),a=Math.round(a/2),n=Math.round(n/2)}let l=Bt;this.highPassUniforms=V.clone(l.uniforms),this.highPassUniforms.luminosityThreshold.value=s,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new z({uniforms:this.highPassUniforms,vertexShader:l.vertexShader,fragmentShader:l.fragmentShader}),this.separableBlurMaterials=[];let h=[6,10,14,18,22];a=Math.round(this.resolution.x/2),n=Math.round(this.resolution.y/2);for(let d=0;d<this.nMips;d++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(h[d])),this.separableBlurMaterials[d].uniforms.invSize.value=new b(1/a,1/n),a=Math.round(a/2),n=Math.round(n/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;let u=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=u,this.bloomTintColors=[new w(1,1,1),new w(1,1,1),new w(1,1,1),new w(1,1,1),new w(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=V.clone(q.uniforms),this.blendMaterial=new z({uniforms:this.copyUniforms,vertexShader:q.vertexShader,fragmentShader:q.fragmentShader,premultipliedAlpha:!0,blending:k,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new S,this._oldClearAlpha=1,this._basic=new dt,this._fsQuad=new D(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let i=Math.round(e/2),s=Math.round(t/2);this.renderTargetBright.setSize(i,s);for(let a=0;a<this.nMips;a++)this.renderTargetsHorizontal[a].setSize(i,s),this.renderTargetsVertical[a].setSize(i,s),this.separableBlurMaterials[a].uniforms.invSize.value=new b(1/i,1/s),i=Math.round(i/2),s=Math.round(s/2)}render(e,t,i,s,a){e.getClearColor(this._oldClearColor),this._oldClearAlpha=e.getClearAlpha();let n=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),a&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=i.texture,e.setRenderTarget(null),e.clear(),this._fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=i.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this._fsQuad.render(e);let l=this.renderTargetBright;for(let h=0;h<this.nMips;h++)this._fsQuad.material=this.separableBlurMaterials[h],this.separableBlurMaterials[h].uniforms.colorTexture.value=l.texture,this.separableBlurMaterials[h].uniforms.direction.value=o.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[h]),e.clear(),this._fsQuad.render(e),this.separableBlurMaterials[h].uniforms.colorTexture.value=this.renderTargetsHorizontal[h].texture,this.separableBlurMaterials[h].uniforms.direction.value=o.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[h]),e.clear(),this._fsQuad.render(e),l=this.renderTargetsVertical[h];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this._fsQuad.render(e),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,a&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(i),this._fsQuad.render(e)),e.setClearColor(this._oldClearColor,this._oldClearAlpha),e.autoClear=n}_getSeparableBlurMaterial(e){let t=[],i=e/3;for(let n=0;n<e;n++)t.push(.39894*Math.exp(-.5*n*n/(i*i))/i);let s=[],a=[];for(let n=1;n<e;n+=2){let l=t[n],h=n+1<e?t[n+1]:0,u=l+h;s.push((n*l+(n+1)*h)/u),a.push(u)}return new z({defines:{KERNEL_PAIRS:s.length},uniforms:{colorTexture:{value:null},invSize:{value:new b(.5,.5)},direction:{value:new b(.5,.5)},centerWeight:{value:t[0]},gaussianOffsets:{value:s},gaussianWeights:{value:a}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float centerWeight;
				uniform float gaussianOffsets[KERNEL_PAIRS];
				uniform float gaussianWeights[KERNEL_PAIRS];

				void main() {

					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * centerWeight;

					for ( int i = 0; i < KERNEL_PAIRS; i ++ ) {

						vec2 uvOffset = direction * invSize * gaussianOffsets[ i ];
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * gaussianWeights[ i ];

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(e){return new z({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}};$.BlurDirectionX=new b(1,0);$.BlurDirectionY=new b(0,1);var te={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`};var be=class extends C{constructor(){super(),this.isOutputPass=!0,this.uniforms=V.clone(te.uniforms),this.material=new vt({name:te.name,uniforms:this.uniforms,vertexShader:te.vertexShader,fragmentShader:te.fragmentShader}),this._fsQuad=new D(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,i){this.uniforms.tDiffuse.value=i.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},ht.getTransfer(this._outputColorSpace)===nt&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===tt?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===it?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===at?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===ue?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===rt?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===ot?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===st&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var xe=class{constructor(e){this.q=Pt(),this.renderer=new Mt({antialias:this.q.nivel===2,powerPreference:"high-performance",alpha:!1}),this.renderer.setPixelRatio(this.q.dpr),this.renderer.setSize(innerWidth,innerHeight),this.renderer.toneMapping=ue,this.renderer.toneMappingExposure=.95,this.renderer.outputColorSpace=ce,e.appendChild(this.renderer.domElement),this.canvas=this.renderer.domElement,this.canvas.style.touchAction="none",this.escena=new de,this.camara=new pe(55,innerWidth/innerHeight,.1,2e3),this.relojT=0,this.actualizables=new Set,this.composer=new ve(this.renderer),this.pasoRender=new Te(this.escena,this.camara),this.composer.addPass(this.pasoRender),this.bloom=new $(new b(innerWidth,innerHeight),.45,.45,.6),this.bloom.enabled=this.q.bloom,this.composer.addPass(this.bloom),this.composer.addPass(new be),this.composer.setPixelRatio(this.q.dpr),this.raycaster=new Ct,this.ndc=new b,this.alTocar=null,this.alArrastrar=null;let t=null;this.canvas.addEventListener("pointerdown",i=>{t={x:i.clientX,y:i.clientY,t:performance.now(),ux:i.clientX}}),addEventListener("pointermove",i=>{t&&(this.alArrastrar&&this.alArrastrar(i.clientX-t.ux,i),t.ux=i.clientX)}),addEventListener("pointerup",i=>{if(!t)return;let a=Math.hypot(i.clientX-t.x,i.clientY-t.y)<12&&performance.now()-t.t<600;t=null,a&&this.alTocar&&(this.ndc.set(i.clientX/innerWidth*2-1,-(i.clientY/innerHeight)*2+1),this.raycaster.setFromCamera(this.ndc,this.camara),this.alTocar(this.raycaster,i))}),addEventListener("resize",()=>this.redimensionar()),this.redimensionar(),this._muestras=[],this._bajado=!1,this._ultimo=performance.now(),this.renderer.setAnimationLoop(()=>this.bucle())}usarEscena(e,t){this.escena=e,this.camara=t,this.pasoRender.scene=e,this.pasoRender.camera=t,this.redimensionar()}redimensionar(){let e=innerWidth,t=innerHeight;this.camara.aspect=e/t,this.camara.updateProjectionMatrix(),this.renderer.setSize(e,t),this.composer.setSize(e,t),this.vertical=t>e}brillo(e,t,i){this.bloom.strength=e,this.bloom.radius=t,this.bloom.threshold=i}agregar(e){return this.actualizables.add(e),()=>this.actualizables.delete(e)}bucle(){let e=performance.now(),t=Math.min(.05,(e-this._ultimo)/1e3);this._ultimo=e,this.relojT+=t,wt(e);for(let i of this.actualizables)i(t,this.relojT);this.bloom.enabled?this.composer.render(t):this.renderer.render(this.escena,this.camara),this.vigilarFps(t)}vigilarFps(e){if(this._bajado||this.relojT<4||(this._muestras.push(e),this._muestras.length<90))return;let t=this._muestras.reduce((i,s)=>i+s,0)/this._muestras.length;if(this._muestras.length=0,t>1/38){this._bajado=!0;let i=Math.max(1,this.renderer.getPixelRatio()*.75);this.renderer.setPixelRatio(i),this.composer.setPixelRatio(i),t>1/25&&(this.bloom.enabled=!1),this.redimensionar()}}get escalaPixel(){return this.renderer.getPixelRatio()*Math.min(innerWidth,innerHeight)/700}limpiar(e){e.traverse(t=>{t.geometry&&t.geometry.dispose(),t.material&&(Array.isArray(t.material)?t.material:[t.material]).forEach(i=>{for(let s in i)i[s]&&i[s].isTexture&&i[s].dispose();i.dispose()})})}};var Qt={"Toca el sello para abrir":"Toque no selo para abrir",Para:"Para",De:"De","Una carta para ti":"Uma carta para voc\xEA","Continuar \u2728":"Continuar \u2728","Crea tu propia carta":"Crie a sua pr\xF3pria carta","Ver de nuevo":"Ver de novo","Esta es una carta de ejemplo":"Esta \xE9 uma carta de exemplo","Cargando la magia\u2026":"Carregando a magia\u2026","Toca el orbe de luz":"Toque no orbe de luz","Rompe los 3 corazones":"Quebre os 3 cora\xE7\xF5es","Atrapa las 5 estrellas":"Pegue as 5 estrelas","Une la constelaci\xF3n en orden":"Ligue a constela\xE7\xE3o na ordem","Mant\xE9n presionado para cargar energ\xEDa":"Segure para carregar energia",Recuerdo:"Lembran\xE7a","Toca cada planeta para leer su mensaje":"Toque em cada planeta para ler a mensagem","Arrastra para girar":"Arraste para girar","\xA1Le\xEDste todos los mensajes!":"Voc\xEA leu todas as mensagens!",Cerrar:"Fechar",M\u00FAsica:"M\xFAsica","Tu navegador no puede mostrar esta carta en 3D. Prueba con Chrome actualizado.":"Seu navegador n\xE3o consegue mostrar esta carta em 3D. Tente com o Chrome atualizado."},Ee=class{constructor(e){this.idioma=e,this.raiz=document.getElementById("ui")}T(e){return this.idioma==="pt"&&Qt[e]||e}el(e,t,i){let s=document.createElement(e);return t&&(s.className=t),i!=null&&(s.textContent=i),s}progreso(e){let t=document.querySelector("#carga .barra i");t&&(t.style.width=Math.round(e*100)+"%")}async ocultarCarga(){let e=document.getElementById("carga");e&&(e.classList.add("fuera"),await B(700),e.remove())}pista(e){this._pista||(this._pista=this.el("div","pista"),this.raiz.appendChild(this._pista));let t=this._turno=(this._turno||0)+1;if(!e){this._pista.classList.remove("ver");return}this._pista.textContent=e,requestAnimationFrame(()=>{t===this._turno&&this._pista.classList.add("ver")})}hud(e,t,i){if(this._hud||(this._hud=this.el("div","hud"),this._hud.append(this.el("div","hud-n"),this.el("div","hud-t"),this.el("div","hud-c")),this.raiz.appendChild(this._hud)),e==null){this._hud.classList.remove("ver");return}this._hud.children[0].textContent=e,this._hud.children[1].textContent=t,this._hud.children[2].textContent=i||"",this._hud.classList.add("ver")}hudContador(e){this._hud&&(this._hud.children[2].textContent=e,this._hud.classList.remove("pop"),this._hud.offsetWidth,this._hud.classList.add("pop"))}puntos(e){this._puntos=this.el("div","puntos");for(let t=0;t<e;t++)this._puntos.appendChild(this.el("i"));this.raiz.appendChild(this._puntos),requestAnimationFrame(()=>this._puntos.classList.add("ver"))}marcarPunto(e){this._puntos&&this._puntos.children[e]&&this._puntos.children[e].classList.add("ok")}mensaje({etiqueta:e,titulo:t,texto:i,firma:s,boton:a,estilo:n=""}){return new Promise(l=>{let h=this.el("div","msg "+n),u=this.el("div","msg-caja"),d=this.el("div","msg-et",e||""),c=this.el("h2","msg-h"),p=this.el("p","msg-p"),H=this.el("div","msg-f",s||""),g=this.el("button","btn-luz",a||this.T("Continuar \u2728"));U.brillo(),g.type="button",u.append(d,c,p,H,g),h.appendChild(u),this.raiz.appendChild(h),requestAnimationFrame(()=>h.classList.add("ver"));let N=!1,X=()=>{h.classList.remove("ver"),setTimeout(()=>h.remove(),500),l()};u.addEventListener("click",m=>{m.target!==g&&(N=!0)}),(async()=>(await B(350),await this.escribir(c,t,38,()=>N),await this.escribir(p,i,22,()=>N),g.classList.add("ver"),g.focus({preventScroll:!0}),g.addEventListener("click",()=>{U.click(),X()},{once:!0})))()})}async escribir(e,t,i,s){let a=Array.from(t||"");for(let n=0;n<=a.length;n++){if(s()){e.textContent=a.join("");return}e.textContent=a.slice(0,n).join(""),n<a.length&&await B(a[n-1]==="."||a[n-1]===","?i*5:i)}}final({titulo:e,texto:t,firma:i,gif:s,emoji:a,crearUrl:n,alRepetir:l}){let h=this.el("div","final"),u=this.el("div","final-caja");if(!s&&a&&u.appendChild(this.el("div","final-emoji",a)),s){let H=this.el("div","final-gif"),g=document.createElement("img");g.src=s,g.alt="",H.appendChild(g),u.appendChild(H)}u.append(this.el("h1","final-h",e),this.el("p","final-p",t),this.el("div","final-f",i));let d=this.el("div","final-acc"),c=this.el("button","btn-sec","\u21BB "+this.T("Ver de nuevo"));c.type="button",c.addEventListener("click",l);let p=this.el("a","btn-luz ver","\u{1F48C} "+this.T("Crea tu propia carta"));return p.href=n,p.target="_top",d.append(c,p),u.appendChild(d),h.appendChild(u),this.raiz.appendChild(h),requestAnimationFrame(()=>h.classList.add("ver")),h}opciones(e){return new Promise(t=>{let i=this.el("div","opciones");e.forEach((s,a)=>{let n=this.el("button",a?"btn-sec":"btn-luz",s);n.type="button",n.addEventListener("click",l=>{l.stopPropagation(),U.click(),i.remove(),t(a)}),i.appendChild(n)}),this.raiz.appendChild(i),requestAnimationFrame(()=>i.classList.add("ver"))})}barra(e){if(this._barra||(this._barra=this.el("div","barra-ui"),this._barra.appendChild(this.el("i")),this.raiz.appendChild(this._barra)),e==null){this._barra.remove(),this._barra=null;return}this._barra.firstChild.style.width=Math.round(e*100)+"%"}async destello(e="#fff",t=900){let i=this.el("div","destello");i.style.setProperty("--c",e),i.style.setProperty("--d",t+"ms"),document.body.appendChild(i),requestAnimationFrame(()=>i.classList.add("on")),await B(t),i.classList.remove("on"),setTimeout(()=>i.remove(),t+100)}vaciar(){this.raiz.querySelectorAll(".msg,.final,.hud,.puntos,.pista").forEach(e=>e.remove()),this._hud=this._pista=this._puntos=null}error(e){let t=document.getElementById("carga");t&&(t.querySelector("p").textContent=e)}},_e=class{constructor(e,t){this.boton=t,this.activa=!!e,this.generada=e==="cajita"||e==="chip"?new Ht(e):null,this.audio=new Audio,this.audio.loop=!0,this.audio.preload="auto",this.audio.setAttribute("playsinline",""),e&&!this.generada&&(this.audio.src=e),t.hidden=!1,t.addEventListener("click",i=>{i.stopPropagation(),this.mudo=!this.mudo,this.audio.muted=this.mudo,At(this.mudo),t.textContent=this.mudo?"\u{1F507}":"\u{1F50A}",t.setAttribute("aria-pressed",String(!this.mudo)),!this.mudo&&!this._sonando&&this.iniciar()}),document.addEventListener("visibilitychange",()=>{if(!(!this.activa||!this._sonando)){if(this.generada){document.hidden?this.generada.pausar():this.generada.reanudar();return}document.hidden?this.audio.pause():this.audio.play().catch(()=>{})}})}iniciar(){if(!this.activa)return;if(this.generada){this.generada.iniciar(),this._sonando=!0;return}this.audio.volume=0;let e=this.audio.play();e&&e.then(()=>{this._sonando=!0;let t=performance.now(),i=()=>{let s=Math.min(1,(performance.now()-t)/3e3);this.audio.volume=.55*s,s<1&&requestAnimationFrame(i)};i()}).catch(()=>{})}};var x=6,v=4;function Ce(o,e,t="#f6ead6",i=null){let s=document.createElement("canvas");s.width=o,s.height=e;let a=s.getContext("2d"),n=a.createLinearGradient(0,0,o,e);n.addColorStop(0,t),n.addColorStop(1,"#e9d6b6"),a.fillStyle=n,a.fillRect(0,0,o,e);for(let l=0;l<o*e/90;l++)a.fillStyle=`rgba(${Math.random()<.5?"120,90,50":"255,255,255"},${fe(.02,.07)})`,a.fillRect(Math.random()*o,Math.random()*e,fe(1,3),fe(1,2));return i&&(a.strokeStyle=i,a.lineWidth=o*.006,a.strokeRect(o*.03,e*.045,o*.94,e*.91)),{c:s,g:a}}function ie(o){let e=new pt(o);return e.colorSpace=ce,e.anisotropy=4,e}async function qt(){try{await Promise.race([document.fonts.load('80px "Great Vibes"'),B(1800)])}catch{}}function $t(o){return 74}var Me='"Great Vibes", "Segoe Script", "Brush Script MT", cursive';async function Ft(o,e,t){await qt();let i=t.tema,s=new de;s.background=new S("#07040f"),s.fog=new ut("#07040f",.012);let a=new pe(50,innerWidth/innerHeight,.1,500),n=()=>{let r=x*1.35,_=v*2.3,M=Math.tan(lt.degToRad(a.fov/2));return Math.max(r/(2*M*a.aspect),_/(2*M),9)};a.position.set(0,0,n()),o.usarEscena(s,a),o.brillo(.28,.45,.85),o.renderer.toneMappingExposure=.95;let l=zt(Math.round(2500*o.q.mult),180);l.material.uniforms.uPixel.value=o.renderer.getPixelRatio(),s.add(l);let h=[];[[i.c,-30,12,-90],[i.a,35,-10,-110],["#3a2cff",0,25,-130]].forEach(([r,_,M,P])=>{let L=new S(r),Ot=new ze({map:Rt(`rgba(${L.r*255|0},${L.g*255|0},${L.b*255|0},ALPHA)`),transparent:!0,depthWrite:!1,blending:k,opacity:.9}),he=new Be(Ot);he.position.set(_,M,P),he.scale.setScalar(120),s.add(he),h.push(he)}),s.add(new Tt("#fff1dc","#2a1840",.55));let u=new Et("#fff2df",1.15);u.position.set(-4,6,10),s.add(u);let d=new bt(i.a,0,8,2);s.add(d);let c=new K;s.add(c);let p=new K;c.add(p);let H=Ce(1024,683,"#efe0c6"),g=r=>new J({map:r,roughness:.92,side:He}),N=new R(new Ue(x,v),g(ie(H.c)));p.add(N);let X=Ce(1024,700,"#fffaf0",i.b),m=X.g;m.textAlign="center",m.textBaseline="middle",m.fillStyle=i.a,m.font=`120px ${Me}`,m.fillText(t.para?`${e.T("Para")} ${t.para}`:e.T("Una carta para ti"),512,260),m.font='64px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif',m.fillText(i.emoji,512,400),t.de&&(m.fillStyle="#6b4f2a",m.font=`70px ${Me}`,m.fillText(`${e.T("De")}: ${t.de}`,512,520));let I=new R(new Ue(x*.9,v*.9),new J({map:ie(X.c),roughness:.85,side:He}));I.position.z=.02,c.add(I);let G=new Fe;G.moveTo(-x/2,-v/2),G.lineTo(x/2,-v/2),G.lineTo(x/2,v/2),G.lineTo(0,v*.04),G.lineTo(-x/2,v/2),G.lineTo(-x/2,-v/2);let we=new De(G),Ge=we.attributes.uv,Oe=we.attributes.position;for(let r=0;r<Ge.count;r++)Ge.setXY(r,(Oe.getX(r)+x/2)/x,(Oe.getY(r)+v/2)/v);let E=Ce(1024,683,"#f6ead6");E.g.strokeStyle="rgba(120,90,50,.18)",E.g.lineWidth=3,E.g.beginPath(),E.g.moveTo(0,683),E.g.lineTo(512,400),E.g.lineTo(1024,683),E.g.stroke(),E.g.textAlign="center",E.g.fillStyle="#7a1d2f",E.g.font=`${$t(E.g)}px ${Me}`;let Ut=t.para?`${e.T("Para")} ${t.para}`:e.T("Una carta para ti"),Ve=yt(E.g,Ut,760);Ve.slice(0,2).forEach((r,_)=>E.g.fillText(r,512,625+_*62-(Ve.length>1?50:0)));let We=new R(we,g(ie(E.c)));We.position.z=.04,p.add(We);let W=new K;W.position.set(0,v/2,.06),p.add(W);let Y=new Fe;Y.moveTo(-x/2,0),Y.lineTo(x/2,0),Y.lineTo(0,-v*.52),Y.lineTo(-x/2,0);let Se=new De(Y),je=Se.attributes.uv,Qe=Se.attributes.position;for(let r=0;r<je.count;r++)je.setXY(r,(Qe.getX(r)+x/2)/x,(Qe.getY(r)+v)/v);let Dt=new R(Se,g(ie(Ce(1024,683,"#f1e2c8").c)));W.add(Dt);let T=new K;T.position.set(0,-v*.52,.06),W.add(T);let qe=new J({color:i.a,roughness:.38,metalness:.08,emissive:i.a,emissiveIntensity:.12}),$e=new R(new mt(.62,.66,.14,48),qe);$e.rotation.x=Math.PI/2,T.add($e);let ae=new R(new gt(.64,.07,10,48),qe),se=ae.geometry.attributes.position;for(let r=0;r<se.count;r++){let _=se.getX(r),M=se.getY(r),P=Math.atan2(M,_),L=1+Math.sin(P*9)*.035+Math.sin(P*4+1)*.02;se.setXY(r,_*L,M*L)}ae.geometry.computeVertexNormals(),ae.position.z=.04,T.add(ae);let re=document.createElement("canvas");re.width=re.height=256;let f=re.getContext("2d");f.fillStyle=i.a,f.fillRect(0,0,256,256),f.strokeStyle="rgba(0,0,0,.28)",f.lineWidth=8,f.beginPath(),f.arc(128,128,104,0,Math.PI*2),f.stroke(),f.strokeStyle="rgba(255,255,255,.25)",f.lineWidth=3,f.beginPath(),f.arc(128,128,92,0,Math.PI*2),f.stroke(),f.textAlign="center",f.textBaseline="middle";let Xe=(t.de||t.para||"\u2665").trim().charAt(0).toUpperCase()||"\u2665";f.font=`150px ${Me}`,f.fillStyle="rgba(0,0,0,.35)",f.fillText(Xe,132,140),f.fillStyle="rgba(255,240,220,.55)",f.fillText(Xe,126,134);let Ye=new R(new ft(.6,48),new J({map:ie(re),roughness:.35}));Ye.position.z=.075,T.add(Ye);let oe=new Be(new ze({map:St(),color:i.a,transparent:!0,opacity:0,depthWrite:!1,blending:k}));oe.scale.setScalar(3.4),oe.position.z=.1,T.add(oe);let O=new Lt(s,3e3);O.mat.size=.18;let y=0,Re=0,ye=0,ne={x:0,y:0},ke=r=>{ne.x=r.clientX/innerWidth-.5,ne.y=r.clientY/innerHeight-.5};addEventListener("pointermove",ke);let Ke=!0,Nt=o.agregar((r,_)=>{if(l.userData.tick(_),l.rotation.y+=r*.01,h.forEach((P,L)=>{P.material.rotation+=r*.02*(L%2?1:-1)}),O.tick(r),Re+=(ne.y*.25-Re)*.05,ye+=(ne.x*.35-ye)*.05,y&&(c.position.y=Math.sin(_*1.4)*.12*y,c.rotation.x=Re*y,c.rotation.y=ye*y,c.rotation.z=Math.sin(_*.9)*.03*y,oe.material.opacity=(.35+Math.sin(_*3)*.2)*y),Ke){let P=new w;T.getWorldPosition(P),O.explotar(P,Math.random()<.5?i.b:"#ffffff",3,.8)}let M=new w;T.getWorldPosition(M),d.position.set(M.x,M.y,M.z+1.2),a.lookAt(0,0,0)}),Je=()=>{a.position.z=n()};addEventListener("resize",Je),e.progreso(1),await e.ocultarCarga(),c.position.set(-14,9,-70),c.rotation.set(.6,-Math.PI*5,.8),await A(3.2,r=>{c.position.set(-14*(1-r),9*(1-r)+Math.sin(r*Math.PI)*2,-70*(1-r)),c.rotation.set(.6*(1-r),-Math.PI*5*(1-r),.8*(1-r))},F.outQuint),Ke=!1,Z(d,{intensity:2.5},1.2),y=0,await A(1,r=>{y=r}),e.pista("\u{1F48C} "+e.T("Toca el sello para abrir")),await new Promise(r=>{o.alTocar=()=>r()}),o.alTocar=null,e.pista(null);let It=t._alAbrir&&t._alAbrir();U.romper(),await A(.25,r=>T.scale.setScalar(1+r*.25),F.out);let Pe=new w;T.getWorldPosition(Pe),O.mat.size=.3,O.explotar(Pe,i.a,320,6),O.explotar(Pe,i.b,200,4),Z(d,{intensity:8},.2).then(()=>Z(d,{intensity:1},1));let Ae=T.position.clone();A(1.1,r=>{T.position.set(Ae.x+r*1.5,Ae.y-r*3-r*r*2,Ae.z+r*3),T.rotation.set(r*4,r*6,r*3),T.scale.setScalar(1.25*(1-r))},F.in).then(()=>{T.visible=!1}),await A(.7,r=>{y=1-r,c.rotation.set(c.rotation.x*(1-r),c.rotation.y*(1-r),c.rotation.z*(1-r))}),U.whoosh(),await A(1.1,r=>{W.rotation.x=r*Math.PI*.96,r>.5&&(W.position.z=-.01)},F.inOut),await Z(I.position,{y:v*.78},1.3,F.inOut),I.position.z=.1,A(1.4,r=>{p.position.y=-r*9,p.rotation.z=r*.5,p.rotation.x=r*.6},F.in);let Ze=a.position.z-2.4,le=I.position.clone();await A(1.8,r=>{I.position.set(le.x,le.y*(1-r),le.z+(Ze-le.z)*r),I.rotation.y=Math.sin(r*Math.PI)*.25},F.inOut),O.explotar(new w(0,0,Ze-1),i.b,300,5),U.campana();let Gt=e.destello("#fff6e8",700);return await B(650),Nt(),removeEventListener("pointermove",ke),removeEventListener("resize",Je),o.limpiar(s),await Gt,It}var Ie={universo:()=>import("./partes/universo-ZLYZZDUI.js").then(o=>o.universo),flores:()=>import("./partes/flores-3PBHSUEX.js").then(o=>o.flores),rosa:()=>import("./partes/rosa-AEIVGMNA.js").then(o=>o.default),pastel:()=>import("./partes/pastel-C4T5IHNQ.js").then(o=>o.default),regalo:()=>import("./partes/regalo-RCS5CPTD.js").then(o=>o.default),globos:()=>import("./partes/globos-ZMFHTQUV.js").then(o=>o.default),linternas:()=>import("./partes/linternas-V2U3X6WX.js").then(o=>o.default),estrellas:()=>import("./partes/estrellas-6OYDPYTN.js").then(o=>o.default),libro:()=>import("./partes/libro-SF5B355J.js").then(o=>o.default),botella:()=>import("./partes/botella-CUQ7H4XJ.js").then(o=>o.default),arbol:()=>import("./partes/arbol-G3TQCPLI.js").then(o=>o.default),arcade:()=>import("./partes/arcade-IKMQ6SEZ.js").then(o=>o.default)};function Xt(){try{let o=document.createElement("canvas");return!!(window.WebGLRenderingContext&&(o.getContext("webgl2")||o.getContext("webgl")))}catch{return!1}}async function Yt(){let o=window.Carta,e=await o.decodificar(location.hash),t=!e,i=(navigator.language||"").toLowerCase().startsWith("pt")?"pt":"es",a=new URLSearchParams(location.search).get("demo"),n=Ie[a]?a:"universo",l=o.completar(e||{p:n,l:i,para:i==="pt"?"Voc\xEA":""});Ie[l.p]||(l.p="universo");let h=Ie[l.p](),u=new Ee(l.l);if(document.documentElement.lang=l.l==="pt"?"pt-BR":"es",document.title=l.para?`\u{1F48C} ${u.T("Para")} ${l.para}`:`\u{1F48C} ${u.T("Una carta para ti")}`,document.querySelector("#carga p").textContent=u.T("Cargando la magia\u2026"),u.progreso(.3),!Xt()){u.error(u.T("Tu navegador no puede mostrar esta carta en 3D. Prueba con Chrome actualizado."));return}let d=new URLSearchParams(location.search).has("vista"),c=document.getElementById("btn-musica");c.setAttribute("aria-label",u.T("M\xFAsica"));let p=l.a==="cajita"||l.a==="chip"?l.a:`../assets/musica-${l.a}.mp3`,H=new _e(l.a!=="no"&&!d?p:"",c);if(t&&!d){let m=document.createElement("a");m.className="ejemplo",m.href="../"+(a?"?p="+l.p:""),m.target="_top",m.textContent=`\u2728 ${u.T("Esta es una carta de ejemplo")} \xB7 ${u.T("Crea tu propia carta")}`,document.body.appendChild(m)}u.progreso(.6);let g=new xe(document.getElementById("escena"));u.progreso(.85),l._alAbrir=()=>H.iniciar(),await Ft(g,u,l);let N={gif:"../assets/baile.gif",crearUrl:"../",repetir:()=>location.reload(),prueba:new URLSearchParams(location.search).has("prueba")};await(await h)(g,u,l,N)}Yt().catch(o=>{console.error(o);let e=document.querySelector("#carga p");e&&(e.textContent="Ups\u2026 algo fall\xF3 al abrir la carta. Recarga la p\xE1gina.")});
