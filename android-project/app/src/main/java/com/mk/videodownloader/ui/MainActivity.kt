package com.mk.videodownloader.ui

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp

private val EmeraldLightColors = lightColorScheme(
    primary = Color(0xFF0D6E52),
    onPrimary = Color.White,
    secondary = Color(0xFFB5893A),
    background = Color(0xFFF5F7F6),
    surface = Color.White,
    surfaceVariant = Color(0xFFEDF2EF)
)

private val EmeraldDarkColors = darkColorScheme(
    primary = Color(0xFF4ADEAC),
    onPrimary = Color(0xFF062118),
    secondary = Color(0xFFE2B86B),
    background = Color(0xFF0B1210),
    surface = Color(0xFF131F1B),
    surfaceVariant = Color(0xFF1A2924)
)

/**
 * Module 6: Material 3 Arabic RTL Jetpack Compose UI Shell
 */
class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            var isDarkTheme by remember { mutableStateOf(false) }
            CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
                MaterialTheme(colorScheme = if (isDarkTheme) EmeraldDarkColors else EmeraldLightColors) {
                    MkDownloaderScaffold(
                        isDarkTheme = isDarkTheme,
                        onToggleTheme = { isDarkTheme = !isDarkTheme }
                    )
                }
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MkDownloaderScaffold(
    isDarkTheme: Boolean,
    onToggleTheme: () -> Unit
) {
    var selectedTab by remember { mutableIntStateOf(0) }
    var urlInput by remember { mutableStateOf("") }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("MK Video Downloader") },
                actions = {
                    IconButton(onClick = onToggleTheme) {
                        Icon(
                            imageVector = if (isDarkTheme) Icons.Rounded.LightMode else Icons.Rounded.DarkMode,
                            contentDescription = "تبديل المظهر"
                        )
                    }
                }
            )
        },
        bottomBar = {
            NavigationBar {
                NavigationBarItem(
                    selected = selectedTab == 0,
                    onClick = { selectedTab = 0 },
                    icon = { Icon(Icons.Rounded.Home, contentDescription = null) },
                    label = { Text("الرئيسية") }
                )
                NavigationBarItem(
                    selected = selectedTab == 1,
                    onClick = { selectedTab = 1 },
                    icon = { Icon(Icons.Rounded.DownloadDone, contentDescription = null) },
                    label = { Text("التحميلات") }
                )
                NavigationBarItem(
                    selected = selectedTab == 2,
                    onClick = { selectedTab = 2 },
                    icon = { Icon(Icons.Rounded.Verified, contentDescription = null) },
                    label = { Text("العلامة المائية") }
                )
                NavigationBarItem(
                    selected = selectedTab == 3,
                    onClick = { selectedTab = 3 },
                    icon = { Icon(Icons.Rounded.Settings, contentDescription = null) },
                    label = { Text("الإعدادات") }
                )
            }
        }
    ) { padding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            when (selectedTab) {
                0 -> {
                    Text("تحليل وتحميل الفيديوهات", style = MaterialTheme.typography.headlineSmall)
                    OutlinedTextField(
                        value = urlInput,
                        onValueChange = { urlInput = it },
                        label = { Text("رابط الفيديو (X, Facebook, Instagram, TikTok, YouTube)") },
                        modifier = Modifier.fillMaxWidth(),
                        singleLine = true
                    )
                    Button(onClick = { /* Trigger VideoExtractor */ }, modifier = Modifier.fillMaxWidth()) {
                        Text("تحليل الرابط")
                    }
                }
                1 -> Text("سجل التحميلات", style = MaterialTheme.typography.headlineSmall)
                2 -> Text("إعدادات العلامة المائية — محمود بن كامل", style = MaterialTheme.typography.headlineSmall)
                3 -> Text("إعدادات التطبيق ومجلد الحفظ", style = MaterialTheme.typography.headlineSmall)
            }
        }
    }
}
