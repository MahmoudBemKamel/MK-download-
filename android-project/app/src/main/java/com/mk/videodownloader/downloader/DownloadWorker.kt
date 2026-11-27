package com.mk.videodownloader.downloader

import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.Context
import android.content.pm.ServiceInfo
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.work.CoroutineWorker
import androidx.work.ForegroundInfo
import androidx.work.WorkerParameters
import androidx.work.workDataOf
import com.mk.videodownloader.processor.VideoProcessor
import com.mk.videodownloader.watermark.WatermarkConfig
import com.mk.videodownloader.watermark.WatermarkEngine
import com.mk.videodownloader.watermark.WatermarkPosition
import com.mk.videodownloader.watermark.WatermarkPreset
import okhttp3.OkHttpClient
import okhttp3.Request
import java.io.File
import java.io.FileOutputStream

/**
 * Module 2: Background File Downloader (WorkManager + Foreground Notification)
 * Downloads raw video chunks in the background and chains into Watermark/FFmpeg processing.
 */
class DownloadWorker(
    context: Context,
    params: WorkerParameters
) : CoroutineWorker(context, params) {

    private val notificationManager =
        context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

    override suspend fun doWork(): Result {
        ensureNotificationChannel()

        val streamUrl = inputData.getString(KEY_STREAM_URL) ?: return Result.failure()
        val outputFileName = inputData.getString(KEY_OUTPUT_NAME) ?: "mk_video_${System.currentTimeMillis()}.mp4"
        val watermarkEnabled = inputData.getBoolean(KEY_WM_ENABLED, true)

        setForeground(createForegroundInfo(0, "جاري بدء التحميل..."))

        val rawTempFile = File(applicationContext.cacheDir, "raw_$outputFileName")
        val finalOutputFile = File(applicationContext.filesDir, outputFileName)

        return try {
            downloadWithProgress(streamUrl, rawTempFile) { percent ->
                val scaled = (percent * 0.70f).toInt()
                setProgress(workDataOf(KEY_PROGRESS to scaled, KEY_STAGE to "جاري التحميل..."))
                setForeground(createForegroundInfo(scaled, "جاري تحميل الفيديو ($scaled%)"))
            }

            if (watermarkEnabled) {
                setForeground(createForegroundInfo(75, "جاري إضافة شعار محمود بن كامل..."))
                val config = WatermarkConfig(
                    enabled = true,
                    preset = WatermarkPreset.valueOf(inputData.getString(KEY_WM_PRESET) ?: "SEAL"),
                    scalePercent = inputData.getInt(KEY_WM_SCALE, 14),
                    opacityPercent = inputData.getInt(KEY_WM_OPACITY, 78),
                    position = WatermarkPosition.valueOf(inputData.getString(KEY_WM_POSITION) ?: "BOTTOM_RIGHT")
                )
                val wmPng = WatermarkEngine(applicationContext).renderWatermarkBitmapFile(config)
                val success = VideoProcessor().applyWatermark(
                    inputPath = rawTempFile.absolutePath,
                    watermarkPngPath = wmPng.absolutePath,
                    outputPath = finalOutputFile.absolutePath,
                    config = config
                )
                if (!success) {
                    rawTempFile.copyTo(finalOutputFile, overwrite = true)
                }
            } else {
                rawTempFile.copyTo(finalOutputFile, overwrite = true)
            }

            rawTempFile.delete()
            setProgress(workDataOf(KEY_PROGRESS to 100, KEY_STAGE to "اكتمل الحفظ"))
            Result.success(workDataOf(KEY_RESULT_PATH to finalOutputFile.absolutePath))
        } catch (e: Exception) {
            rawTempFile.delete()
            Result.failure(workDataOf(KEY_ERROR to (e.localizedMessage ?: "فشل التحميل")))
        }
    }

    private suspend fun downloadWithProgress(
        url: String,
        target: File,
        onProgress: suspend (Int) -> Unit
    ) {
        val client = OkHttpClient()
        val request = Request.Builder().url(url).build()
        client.newCall(request).execute().use { response ->
            val body = response.body ?: error("Empty response stream")
            val total = body.contentLength().coerceAtLeast(1L)
            body.byteStream().use { input ->
                FileOutputStream(target).use { output ->
                    val buffer = ByteArray(16 * 1024)
                    var copied = 0L
                    var lastReport = -1
                    while (true) {
                        val read = input.read(buffer)
                        if (read == -1) break
                        output.write(buffer, 0, read)
                        copied += read
                        val pct = ((copied * 100) / total).toInt().coerceIn(0, 100)
                        if (pct != lastReport && pct % 4 == 0) {
                            lastReport = pct
                            onProgress(pct)
                        }
                    }
                }
            }
        }
    }

    private fun createForegroundInfo(progress: Int, statusText: String): ForegroundInfo {
        val notification = NotificationCompat.Builder(applicationContext, CHANNEL_ID)
            .setContentTitle("MK Video Downloader")
            .setContentText(statusText)
            .setSmallIcon(android.R.drawable.stat_sys_download)
            .setOngoing(progress < 100)
            .setOnlyAlertOnce(true)
            .setProgress(100, progress, false)
            .build()

        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            ForegroundInfo(NOTIFICATION_ID, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC)
        } else {
            ForegroundInfo(NOTIFICATION_ID, notification)
        }
    }

    private fun ensureNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                "تحميل الفيديوهات",
                NotificationManager.IMPORTANCE_LOW
            )
            notificationManager.createNotificationChannel(channel)
        }
    }

    companion object {
        const val CHANNEL_ID = "mk_downloads_channel"
        const val NOTIFICATION_ID = 4091
        const val KEY_STREAM_URL = "stream_url"
        const val KEY_OUTPUT_NAME = "output_name"
        const val KEY_PROGRESS = "progress"
        const val KEY_STAGE = "stage"
        const val KEY_RESULT_PATH = "result_path"
        const val KEY_ERROR = "error"
        const val KEY_WM_ENABLED = "wm_enabled"
        const val KEY_WM_PRESET = "wm_preset"
        const val KEY_WM_SCALE = "wm_scale"
        const val KEY_WM_OPACITY = "wm_opacity"
        const val KEY_WM_POSITION = "wm_position"
    }
}
