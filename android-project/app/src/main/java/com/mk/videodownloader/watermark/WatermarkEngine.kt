package com.mk.videodownloader.watermark

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.RectF
import android.graphics.Typeface
import java.io.File
import java.io.FileOutputStream
import kotlin.math.min
import kotlin.math.roundToInt

enum class WatermarkPreset { SEAL, MONOGRAM, MINIMAL }

enum class WatermarkPosition { TOP_RIGHT, TOP_LEFT, BOTTOM_RIGHT, BOTTOM_LEFT }

data class WatermarkConfig(
    val enabled: Boolean = true,
    val preset: WatermarkPreset = WatermarkPreset.SEAL,
    val scalePercent: Int = 14,
    val opacityPercent: Int = 78,
    val position: WatermarkPosition = WatermarkPosition.BOTTOM_RIGHT
)

/**
 * Module 4: Mahmoud bin Kamil Geometric Watermark Engine
 * Renders crisp transparent PNG bitmaps and computes resolution-agnostic FFmpeg overlay filters.
 */
class WatermarkEngine(private val context: Context) {

    fun renderWatermarkBitmapFile(config: WatermarkConfig): File {
        val size = 480
        val bitmap = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bitmap)

        val strokePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.WHITE
            style = Paint.Style.STROKE
            strokeWidth = 7f
            setShadowLayer(4f, 0f, 2f, Color.argb(140, 0, 0, 0))
        }
        val goldPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.rgb(226, 184, 107)
            style = Paint.Style.STROKE
            strokeWidth = 4f
        }
        val textPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.WHITE
            textAlign = Paint.Align.CENTER
            typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            setShadowLayer(4f, 0f, 2f, Color.argb(150, 0, 0, 0))
        }

        // Encircling ring for "كامل" surrounding "محمود" with "بن" keystone at bottom
        val rect = RectF(44f, 44f, size - 44f, size - 44f)
        canvas.drawArc(rect, 125f, 290f, false, strokePaint)
        canvas.drawCircle(size / 2f, size / 2f, 168f, goldPaint)

        textPaint.textSize = 48f
        canvas.drawText("كامل", size / 2f, 118f, textPaint)

        textPaint.textSize = 76f
        canvas.drawText("محمود", size / 2f, 265f, textPaint)

        textPaint.color = Color.rgb(226, 184, 107)
        textPaint.textSize = 40f
        canvas.drawText("بن", size / 2f, 412f, textPaint)

        val outFile = File(context.cacheDir, "mk_watermark_${config.preset.name}.png")
        FileOutputStream(outFile).use { out ->
            bitmap.compress(Bitmap.CompressFormat.PNG, 100, out)
        }
        return outFile
    }

    companion object {
        fun buildFfmpegFilterComplex(
            videoWidth: Int,
            videoHeight: Int,
            config: WatermarkConfig
        ): String {
            val shortSide = min(videoWidth, videoHeight).coerceAtLeast(320)
            val targetW = ((shortSide * config.scalePercent.coerceIn(8, 28)) / 100f).roundToInt()
            val margin = (shortSide * 0.035f).roundToInt().coerceAtLeast(14)
            val alpha = (config.opacityPercent.coerceIn(15, 100) / 100f)

            val overlayCoords = when (config.position) {
                WatermarkPosition.TOP_LEFT -> "$margin:$margin"
                WatermarkPosition.TOP_RIGHT -> "W-w-$margin:$margin"
                WatermarkPosition.BOTTOM_LEFT -> "$margin:H-h-$margin"
                WatermarkPosition.BOTTOM_RIGHT -> "W-w-$margin:H-h-$margin"
            }

            return "[1:v]scale=$targetW:-1:flags=lanczos,format=rgba,colorchannelmixer=aa=$alpha[wm];[0:v][wm]overlay=$overlayCoords:format=auto"
        }
    }
}
