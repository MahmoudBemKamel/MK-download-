# Keep FFmpegKit & OkHttp classes intact in release builds
-keep class com.arthenica.ffmpegkit.** { *; }
-dontwarn com.arthenica.ffmpegkit.**
-dontwarn okhttp3.**
-dontwarn okio.**
