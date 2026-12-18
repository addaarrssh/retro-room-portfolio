import { memo } from 'react'
import {
  Bloom,
  BrightnessContrast,
  EffectComposer,
  N8AO,
  SMAA,
  ToneMapping,
  Vignette,
} from '@react-three/postprocessing'
import { KernelSize, ToneMappingMode } from 'postprocessing'

/* Its own chunk: phones start on the low tier and never render this, so they
   never download the post-processing library at all. */
const DEV_Q = import.meta.env.DEV ? new URLSearchParams(window.location.search) : new URLSearchParams()
const FX_OFF = (DEV_Q.get('off') || '').split(',')
const DEV_MSAA = DEV_Q.get('msaa')
const AO_ON = DEV_Q.get('ao') === '1'

export default memo(function PostFX({ L, zoomed }) {
  return (
    <EffectComposer multisampling={DEV_MSAA ? Number(DEV_MSAA) : 0} enableNormalPass={false}>
      {AO_ON && (
        <N8AO
          aoRadius={0.22}
          distanceFalloff={0.6}
          intensity={zoomed ? 1.2 : 2.4}
          quality="performance"
          halfRes
          depthAwareUpsampling
          color="#1a140f"
        />
      )}
      {!FX_OFF.includes('bloom') && (
        <Bloom
          intensity={zoomed ? Math.min(0.28, L.bloom) : L.bloom}
          luminanceThreshold={zoomed ? 0.9 : L.bloomThreshold}
          luminanceSmoothing={0.3}
          kernelSize={KernelSize.SMALL}
          mipmapBlur
        />
      )}
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <BrightnessContrast brightness={0.0} contrast={zoomed ? 0.02 : L.contrast} />
      <Vignette eskil={false} offset={0.32} darkness={zoomed ? 0.3 : L.vignette} />
      <SMAA />
    </EffectComposer>
  )
})
