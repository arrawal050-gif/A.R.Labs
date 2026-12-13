"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[752],{93580:function(e,t,n){let i,r;n.d(t,{x:function(){return k}});var o=n(1119),a=n(2265),l=n(72079),s=n(9285);let c=new l.ZzF,d=new l.Pa4;class u extends l.L5s{constructor(){super(),this.isLineSegmentsGeometry=!0,this.type="LineSegmentsGeometry",this.setIndex([0,2,1,2,3,1,2,4,3,4,5,3,4,6,5,6,7,5]),this.setAttribute("position",new l.a$l([-1,2,0,1,2,0,-1,1,0,1,1,0,-1,0,0,1,0,0,-1,-1,0,1,-1,0],3)),this.setAttribute("uv",new l.a$l([-1,2,1,2,-1,1,1,1,-1,-1,1,-1,-1,-2,1,-2],2))}applyMatrix4(e){let t=this.attributes.instanceStart,n=this.attributes.instanceEnd;return void 0!==t&&(t.applyMatrix4(e),n.applyMatrix4(e),t.needsUpdate=!0),null!==this.boundingBox&&this.computeBoundingBox(),null!==this.boundingSphere&&this.computeBoundingSphere(),this}setPositions(e){let t;e instanceof Float32Array?t=e:Array.isArray(e)&&(t=new Float32Array(e));let n=new l.$TI(t,6,1);return this.setAttribute("instanceStart",new l.kB5(n,3,0)),this.setAttribute("instanceEnd",new l.kB5(n,3,3)),this.computeBoundingBox(),this.computeBoundingSphere(),this}setColors(e,t=3){let n;e instanceof Float32Array?n=e:Array.isArray(e)&&(n=new Float32Array(e));let i=new l.$TI(n,2*t,1);return this.setAttribute("instanceColorStart",new l.kB5(i,t,0)),this.setAttribute("instanceColorEnd",new l.kB5(i,t,t)),this}fromWireframeGeometry(e){return this.setPositions(e.attributes.position.array),this}fromEdgesGeometry(e){return this.setPositions(e.attributes.position.array),this}fromMesh(e){return this.fromWireframeGeometry(new l.Uk6(e.geometry)),this}fromLineSegments(e){let t=e.geometry;return this.setPositions(t.attributes.position.array),this}computeBoundingBox(){null===this.boundingBox&&(this.boundingBox=new l.ZzF);let e=this.attributes.instanceStart,t=this.attributes.instanceEnd;void 0!==e&&void 0!==t&&(this.boundingBox.setFromBufferAttribute(e),c.setFromBufferAttribute(t),this.boundingBox.union(c))}computeBoundingSphere(){null===this.boundingSphere&&(this.boundingSphere=new l.aLr),null===this.boundingBox&&this.computeBoundingBox();let e=this.attributes.instanceStart,t=this.attributes.instanceEnd;if(void 0!==e&&void 0!==t){let n=this.boundingSphere.center;this.boundingBox.getCenter(n);let i=0;for(let r=0,o=e.count;r<o;r++)d.fromBufferAttribute(e,r),i=Math.max(i,n.distanceToSquared(d)),d.fromBufferAttribute(t,r),i=Math.max(i,n.distanceToSquared(d));this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error("THREE.LineSegmentsGeometry.computeBoundingSphere(): Computed radius is NaN. The instanced position data is likely to have NaN values.",this)}}toJSON(){}applyMatrix(e){return console.warn("THREE.LineSegmentsGeometry: applyMatrix() has been renamed to applyMatrix4()."),this.applyMatrix4(e)}}var f=n(51448);let p=parseInt(l.UZH.replace(/\D+/g,""));class h extends l.jyz{constructor(e){super({type:"LineMaterial",uniforms:l.rDY.clone(l.rDY.merge([f.UniformsLib.common,f.UniformsLib.fog,{worldUnits:{value:1},linewidth:{value:1},resolution:{value:new l.FM8(1,1)},dashOffset:{value:0},dashScale:{value:1},dashSize:{value:1},gapSize:{value:1}}])),vertexShader:`
				#include <common>
				#include <fog_pars_vertex>
				#include <logdepthbuf_pars_vertex>
				#include <clipping_planes_pars_vertex>

				uniform float linewidth;
				uniform vec2 resolution;

				attribute vec3 instanceStart;
				attribute vec3 instanceEnd;

				#ifdef USE_COLOR
					#ifdef USE_LINE_COLOR_ALPHA
						varying vec4 vLineColor;
						attribute vec4 instanceColorStart;
						attribute vec4 instanceColorEnd;
					#else
						varying vec3 vLineColor;
						attribute vec3 instanceColorStart;
						attribute vec3 instanceColorEnd;
					#endif
				#endif

				#ifdef WORLD_UNITS

					varying vec4 worldPos;
					varying vec3 worldStart;
					varying vec3 worldEnd;

					#ifdef USE_DASH

						varying vec2 vUv;

					#endif

				#else

					varying vec2 vUv;

				#endif

				#ifdef USE_DASH

					uniform float dashScale;
					attribute float instanceDistanceStart;
					attribute float instanceDistanceEnd;
					varying float vLineDistance;

				#endif

				void trimSegment( const in vec4 start, inout vec4 end ) {

					// trim end segment so it terminates between the camera plane and the near plane

					// conservative estimate of the near plane
					float a = projectionMatrix[ 2 ][ 2 ]; // 3nd entry in 3th column
					float b = projectionMatrix[ 3 ][ 2 ]; // 3nd entry in 4th column
					float nearEstimate = - 0.5 * b / a;

					float alpha = ( nearEstimate - start.z ) / ( end.z - start.z );

					end.xyz = mix( start.xyz, end.xyz, alpha );

				}

				void main() {

					#ifdef USE_COLOR

						vLineColor = ( position.y < 0.5 ) ? instanceColorStart : instanceColorEnd;

					#endif

					#ifdef USE_DASH

						vLineDistance = ( position.y < 0.5 ) ? dashScale * instanceDistanceStart : dashScale * instanceDistanceEnd;
						vUv = uv;

					#endif

					float aspect = resolution.x / resolution.y;

					// camera space
					vec4 start = modelViewMatrix * vec4( instanceStart, 1.0 );
					vec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );

					#ifdef WORLD_UNITS

						worldStart = start.xyz;
						worldEnd = end.xyz;

					#else

						vUv = uv;

					#endif

					// special case for perspective projection, and segments that terminate either in, or behind, the camera plane
					// clearly the gpu firmware has a way of addressing this issue when projecting into ndc space
					// but we need to perform ndc-space calculations in the shader, so we must address this issue directly
					// perhaps there is a more elegant solution -- WestLangley

					bool perspective = ( projectionMatrix[ 2 ][ 3 ] == - 1.0 ); // 4th entry in the 3rd column

					if ( perspective ) {

						if ( start.z < 0.0 && end.z >= 0.0 ) {

							trimSegment( start, end );

						} else if ( end.z < 0.0 && start.z >= 0.0 ) {

							trimSegment( end, start );

						}

					}

					// clip space
					vec4 clipStart = projectionMatrix * start;
					vec4 clipEnd = projectionMatrix * end;

					// ndc space
					vec3 ndcStart = clipStart.xyz / clipStart.w;
					vec3 ndcEnd = clipEnd.xyz / clipEnd.w;

					// direction
					vec2 dir = ndcEnd.xy - ndcStart.xy;

					// account for clip-space aspect ratio
					dir.x *= aspect;
					dir = normalize( dir );

					#ifdef WORLD_UNITS

						// get the offset direction as perpendicular to the view vector
						vec3 worldDir = normalize( end.xyz - start.xyz );
						vec3 offset;
						if ( position.y < 0.5 ) {

							offset = normalize( cross( start.xyz, worldDir ) );

						} else {

							offset = normalize( cross( end.xyz, worldDir ) );

						}

						// sign flip
						if ( position.x < 0.0 ) offset *= - 1.0;

						float forwardOffset = dot( worldDir, vec3( 0.0, 0.0, 1.0 ) );

						// don't extend the line if we're rendering dashes because we
						// won't be rendering the endcaps
						#ifndef USE_DASH

							// extend the line bounds to encompass  endcaps
							start.xyz += - worldDir * linewidth * 0.5;
							end.xyz += worldDir * linewidth * 0.5;

							// shift the position of the quad so it hugs the forward edge of the line
							offset.xy -= dir * forwardOffset;
							offset.z += 0.5;

						#endif

						// endcaps
						if ( position.y > 1.0 || position.y < 0.0 ) {

							offset.xy += dir * 2.0 * forwardOffset;

						}

						// adjust for linewidth
						offset *= linewidth * 0.5;

						// set the world position
						worldPos = ( position.y < 0.5 ) ? start : end;
						worldPos.xyz += offset;

						// project the worldpos
						vec4 clip = projectionMatrix * worldPos;

						// shift the depth of the projected points so the line
						// segments overlap neatly
						vec3 clipPose = ( position.y < 0.5 ) ? ndcStart : ndcEnd;
						clip.z = clipPose.z * clip.w;

					#else

						vec2 offset = vec2( dir.y, - dir.x );
						// undo aspect ratio adjustment
						dir.x /= aspect;
						offset.x /= aspect;

						// sign flip
						if ( position.x < 0.0 ) offset *= - 1.0;

						// endcaps
						if ( position.y < 0.0 ) {

							offset += - dir;

						} else if ( position.y > 1.0 ) {

							offset += dir;

						}

						// adjust for linewidth
						offset *= linewidth;

						// adjust for clip-space to screen-space conversion // maybe resolution should be based on viewport ...
						offset /= resolution.y;

						// select end
						vec4 clip = ( position.y < 0.5 ) ? clipStart : clipEnd;

						// back to clip space
						offset *= clip.w;

						clip.xy += offset;

					#endif

					gl_Position = clip;

					vec4 mvPosition = ( position.y < 0.5 ) ? start : end; // this is an approximation

					#include <logdepthbuf_vertex>
					#include <clipping_planes_vertex>
					#include <fog_vertex>

				}
			`,fragmentShader:`
				uniform vec3 diffuse;
				uniform float opacity;
				uniform float linewidth;

				#ifdef USE_DASH

					uniform float dashOffset;
					uniform float dashSize;
					uniform float gapSize;

				#endif

				varying float vLineDistance;

				#ifdef WORLD_UNITS

					varying vec4 worldPos;
					varying vec3 worldStart;
					varying vec3 worldEnd;

					#ifdef USE_DASH

						varying vec2 vUv;

					#endif

				#else

					varying vec2 vUv;

				#endif

				#include <common>
				#include <fog_pars_fragment>
				#include <logdepthbuf_pars_fragment>
				#include <clipping_planes_pars_fragment>

				#ifdef USE_COLOR
					#ifdef USE_LINE_COLOR_ALPHA
						varying vec4 vLineColor;
					#else
						varying vec3 vLineColor;
					#endif
				#endif

				vec2 closestLineToLine(vec3 p1, vec3 p2, vec3 p3, vec3 p4) {

					float mua;
					float mub;

					vec3 p13 = p1 - p3;
					vec3 p43 = p4 - p3;

					vec3 p21 = p2 - p1;

					float d1343 = dot( p13, p43 );
					float d4321 = dot( p43, p21 );
					float d1321 = dot( p13, p21 );
					float d4343 = dot( p43, p43 );
					float d2121 = dot( p21, p21 );

					float denom = d2121 * d4343 - d4321 * d4321;

					float numer = d1343 * d4321 - d1321 * d4343;

					mua = numer / denom;
					mua = clamp( mua, 0.0, 1.0 );
					mub = ( d1343 + d4321 * ( mua ) ) / d4343;
					mub = clamp( mub, 0.0, 1.0 );

					return vec2( mua, mub );

				}

				void main() {

					#include <clipping_planes_fragment>

					#ifdef USE_DASH

						if ( vUv.y < - 1.0 || vUv.y > 1.0 ) discard; // discard endcaps

						if ( mod( vLineDistance + dashOffset, dashSize + gapSize ) > dashSize ) discard; // todo - FIX

					#endif

					float alpha = opacity;

					#ifdef WORLD_UNITS

						// Find the closest points on the view ray and the line segment
						vec3 rayEnd = normalize( worldPos.xyz ) * 1e5;
						vec3 lineDir = worldEnd - worldStart;
						vec2 params = closestLineToLine( worldStart, worldEnd, vec3( 0.0, 0.0, 0.0 ), rayEnd );

						vec3 p1 = worldStart + lineDir * params.x;
						vec3 p2 = rayEnd * params.y;
						vec3 delta = p1 - p2;
						float len = length( delta );
						float norm = len / linewidth;

						#ifndef USE_DASH

							#ifdef USE_ALPHA_TO_COVERAGE

								float dnorm = fwidth( norm );
								alpha = 1.0 - smoothstep( 0.5 - dnorm, 0.5 + dnorm, norm );

							#else

								if ( norm > 0.5 ) {

									discard;

								}

							#endif

						#endif

					#else

						#ifdef USE_ALPHA_TO_COVERAGE

							// artifacts appear on some hardware if a derivative is taken within a conditional
							float a = vUv.x;
							float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
							float len2 = a * a + b * b;
							float dlen = fwidth( len2 );

							if ( abs( vUv.y ) > 1.0 ) {

								alpha = 1.0 - smoothstep( 1.0 - dlen, 1.0 + dlen, len2 );

							}

						#else

							if ( abs( vUv.y ) > 1.0 ) {

								float a = vUv.x;
								float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
								float len2 = a * a + b * b;

								if ( len2 > 1.0 ) discard;

							}

						#endif

					#endif

					vec4 diffuseColor = vec4( diffuse, alpha );
					#ifdef USE_COLOR
						#ifdef USE_LINE_COLOR_ALPHA
							diffuseColor *= vLineColor;
						#else
							diffuseColor.rgb *= vLineColor;
						#endif
					#endif

					#include <logdepthbuf_fragment>

					gl_FragColor = diffuseColor;

					#include <tonemapping_fragment>
					#include <${p>=154?"colorspace_fragment":"encodings_fragment"}>
					#include <fog_fragment>
					#include <premultiplied_alpha_fragment>

				}
			`,clipping:!0}),this.isLineMaterial=!0,this.onBeforeCompile=function(){this.transparent?this.defines.USE_LINE_COLOR_ALPHA="1":delete this.defines.USE_LINE_COLOR_ALPHA},Object.defineProperties(this,{color:{enumerable:!0,get:function(){return this.uniforms.diffuse.value},set:function(e){this.uniforms.diffuse.value=e}},worldUnits:{enumerable:!0,get:function(){return"WORLD_UNITS"in this.defines},set:function(e){!0===e?this.defines.WORLD_UNITS="":delete this.defines.WORLD_UNITS}},linewidth:{enumerable:!0,get:function(){return this.uniforms.linewidth.value},set:function(e){this.uniforms.linewidth.value=e}},dashed:{enumerable:!0,get:function(){return"USE_DASH"in this.defines},set(e){!!e!="USE_DASH"in this.defines&&(this.needsUpdate=!0),!0===e?this.defines.USE_DASH="":delete this.defines.USE_DASH}},dashScale:{enumerable:!0,get:function(){return this.uniforms.dashScale.value},set:function(e){this.uniforms.dashScale.value=e}},dashSize:{enumerable:!0,get:function(){return this.uniforms.dashSize.value},set:function(e){this.uniforms.dashSize.value=e}},dashOffset:{enumerable:!0,get:function(){return this.uniforms.dashOffset.value},set:function(e){this.uniforms.dashOffset.value=e}},gapSize:{enumerable:!0,get:function(){return this.uniforms.gapSize.value},set:function(e){this.uniforms.gapSize.value=e}},opacity:{enumerable:!0,get:function(){return this.uniforms.opacity.value},set:function(e){this.uniforms.opacity.value=e}},resolution:{enumerable:!0,get:function(){return this.uniforms.resolution.value},set:function(e){this.uniforms.resolution.value.copy(e)}},alphaToCoverage:{enumerable:!0,get:function(){return"USE_ALPHA_TO_COVERAGE"in this.defines},set:function(e){!!e!="USE_ALPHA_TO_COVERAGE"in this.defines&&(this.needsUpdate=!0),!0===e?(this.defines.USE_ALPHA_TO_COVERAGE="",this.extensions.derivatives=!0):(delete this.defines.USE_ALPHA_TO_COVERAGE,this.extensions.derivatives=!1)}}}),this.setValues(e)}}let v=p>=125?"uv1":"uv2",m=new l.Ltg,y=new l.Pa4,g=new l.Pa4,b=new l.Ltg,w=new l.Ltg,S=new l.Ltg,x=new l.Pa4,E=new l.yGw,O=new l.Zzh,z=new l.Pa4,A=new l.ZzF,L=new l.aLr,_=new l.Ltg;function P(e,t,n){return _.set(0,0,-t,1).applyMatrix4(e.projectionMatrix),_.multiplyScalar(1/_.w),_.x=r/n.width,_.y=r/n.height,_.applyMatrix4(e.projectionMatrixInverse),_.multiplyScalar(1/_.w),Math.abs(Math.max(_.x,_.y))}class M extends l.Kj0{constructor(e=new u,t=new h({color:16777215*Math.random()})){super(e,t),this.isLineSegments2=!0,this.type="LineSegments2"}computeLineDistances(){let e=this.geometry,t=e.attributes.instanceStart,n=e.attributes.instanceEnd,i=new Float32Array(2*t.count);for(let e=0,r=0,o=t.count;e<o;e++,r+=2)y.fromBufferAttribute(t,e),g.fromBufferAttribute(n,e),i[r]=0===r?0:i[r-1],i[r+1]=i[r]+y.distanceTo(g);let r=new l.$TI(i,2,1);return e.setAttribute("instanceDistanceStart",new l.kB5(r,1,0)),e.setAttribute("instanceDistanceEnd",new l.kB5(r,1,1)),this}raycast(e,t){let n,o;let a=this.material.worldUnits,s=e.camera;null!==s||a||console.error('LineSegments2: "Raycaster.camera" needs to be set in order to raycast against LineSegments2 while worldUnits is set to false.');let c=void 0!==e.params.Line2&&e.params.Line2.threshold||0;i=e.ray;let d=this.matrixWorld,u=this.geometry,f=this.material;if(r=f.linewidth+c,null===u.boundingSphere&&u.computeBoundingSphere(),L.copy(u.boundingSphere).applyMatrix4(d),a)n=.5*r;else{let e=Math.max(s.near,L.distanceToPoint(i.origin));n=P(s,e,f.resolution)}if(L.radius+=n,!1!==i.intersectsSphere(L)){if(null===u.boundingBox&&u.computeBoundingBox(),A.copy(u.boundingBox).applyMatrix4(d),a)o=.5*r;else{let e=Math.max(s.near,A.distanceToPoint(i.origin));o=P(s,e,f.resolution)}A.expandByScalar(o),!1!==i.intersectsBox(A)&&(a?function(e,t){let n=e.matrixWorld,o=e.geometry,a=o.attributes.instanceStart,s=o.attributes.instanceEnd,c=Math.min(o.instanceCount,a.count);for(let o=0;o<c;o++){O.start.fromBufferAttribute(a,o),O.end.fromBufferAttribute(s,o),O.applyMatrix4(n);let c=new l.Pa4,d=new l.Pa4;i.distanceSqToSegment(O.start,O.end,d,c),d.distanceTo(c)<.5*r&&t.push({point:d,pointOnLine:c,distance:i.origin.distanceTo(d),object:e,face:null,faceIndex:o,uv:null,[v]:null})}}(this,t):function(e,t,n){let o=t.projectionMatrix,a=e.material.resolution,s=e.matrixWorld,c=e.geometry,d=c.attributes.instanceStart,u=c.attributes.instanceEnd,f=Math.min(c.instanceCount,d.count),p=-t.near;i.at(1,S),S.w=1,S.applyMatrix4(t.matrixWorldInverse),S.applyMatrix4(o),S.multiplyScalar(1/S.w),S.x*=a.x/2,S.y*=a.y/2,S.z=0,x.copy(S),E.multiplyMatrices(t.matrixWorldInverse,s);for(let t=0;t<f;t++){if(b.fromBufferAttribute(d,t),w.fromBufferAttribute(u,t),b.w=1,w.w=1,b.applyMatrix4(E),w.applyMatrix4(E),b.z>p&&w.z>p)continue;if(b.z>p){let e=b.z-w.z,t=(b.z-p)/e;b.lerp(w,t)}else if(w.z>p){let e=w.z-b.z,t=(w.z-p)/e;w.lerp(b,t)}b.applyMatrix4(o),w.applyMatrix4(o),b.multiplyScalar(1/b.w),w.multiplyScalar(1/w.w),b.x*=a.x/2,b.y*=a.y/2,w.x*=a.x/2,w.y*=a.y/2,O.start.copy(b),O.start.z=0,O.end.copy(w),O.end.z=0;let c=O.closestPointToPointParameter(x,!0);O.at(c,z);let f=l.M8C.lerp(b.z,w.z,c),h=f>=-1&&f<=1,m=x.distanceTo(z)<.5*r;if(h&&m){O.start.fromBufferAttribute(d,t),O.end.fromBufferAttribute(u,t),O.start.applyMatrix4(s),O.end.applyMatrix4(s);let r=new l.Pa4,o=new l.Pa4;i.distanceSqToSegment(O.start,O.end,o,r),n.push({point:o,pointOnLine:r,distance:i.origin.distanceTo(o),object:e,face:null,faceIndex:t,uv:null,[v]:null})}}}(this,s,t))}}onBeforeRender(e){let t=this.material.uniforms;t&&t.resolution&&(e.getViewport(m),this.material.uniforms.resolution.value.set(m.z,m.w))}}class j extends u{constructor(){super(),this.isLineGeometry=!0,this.type="LineGeometry"}setPositions(e){let t=e.length-3,n=new Float32Array(2*t);for(let i=0;i<t;i+=3)n[2*i]=e[i],n[2*i+1]=e[i+1],n[2*i+2]=e[i+2],n[2*i+3]=e[i+3],n[2*i+4]=e[i+4],n[2*i+5]=e[i+5];return super.setPositions(n),this}setColors(e,t=3){let n=e.length-t,i=new Float32Array(2*n);if(3===t)for(let r=0;r<n;r+=t)i[2*r]=e[r],i[2*r+1]=e[r+1],i[2*r+2]=e[r+2],i[2*r+3]=e[r+3],i[2*r+4]=e[r+4],i[2*r+5]=e[r+5];else for(let r=0;r<n;r+=t)i[2*r]=e[r],i[2*r+1]=e[r+1],i[2*r+2]=e[r+2],i[2*r+3]=e[r+3],i[2*r+4]=e[r+4],i[2*r+5]=e[r+5],i[2*r+6]=e[r+6],i[2*r+7]=e[r+7];return super.setColors(i,t),this}fromLine(e){let t=e.geometry;return this.setPositions(t.attributes.position.array),this}}class U extends M{constructor(e=new j,t=new h({color:16777215*Math.random()})){super(e,t),this.isLine2=!0,this.type="Line2"}}let k=a.forwardRef(function({points:e,color:t=16777215,vertexColors:n,linewidth:i,lineWidth:r,segments:c,dashed:d,...f},p){var v,m;let y=(0,s.D)(e=>e.size),g=a.useMemo(()=>c?new M:new U,[c]),[b]=a.useState(()=>new h),w=(null==n||null==(v=n[0])?void 0:v.length)===4?4:3,S=a.useMemo(()=>{let i=c?new u:new j,r=e.map(e=>{let t=Array.isArray(e);return e instanceof l.Pa4||e instanceof l.Ltg?[e.x,e.y,e.z]:e instanceof l.FM8?[e.x,e.y,0]:t&&3===e.length?[e[0],e[1],e[2]]:t&&2===e.length?[e[0],e[1],0]:e});if(i.setPositions(r.flat()),n){t=16777215;let e=n.map(e=>e instanceof l.Ilk?e.toArray():e);i.setColors(e.flat(),w)}return i},[e,c,n,w]);return a.useLayoutEffect(()=>{g.computeLineDistances()},[e,g]),a.useLayoutEffect(()=>{d?b.defines.USE_DASH="":delete b.defines.USE_DASH,b.needsUpdate=!0},[d,b]),a.useEffect(()=>()=>{S.dispose(),b.dispose()},[S]),a.createElement("primitive",(0,o.Z)({object:g,ref:p},f),a.createElement("primitive",{object:S,attach:"geometry"}),a.createElement("primitive",(0,o.Z)({object:b,attach:"material",color:t,vertexColors:!!n,resolution:[y.width,y.height],linewidth:null!==(m=null!=i?i:r)&&void 0!==m?m:1,dashed:d,transparent:4===w},f)))})},65941:function(e,t,n){n.d(t,{D:function(){return V}});var i=n(2265),r=n(54887),o=n(1098),a=n(19493),l=n(34348),s=n(48777),c=n(19763),d=n(41637),u=n(40130),f=n(59747),p=n(56175),h=n(66742),v=["color"];function m(e,t){var n=Object.keys(e);if(Object.getOwnPropertySymbols){var i=Object.getOwnPropertySymbols(e);t&&(i=i.filter(function(t){return Object.getOwnPropertyDescriptor(e,t).enumerable})),n.push.apply(n,i)}return n}function y(e){for(var t=1;t<arguments.length;t++){var n=null!=arguments[t]?arguments[t]:{};t%2?m(Object(n),!0).forEach(function(t){var i,r;i=t,r=n[t],(i=function(e){var t=function(e,t){if("object"!=typeof e||!e)return e;var n=e[Symbol.toPrimitive];if(void 0!==n){var i=n.call(e,t||"default");if("object"!=typeof i)return i;throw TypeError("@@toPrimitive must return a primitive value.")}return("string"===t?String:Number)(e)}(e,"string");return"symbol"==typeof t?t:t+""}(i))in e?Object.defineProperty(e,i,{value:r,enumerable:!0,configurable:!0,writable:!0}):e[i]=r}):Object.getOwnPropertyDescriptors?Object.defineProperties(e,Object.getOwnPropertyDescriptors(n)):m(Object(n)).forEach(function(t){Object.defineProperty(e,t,Object.getOwnPropertyDescriptor(n,t))})}return e}function g(){return(g=Object.assign?Object.assign.bind():function(e){for(var t=1;t<arguments.length;t++){var n=arguments[t];for(var i in n)({}).hasOwnProperty.call(n,i)&&(e[i]=n[i])}return e}).apply(null,arguments)}var b={width:32,height:32},w={align:"center",iconSize:14,inactiveColor:"#ccc",layout:"horizontal",verticalAlign:"middle",labelStyle:{}};function S(e){var t,n,r=e.dot,o=e.color,a=e.dotColors,l=r.symbol,s=(0,c.K)(l,20,"diameter");return i.createElement("g",{className:"recharts-legend-icon"},i.createElement("path",{strokeWidth:4,fill:"none",stroke:o,d:"M0,".concat(16,"H").concat(16-s,"M").concat(16+s,",").concat(16,"H").concat(32)}),i.createElement(c.v,{type:l,cx:16,cy:16,size:20,sizeType:"diameter",fill:null!==(t=a.fill)&&void 0!==t?t:"none",stroke:null!==(n=a.stroke)&&void 0!==n?n:o,strokeWidth:3,strokeLinejoin:"round"}))}function x(e){var t,n=e.dot,r=e.color,o=e.dotColors,a=null!=o.stroke&&"none"!==o.stroke,l=a?{stroke:o.stroke,strokeWidth:3,strokeLinejoin:"round"}:{};return i.createElement(c.v,g({fill:null!==(t=o.fill)&&void 0!==t?t:r},l,{cx:16,cy:16,size:a?29:32,sizeType:"diameter",type:n.symbol}))}function E(e){var t,n,r,o,a,l=e.data,s=e.iconType,d=e.inactiveColor,u=32/6,f=32/3,v=l.inactive?d:l.color,m=null!=s?s:l.type,g=(0,h.L)("recharts-legend-fill"),w=l.inactive?void 0:l.fill;if("none"===m)return null;var E=v,O=null;if(null!=w){var z=w.definition;E=(0,p.v9)(g),O=i.createElement("defs",null,i.createElement(z,{id:g,color:v,bounds:b}))}if("plainline"===m)return i.createElement("line",{strokeWidth:4,fill:"none",stroke:v,strokeDasharray:function(e){if("object"==typeof e&&null!==e&&"strokeDasharray"in e&&null!=e.strokeDasharray)return String(e.strokeDasharray)}(l.payload),x1:0,y1:16,x2:32,y2:16,className:"recharts-legend-icon"});var A=null==l.dot?void 0:(t=l.dot,n=l,r=d,o=t.fill,a=t.stroke,n.inactive?{fill:null!=o&&"none"!==o&&(o===n.color||o===a)?r:o,stroke:null!=a&&"none"!==a?r:a}:{fill:o,stroke:a});if("line"===m&&null!=l.dot&&null!=A)return i.createElement(S,{dot:l.dot,color:v,dotColors:A});if("line"===m)return i.createElement("path",{strokeWidth:4,fill:"none",stroke:v,d:"M0,".concat(16,"h").concat(f,"\n            A").concat(u,",").concat(u,",0,1,1,").concat(2*f,",").concat(16,"\n            H").concat(32,"M").concat(2*f,",").concat(16,"\n            A").concat(u,",").concat(u,",0,1,1,").concat(f,",").concat(16),className:"recharts-legend-icon"});if("rect"===m)return i.createElement(i.Fragment,null,O,i.createElement("path",{stroke:"none",fill:E,d:"M0,".concat(4,"h").concat(32,"v").concat(24,"h").concat(-32,"z"),className:"recharts-legend-icon"}));if(i.isValidElement(l.legendIcon)){var L=y({},l);return delete L.legendIcon,delete L.fill,i.cloneElement(l.legendIcon,L)}return null!=l.dot&&null!=A&&m===l.dot.symbol?i.createElement(x,{dot:l.dot,color:v,dotColors:A}):i.createElement(i.Fragment,null,O,i.createElement(c.v,{fill:E,cx:16,cy:16,size:32,sizeType:"diameter",type:m}))}function O(e){var t=e.payload,n=e.iconSize,r=e.layout,o=e.formatter,a=e.inactiveColor,c=e.iconType,u=e.labelStyle,f=e.typographyColor,p={x:0,y:0,width:32,height:32},h={display:"horizontal"===r?"inline-block":"block",marginRight:10,whiteSpace:"nowrap"},v={display:"inline-block",verticalAlign:"middle",marginRight:4};return t.map((t,r)=>{var m,b,w,S,x=t.formatter||o,O=(0,l.W)({"recharts-legend-item":!0,["legend-item-".concat(r)]:!0,inactive:t.inactive});if("none"===t.type)return null;var z="object"==typeof u?y({},u):{};z.color=t.inactive?a:null!==(m=null!==(b=z.color)&&void 0!==b?b:t.color)&&void 0!==m?m:f,null!==(w=z.whiteSpace)&&void 0!==w||(z.whiteSpace="normal"),null!==(S=z.overflowWrap)&&void 0!==S||(z.overflowWrap="break-word");var A=x?x(t.value,t,r):t.value;return i.createElement("li",g({className:O,style:h,key:"legend-item-".concat(r)},(0,d.bw)(e,t,r)),i.createElement(s.T,{width:n,height:n,viewBox:p,style:v,"aria-label":null==t.value?"legend icon":"".concat(t.value," legend icon")},i.createElement(E,{data:t,iconType:c,inactiveColor:a})),i.createElement("span",{className:"recharts-legend-item-text",style:z},A))})}var z=e=>{var t,n,r=(0,f.N)(e=>({typography:e.typography,legend:e.legend}),{},void 0),o=(0,u.j)(e,w),a=o.payload,l=o.layout,s=o.align,c=null!==(t=null==r?void 0:r.typography)&&void 0!==t?t:{},d=c.color,p=function(e,t){if(null==e)return{};var n,i,r=function(e,t){if(null==e)return{};var n={};for(var i in e)if(({}).hasOwnProperty.call(e,i)){if(-1!==t.indexOf(i))continue;n[i]=e[i]}return n}(e,t);if(Object.getOwnPropertySymbols){var o=Object.getOwnPropertySymbols(e);for(i=0;i<o.length;i++)n=o[i],-1===t.indexOf(n)&&({}).propertyIsEnumerable.call(e,n)&&(r[n]=e[n])}return r}(c,v);return a&&a.length?i.createElement("ul",{className:"recharts-default-legend",style:{padding:0,margin:0,textAlign:"horizontal"===l?s:"left"}},i.createElement(O,g({},o,{labelStyle:y(y(y({},p),null==r||null===(n=r.legend)||void 0===n?void 0:n.labelStyle),o.labelStyle),payload:a,typographyColor:d}))):null},A=n(70076),L=n(39040),_=n(85898),P=n(78125),M=n(35953),j=n(32738),U=n(48377),k=n(92713),C=n(60152),D=(0,k.P1)([C.RD,C.d_,C.lr],(e,t,n)=>({x:n.left||0,y:n.top||0,width:Math.max(e-(n.left||0)-(n.right||0),0),height:Math.max(t-(n.top||0)-(n.bottom||0),0)})),B=n(74653),T=["contextPayload"];function H(){return(H=Object.assign?Object.assign.bind():function(e){for(var t=1;t<arguments.length;t++){var n=arguments[t];for(var i in n)({}).hasOwnProperty.call(n,i)&&(e[i]=n[i])}return e}).apply(null,arguments)}function N(e,t){(null==t||t>e.length)&&(t=e.length);for(var n=0,i=Array(t);n<t;n++)i[n]=e[n];return i}function I(e,t){var n=Object.keys(e);if(Object.getOwnPropertySymbols){var i=Object.getOwnPropertySymbols(e);t&&(i=i.filter(function(t){return Object.getOwnPropertyDescriptor(e,t).enumerable})),n.push.apply(n,i)}return n}function R(e){for(var t=1;t<arguments.length;t++){var n=null!=arguments[t]?arguments[t]:{};t%2?I(Object(n),!0).forEach(function(t){var i,r;i=t,r=n[t],(i=function(e){var t=function(e,t){if("object"!=typeof e||!e)return e;var n=e[Symbol.toPrimitive];if(void 0!==n){var i=n.call(e,t||"default");if("object"!=typeof i)return i;throw TypeError("@@toPrimitive must return a primitive value.")}return("string"===t?String:Number)(e)}(e,"string");return"symbol"==typeof t?t:t+""}(i))in e?Object.defineProperty(e,i,{value:r,enumerable:!0,configurable:!0,writable:!0}):e[i]=r}):Object.getOwnPropertyDescriptors?Object.defineProperties(e,Object.getOwnPropertyDescriptors(n)):I(Object(n)).forEach(function(t){Object.defineProperty(e,t,Object.getOwnPropertyDescriptor(n,t))})}return e}function W(e){return e.value}function Z(e){var t=e.contextPayload,n=function(e,t){if(null==e)return{};var n,i,r=function(e,t){if(null==e)return{};var n={};for(var i in e)if(({}).hasOwnProperty.call(e,i)){if(-1!==t.indexOf(i))continue;n[i]=e[i]}return n}(e,t);if(Object.getOwnPropertySymbols){var o=Object.getOwnPropertySymbols(e);for(i=0;i<o.length;i++)n=o[i],-1===t.indexOf(n)&&({}).propertyIsEnumerable.call(e,n)&&(r[n]=e[n])}return r}(e,T),r=(0,A.z)(t,e.payloadUniqBy,W),o=R(R({},n),{},{payload:r});return i.isValidElement(e.content)?i.cloneElement(e.content,o):"function"==typeof e.content?i.createElement(e.content,o):i.createElement(z,o)}function F(e){var t=e.align,n=e.layout,r=e.verticalAlign,o=e.itemSorter,a=e.position,l=e.offset,s=(0,L.TL)();return(0,i.useLayoutEffect)(()=>{s((0,j.ci)({align:t,layout:n,verticalAlign:r,itemSorter:o,position:a,offset:l}))},[s,t,n,r,o,a,l]),null}function G(e){var t=e.width,n=e.height,r=(0,L.TL)();return(0,i.useLayoutEffect)(()=>{r((0,j.gz)({width:t,height:n}))},[r,t,n]),(0,i.useLayoutEffect)(()=>()=>{r((0,j.gz)({width:0,height:0}))},[r]),null}var q={align:"center",iconSize:14,inactiveColor:"#ccc",itemSorter:"value",labelStyle:{},layout:"auto",verticalAlign:"bottom",offset:0},V=i.memo(function(e){var t,n,l,s,c,d,p,h,v,m,y,g,b,w,S,x,E,O,z,A,j,U,k,C=(0,f.N)(e=>({legend:e.legend}),{},void 0),T=null==e.wrapperStyle&&(null==C||null===(m=C.legend)||void 0===m?void 0:m.wrapperStyle)==null?void 0:R(R({},null==C||null===(y=C.legend)||void 0===y?void 0:y.wrapperStyle),e.wrapperStyle),I=(0,u.j)(R(R({},e),{},{wrapperStyle:T,position:null!==(g=e.position)&&void 0!==g?g:null==C||null===(b=C.legend)||void 0===b?void 0:b.position,offset:null!==(w=e.offset)&&void 0!==w?w:null==C||null===(S=C.legend)||void 0===S?void 0:S.offset}),q),W=e.layout&&"auto"!==e.layout?e.layout:"left"===(t=I.position)||"right"===t||"insideLeft"===t||"insideRight"===t?"vertical":"horizontal",V=(0,L.CG)(_.E$),$=(0,a.l)(),Y=(0,M.h)(),K=(0,L.CG)(e=>{var t;return null==(t=I.position)?null:(0,o.m)(t)?D(e):(0,B.nd)(e)}),J=I.width,X=I.height,Q=I.wrapperStyle,ee=I.portal,et=null==ee&&(null==I.position||(0,o.m)(I.position)),en=function(e){if(Array.isArray(e))return e}(n=(0,P.h)({box:"border-box",initialSize:{width:0,height:0},observe:!0,threshold:1,extraDependencies:[V]}))||function(e,t){var n=null==e?null:"undefined"!=typeof Symbol&&e[Symbol.iterator]||e["@@iterator"];if(null!=n){var i,r,o,a,l=[],s=!0,c=!1;try{for(o=(n=n.call(e)).next;!(s=(i=o.call(n)).done)&&(l.push(i.value),2!==l.length);s=!0);}catch(e){c=!0,r=e}finally{try{if(!s&&null!=n.return&&(a=n.return(),Object(a)!==a))return}finally{if(c)throw r}}return l}}(n,2)||function(e,t){if(e){if("string"==typeof e)return N(e,2);var n=({}).toString.call(e).slice(8,-1);return"Object"===n&&e.constructor&&(n=e.constructor.name),"Map"===n||"Set"===n?Array.from(e):"Arguments"===n||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)?N(e,2):void 0}}(n,2)||function(){throw TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.")}(),ei=en[0],er=en[1],eo=(0,M.zn)(),ea=(0,M.Mw)();if(null==eo||null==ea||null!=I.position&&null==K)return null;var el=eo-((null==Y?void 0:Y.left)||0)-((null==Y?void 0:Y.right)||0),es="vertical"===W&&null!=X?{height:X}:"horizontal"===W?{width:J||el}:null,ec=null==I.position?null:(0,o.G)({viewBox:null!=K?K:{x:0,y:0,width:eo,height:ea},position:I.position,offset:null!==(x=I.offset)&&void 0!==x?x:0}),ed=(l=I.position,s=null!==(E=I.offset)&&void 0!==E?E:0,"top"===l?{top:ei.height+s}:"bottom"===l?{top:-ei.height-s}:"left"===l?{left:ei.width+s}:"right"===l?{left:-ei.width-s}:{}),eu="vertical"===W?(null!==(O=null==K?void 0:K.width)&&void 0!==O?O:0)/2:null!==(z=null==K?void 0:K.width)&&void 0!==z?z:0,ef="horizontal"===W?(null!==(A=null==K?void 0:K.height)&&void 0!==A?A:0)/2:null!==(j=null==K?void 0:K.height)&&void 0!==j?j:0,ep=ec?{width:"max-content",height:"max-content",maxWidth:eu,maxHeight:ef,overflowY:"auto",top:ec.y+(null!==(U=ed.top)&&void 0!==U?U:0),left:ec.x+(null!==(k=ed.left)&&void 0!==k?k:0),transform:function(e,t){if("start"===e&&"start"===t)return"";var n,i=null!==(n=({start:"0",middle:"-50%",end:"-100%"})[t])&&void 0!==n?n:"0";return"translate(".concat("inherit"===e?"0":({start:"0",middle:"-50%",end:"-100%"})[e],", ").concat(i,")")}(ec.horizontalAnchor,ec.verticalAnchor)}:(p=I.layout,h=I.align,v=I.verticalAlign,Q&&(void 0!==Q.left&&null!==Q.left||void 0!==Q.right&&null!==Q.right)||(c="center"===h&&"vertical"===p?{left:((eo||0)-ei.width)/2}:"right"===h?{right:Y&&Y.right||0}:{left:Y&&Y.left||0}),Q&&(void 0!==Q.top&&null!==Q.top||void 0!==Q.bottom&&null!==Q.bottom)||(d="middle"===v?{top:((ea||0)-ei.height)/2}:"bottom"===v?{bottom:Y&&Y.bottom||0}:{top:Y&&Y.top||0}),R(R({},c),d)),eh=ee?Q:R(R({position:"absolute",width:(null==es?void 0:es.width)||J||"auto",height:(null==es?void 0:es.height)||X||"auto"},ep),Q),ev=null!=ee?ee:$;if(null==ev||null==V)return null;var em=i.createElement("div",{className:"recharts-legend-wrapper",style:eh,ref:er},i.createElement(F,{layout:W,align:I.align,verticalAlign:I.verticalAlign,itemSorter:I.itemSorter,position:I.position,offset:I.offset}),et&&i.createElement(G,ei),i.createElement(Z,H({},I,{layout:W},es,{margin:Y,chartWidth:eo,chartHeight:ea,contextPayload:V})));return(0,r.createPortal)(em,ev)},U.t0);V.displayName="Legend"},8710:function(e,t,n){n.d(t,{Z:function(){return o}});var i=n(57053);let r={name:"arrow-right-left",size:24,node:[["path",{d:"m16 3 4 4-4 4",key:"1x1c3m"}],["path",{d:"M20 7H4",key:"zbl0bi"}],["path",{d:"m8 21-4-4 4-4",key:"h9nckh"}],["path",{d:"M4 17h16",key:"g4d7ey"}]]};r.node;let o=(0,i.Z)(r)},88399:function(e,t,n){n.d(t,{Z:function(){return o}});var i=n(57053);let r={name:"arrow-right",size:24,node:[["path",{d:"M5 12h14",key:"1ays0h"}],["path",{d:"m12 5 7 7-7 7",key:"xquz4c"}]]};r.node;let o=(0,i.Z)(r)},1242:function(e,t,n){n.d(t,{Z:function(){return o}});var i=n(57053);let r={name:"dollar-sign",size:24,node:[["path",{d:"M12 3v18",key:"108xh3"}],["path",{d:"M17 5H9.5a1 1 0 0 0 0 7h5a1 1 0 0 1 0 7H6",key:"1q08p3"}]]};r.node;let o=(0,i.Z)(r)},60073:function(e,t,n){n.d(t,{Z:function(){return o}});var i=n(57053);let r={name:"grid-3x3",size:24,node:[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",key:"afitv7"}],["path",{d:"M3 9h18",key:"1pudct"}],["path",{d:"M3 15h18",key:"5xshup"}],["path",{d:"M9 3v18",key:"fh3hqa"}],["path",{d:"M15 3v18",key:"14nvp0"}]],aliases:["grid","grid-3-x-3"]};r.node;let o=(0,i.Z)(r)},35156:function(e,t,n){n.d(t,{Z:function(){return o}});var i=n(57053);let r={name:"layers",size:24,node:[["path",{d:"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z",key:"zw3jo"}],["path",{d:"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12",key:"1wduqc"}],["path",{d:"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17",key:"kqbvx6"}]],aliases:["layers-3"]};r.node;let o=(0,i.Z)(r)},34630:function(e,t,n){n.d(t,{Z:function(){return o}});var i=n(57053);let r={name:"rotate-ccw",size:24,node:[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",key:"1357e3"}],["path",{d:"M3 3v5h5",key:"1xhq8a"}]]};r.node;let o=(0,i.Z)(r)},81359:function(e,t,n){n.d(t,{Z:function(){return o}});var i=n(57053);let r={name:"trending-up",size:24,node:[["path",{d:"M16 7h6v6",key:"box55l"}],["path",{d:"m22 7-8.5 8.5-5-5L2 17",key:"1t1m79"}]]};r.node;let o=(0,i.Z)(r)}}]);