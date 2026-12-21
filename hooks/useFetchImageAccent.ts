import { useEffect, useState } from "react"
import { Platform } from "react-native"
import { AlphaType, ColorType, FilterMode, MipmapMode, Skia } from "@shopify/react-native-skia"
import { File, Paths } from "expo-file-system"
import ImageColors from "react-native-image-colors"
import ServerSettingsStore from "~/stores/serverSettingsStore"
import { encode as base64Encode } from "base-64"
import { getAuthHeaders } from "~/api/axios"

const FALLBACK_COLOR = "#000000"
const SAMPLE_SIZE = 64
const HUE_BINS = 24
const MIN_SHARE = 0.01

// iOS has no equivalent of Android's Palette "vibrant" color: react-native-image-colors returns the
// most common color there, usually the grey of the road. Returns null if Skia can't decode the image.
const getVibrantColor = async (uri: string): Promise<string | null> => {
  const image = Skia.Image.MakeImageFromEncoded(await Skia.Data.fromURI(uri))
  const surface = Skia.Surface.Make(SAMPLE_SIZE, SAMPLE_SIZE)
  if (!image || !surface) return null

  surface
    .getCanvas()
    .drawImageRectOptions(
      image,
      Skia.XYWHRect(0, 0, image.width(), image.height()),
      Skia.XYWHRect(0, 0, SAMPLE_SIZE, SAMPLE_SIZE),
      FilterMode.Linear,
      MipmapMode.Linear,
    )
  const pixels = surface.makeImageSnapshot().readPixels(0, 0, {
    width: SAMPLE_SIZE,
    height: SAMPLE_SIZE,
    colorType: ColorType.RGBA_8888,
    alphaType: AlphaType.Unpremul,
  })
  if (!pixels) return null

  const bins = Array.from({ length: HUE_BINS }, () => ({ score: 0, count: 0, r: 0, g: 0, b: 0 }))
  for (let i = 0; i < pixels.length; i += 4) {
    const [r, g, b, a] = [pixels[i], pixels[i + 1], pixels[i + 2], pixels[i + 3]]
    const max = Math.max(r, g, b)
    const chroma = max - Math.min(r, g, b)
    const lightness = (2 * max - chroma) / 510
    const saturation = chroma === 0 ? 0 : chroma / 255 / (1 - Math.abs(2 * lightness - 1))
    // Same limits as Palette's vibrant target
    if (a < 128 || saturation < 0.35 || lightness < 0.3 || lightness > 0.7) continue

    let hue = (r - g) / chroma + 4
    if (max === r) hue = (g - b) / chroma + 6
    else if (max === g) hue = (b - r) / chroma + 2
    const bin = bins[Math.round((hue / 6) * HUE_BINS) % HUE_BINS]
    bin.score += saturation
    bin.count++
    bin.r += r
    bin.g += g
    bin.b += b
  }

  const best = bins.reduce((top, bin) => (bin.score > top.score ? bin : top))
  if (best.count < SAMPLE_SIZE * SAMPLE_SIZE * MIN_SHARE) return FALLBACK_COLOR
  return `#${[best.r, best.g, best.b]
    .map((sum) =>
      Math.round(sum / best.count)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`
}

export const useFetchImageAccent = (uri: string) => {
  const [color, setColor] = useState<string>(FALLBACK_COLOR)
  const { getSettings } = ServerSettingsStore()

  useEffect(() => {
    if (!uri) return

    let isMounted = true

    const fetchColor = async () => {
      try {
        const filename = `${base64Encode(uri)
          .replace(/\//g, "_")
          .replace(/\+/g, "-")
          .replace(/=/g, "")}.jpg`

        const localFile = new File(Paths.cache, filename)

        if (!localFile.exists) {
          await File.downloadFileAsync(uri, localFile, {
            headers: getAuthHeaders(getSettings()),
          })
        }

        if (Platform.OS === "ios") {
          const vibrant = await getVibrantColor(localFile.uri)
          if (vibrant) {
            if (isMounted) setColor(vibrant)
            return
          }
        }

        const colors = await ImageColors.getColors(localFile.uri, {})
        //console.log("Extracted colors:", colors)
        if (isMounted) {
          setColor(
            String(
              (colors.platform === "android" && colors.vibrant) ||
                (colors.platform === "ios" && colors.background),
            ),
          )
        }
      } catch (err) {
        console.warn("Image color extraction failed:", err)
        if (isMounted) setColor(FALLBACK_COLOR)
      }
    }

    fetchColor()

    return () => {
      isMounted = false
    }
  }, [uri, getSettings])

  return color
}
