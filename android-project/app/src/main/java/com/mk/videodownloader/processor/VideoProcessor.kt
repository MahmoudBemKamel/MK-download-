package com.mk.videodownloader.processor

import com.arthenica.ffmpegkit.FFmpegKit
import com.arthenica.ffmpegkit.ReturnCode
import com.mk.videodownloader.watermark.WatermarkConfig
import com.mk.videodownloader.watermark.WatermarkEngine

/**
 * Module 3: Hardware-Efficient Video Processor
 * Preserves original video quality with ultrafast/veryfast H.264 presets and audio stream copy (-c:a copy).
 */
class VideoProcessor {
    fun applyWatermark(
        inputPath: String,
        watermarkPngPath: String,
        outputPath: String,
        config: WatermarkConfig,
        videoWidth: Int = 1080,
        videoHeight: Int = 1920
    ): Boolean {
        val filter = WatermarkEngine.buildFfmpegFilterComplex(videoWidth, videoHeight, config)

        val command = listOf(
            "-y",
            "-i", "\"$inputPath\"",
            "-i", "\"$watermarkPngPath\"",
            "-filter_complex", "\"$filter\"",
            "-c:v", "libx264",
            "-preset", "veryfast",
            "-crf", "19",
            "-pix_fmt", "yuv420p",
            "-c:a", "copy",
            "-movflags", "+faststart",
            "\"$outputPath\""
        ).joinToString(" ")

        val session = FFmpegKit.execute(command)
        return ReturnCode.isSuccess(session.returnCode)
    }
}
