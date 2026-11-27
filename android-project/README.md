# MK Video Downloader — مشروع Android Native (Kotlin + Jetpack Compose + FFmpegKit)

تطبيق أندرويد معياري (Modular Architecture) مصمم بأسلوب **Material 3** وواجهة عربية كاملة **RTL** لتحميل الفيديوهات من منصات التواصل الاجتماعي وإضافة شعار **محمود بن كامل** الهندسي كعلامة مائية احترافية.

## البنية المعيارية للمشروع
1. `extractor/VideoExtractor.kt`: اكتشاف المنصات الخمس (X, Facebook, Instagram, TikTok, YouTube) واستخراج بيانات الفيديو.
2. `downloader/DownloadWorker.kt`: التحميل في الخلفية عبر WorkManager مع إشعار حي بنسبة التقدم.
3. `processor/VideoProcessor.kt`: معالجة الفيديو بكفاءة عالية عبر FFmpegKit مع الحفاظ على الصوت (`-c:a copy`) وجودة الصورة.
4. `watermark/WatermarkEngine.kt`: رسم شعار **محمود بن كامل** الهندسي وحساب أبعاد الموضع والشفافية نسبياً لدقة الفيديو.
5. `filemanager/MediaFileManager.kt`: الحفظ في مجلد المستخدم عبر MediaStore والمشاركة والحذف.
6. `ui/MainActivity.kt`: واجهة Jetpack Compose Material 3 بالوضعين الليلي والفاتح.

## البناء التلقائي عبر GitHub Actions (بناء APK بدون تثبيت Android Studio)
يتضمن المشروع ملف سير عمل جاهز في `.github/workflows/build-apk.yml`:
1. أنشئ مستودعاً جديداً على GitHub، وفك ضغط محتويات `MKVideoDownloader-Android-Kotlin.zip` بداخله.
2. ارفع الملفات إلى الفرع الرئيسي (`main`):
   ```bash
   git init
   git add .
   git commit -m "Initial MK Video Downloader Android project"
   git branch -M main
   git remote add origin https://github.com/USERNAME/MKVideoDownloader.git
   git push -u origin main
   ```
3. افتح تبويب **Actions** في مستودعك على GitHub، ثم اختر **Build Android APK** (يعمل تلقائياً عند كل `push` أو يدوياً عبر زر **Run workflow**).
4. بعد انتهاء البناء، ستجد ملفات APK جاهزة للتحميل في قسم **Artifacts** باسم `MKVideoDownloader-APKs`.

### توقيع نسخة الإصدار (اختياري)
لتوقيع نسخة Release تلقائياً داخل GitHub، أضف المتغيرات التالية في `Settings -> Secrets and variables -> Actions`:
- `SIGNING_KEY_BASE64`: ملف keystore مشفر بـ Base64
- `KEY_ALIAS`: اسم المفتاح
- `KEY_STORE_PASSWORD`: كلمة مرور المستودع
- `KEY_PASSWORD`: كلمة مرور المفتاح

## البناء محلياً عبر Android Studio
1. افتح مجلد `MKVideoDownloader` في **Android Studio Ladybug** أو أحدث.
2. انتظر مزامنة Gradle وتحميل الحزم.
3. من القائمة: `Build -> Build Bundle(s) / APK(s) -> Build APK(s)` أو عبر الطرفية:
   ```bash
   gradle assembleRelease
   ```
