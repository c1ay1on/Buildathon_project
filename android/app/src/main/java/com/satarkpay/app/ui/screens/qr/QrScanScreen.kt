package com.satarkpay.app.ui.screens.qr

import android.Manifest
import android.content.pm.PackageManager
import android.graphics.Bitmap
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.annotation.OptIn
import androidx.camera.core.CameraSelector
import androidx.camera.core.ExperimentalGetImage
import androidx.camera.core.ImageAnalysis
import androidx.camera.core.ImageProxy
import androidx.camera.core.Preview
import androidx.camera.lifecycle.ProcessCameraProvider
import androidx.camera.view.PreviewView
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.content.ContextCompat
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import com.composables.icons.lucide.Camera
import com.composables.icons.lucide.Image
import com.composables.icons.lucide.Info
import com.composables.icons.lucide.Lucide
import com.composables.icons.lucide.TriangleAlert
import com.google.mlkit.vision.barcode.BarcodeScannerOptions
import com.google.mlkit.vision.barcode.BarcodeScanning
import com.google.mlkit.vision.barcode.common.Barcode
import com.google.mlkit.vision.common.InputImage
import com.satarkpay.app.BuildConfig
import com.satarkpay.app.R
import com.satarkpay.app.di.AppContainer
import com.satarkpay.app.ui.components.SatarkCard
import com.satarkpay.app.ui.components.SatarkOutlinedButton
import com.satarkpay.app.ui.components.SatarkPrimaryButton
import com.satarkpay.app.ui.theme.SatarkColors
import java.io.ByteArrayOutputStream
import java.util.concurrent.Executors
import java.util.concurrent.atomic.AtomicBoolean

@kotlin.OptIn(ExperimentalLayoutApi::class)
@Composable
fun QrScanScreen(
    container: AppContainer,
    onResultReady: () -> Unit
) {
    val vm: QrScanViewModel = viewModel(factory = QrScanViewModel.Factory(container))
    val uiState by vm.uiState.collectAsStateWithLifecycle()
    val context = LocalContext.current

    var hasCameraPermission by remember {
        mutableStateOf(
            ContextCompat.checkSelfPermission(context, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED
        )
    }

    val cameraPermissionLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestPermission()
    ) { granted ->
        hasCameraPermission = granted
    }

    val imagePickerLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.PickVisualMedia()
    ) { uri ->
        if (uri != null) {
            val bytes = context.contentResolver.openInputStream(uri)?.use { it.readBytes() } ?: byteArrayOf()
            val scanner = BarcodeScanning.getClient(
                BarcodeScannerOptions.Builder().setBarcodeFormats(Barcode.FORMAT_QR_CODE).build()
            )
            val inputImage = runCatching { InputImage.fromFilePath(context, uri) }.getOrNull()
            if (inputImage != null) {
                scanner.process(inputImage)
                    .addOnSuccessListener { barcodes ->
                        val payload = barcodes.firstOrNull()?.rawValue
                        vm.onQrFrameCaptured(bytes, payload)
                    }
                    .addOnFailureListener {
                        vm.onQrFrameCaptured(bytes, null)
                    }
                    .addOnCompleteListener {
                        runCatching { scanner.close() }
                    }
            } else {
                runCatching { scanner.close() }
                vm.onQrFrameCaptured(bytes, null)
            }
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 16.dp, vertical = 8.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        // Camera viewfinder box (matching PDF Page 2)
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(220.dp)
                .clip(RoundedCornerShape(18.dp))
                .background(SatarkColors.Navy),
            contentAlignment = Alignment.Center
        ) {
            if (hasCameraPermission && !uiState.hasCapturedImage) {
                QrCameraPreview(
                    onQrDetected = { bytes, rawPayload ->
                        vm.onQrFrameCaptured(bytes, rawPayload)
                    }
                )
            }

            // Corner bracket reticle
            Canvas(modifier = Modifier.size(132.dp)) {
                val stroke = 4.dp.toPx()
                val arm = 28.dp.toPx()
                val w = size.width
                val h = size.height
                val c = Color.White.copy(alpha = 0.9f)
                // Top-left
                drawLine(c, Offset(0f, 0f), Offset(arm, 0f), stroke, StrokeCap.Round)
                drawLine(c, Offset(0f, 0f), Offset(0f, arm), stroke, StrokeCap.Round)
                // Top-right
                drawLine(c, Offset(w - arm, 0f), Offset(w, 0f), stroke, StrokeCap.Round)
                drawLine(c, Offset(w, 0f), Offset(w, arm), stroke, StrokeCap.Round)
                // Bottom-left
                drawLine(c, Offset(0f, h - arm), Offset(0f, h), stroke, StrokeCap.Round)
                drawLine(c, Offset(0f, h), Offset(arm, h), stroke, StrokeCap.Round)
                // Bottom-right
                drawLine(c, Offset(w - arm, h), Offset(w, h), stroke, StrokeCap.Round)
                drawLine(c, Offset(w, h - arm), Offset(w, h), stroke, StrokeCap.Round)
            }

            Column(
                modifier = Modifier
                    .align(Alignment.BottomCenter)
                    .padding(12.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                if (!hasCameraPermission) {
                    Surface(
                        shape = RoundedCornerShape(10.dp),
                        color = Color.White.copy(alpha = 0.92f),
                        modifier = Modifier
                            .defaultMinSize(minHeight = 48.dp)
                            .clickable(role = Role.Button) {
                                cameraPermissionLauncher.launch(Manifest.permission.CAMERA)
                            }
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Icon(Lucide.Camera, contentDescription = null, tint = SatarkColors.Navy)
                            Text(
                                text = stringResource(R.string.qr_grant_camera),
                                color = SatarkColors.Navy,
                                fontWeight = FontWeight.Bold
                            )
                        }
                    }
                } else {
                    Text(
                        text = if (uiState.hasCapturedImage) {
                            stringResource(R.string.qr_ready_to_check)
                        } else {
                            stringResource(R.string.qr_camera_hint)
                        },
                        color = Color.White,
                        fontWeight = FontWeight.Medium,
                        fontSize = 15.sp,
                        textAlign = TextAlign.Center
                    )
                }
            }
        }

        // Upload QR image
        SatarkOutlinedButton(
            text = stringResource(R.string.qr_upload_image),
            onClick = {
                imagePickerLauncher.launch(
                    PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)
                )
            },
            icon = Lucide.Image
        )

        if (uiState.hasCapturedImage) {
            SatarkCard(containerColor = SatarkColors.InfoCardBg) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Icon(Lucide.Info, contentDescription = null, tint = SatarkColors.Navy)
                    Text(
                        text = stringResource(R.string.qr_ready_to_check),
                        color = SatarkColors.Navy,
                        fontWeight = FontWeight.SemiBold
                    )
                }
            }
        }

        if (BuildConfig.USE_MOCK) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                TextButton(
                    onClick = vm::loadDemoRefundQr,
                    modifier = Modifier
                        .weight(1f)
                        .defaultMinSize(minHeight = 48.dp)
                ) {
                    Text("Demo: Refund QR", color = SatarkColors.ActionBlue, fontWeight = FontWeight.SemiBold)
                }
                TextButton(
                    onClick = vm::loadDemoUnreadableQr,
                    modifier = Modifier
                        .weight(1f)
                        .defaultMinSize(minHeight = 48.dp)
                ) {
                    Text("Demo: Unreadable QR", color = SatarkColors.TextSecondary, fontWeight = FontWeight.SemiBold)
                }
            }
        }

        // Bottom sheet style white card: "What did they tell you?"
        // Note: Decoded UPI ID, name, amount and direction are NEVER shown before the check.
        SatarkCard {
            Text(
                text = stringResource(R.string.qr_what_told),
                style = MaterialTheme.typography.titleLarge.copy(fontWeight = FontWeight.Bold)
            )
            Spacer(modifier = Modifier.height(10.dp))
            val claims = listOf(
                "receive_refund" to stringResource(R.string.qr_claim_refund),
                "pay_bill" to stringResource(R.string.qr_claim_bill),
                "send_money" to stringResource(R.string.qr_claim_send),
                "not_sure" to stringResource(R.string.qr_claim_unsure)
            )
            FlowRow(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                claims.forEach { (key, label) ->
                    val selected = uiState.selectedClaim == key
                    Surface(
                        modifier = Modifier
                            .defaultMinSize(minHeight = 48.dp)
                            .clickable(role = Role.RadioButton) { vm.onClaimSelected(key) },
                        shape = RoundedCornerShape(50),
                        color = if (selected) SatarkColors.Navy else SatarkColors.CardSurface,
                        border = BorderStroke(1.5.dp, SatarkColors.Navy)
                    ) {
                        Box(
                            modifier = Modifier.padding(horizontal = 16.dp, vertical = 12.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                text = label,
                                color = if (selected) Color.White else SatarkColors.Navy,
                                fontWeight = FontWeight.SemiBold,
                                fontSize = 15.sp
                            )
                        }
                    }
                }
            }

            Spacer(modifier = Modifier.height(12.dp))
            OutlinedTextField(
                value = uiState.pastedMessage,
                onValueChange = vm::onPastedMessageChange,
                label = { Text(stringResource(R.string.qr_paste_message_optional)) },
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(14.dp),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedContainerColor = SatarkColors.CardSurface,
                    unfocusedContainerColor = SatarkColors.CardSurface
                )
            )
        }

        if (uiState.showScanFirst) {
            SatarkCard(containerColor = SatarkColors.SuspiciousBg) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Icon(Lucide.Info, contentDescription = null, tint = SatarkColors.SuspiciousAmber)
                    Text(
                        stringResource(R.string.qr_scan_first),
                        color = SatarkColors.SuspiciousAmber,
                        fontWeight = FontWeight.SemiBold
                    )
                }
            }
        }

        if (uiState.networkError != null) {
            SatarkCard(containerColor = SatarkColors.UnknownBg) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Icon(Lucide.TriangleAlert, contentDescription = null, tint = SatarkColors.UnknownText)
                    Text(stringResource(R.string.error_cant_check), color = SatarkColors.UnknownText, fontWeight = FontWeight.SemiBold)
                }
                Spacer(modifier = Modifier.height(8.dp))
                SatarkPrimaryButton(
                    text = stringResource(R.string.error_retry),
                    onClick = { vm.submitQrCheck(onResultReady) }
                )
            }
        }

        if (uiState.isLoading) {
            SatarkCard {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.Center,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    CircularProgressIndicator(color = SatarkColors.ActionBlue, modifier = Modifier.size(22.dp), strokeWidth = 2.5.dp)
                    Spacer(modifier = Modifier.width(10.dp))
                    Text(stringResource(R.string.loading_checking))
                }
            }
        } else {
            SatarkPrimaryButton(
                text = stringResource(R.string.qr_check_cta),
                onClick = { vm.submitQrCheck(onResultReady) }
            )
        }
        Spacer(modifier = Modifier.height(12.dp))
    }
}

@OptIn(ExperimentalGetImage::class)
@Composable
private fun QrCameraPreview(
    onQrDetected: (ByteArray, String?) -> Unit
) {
    val context = LocalContext.current
    val lifecycleOwner = LocalLifecycleOwner.current
    val executor = remember { Executors.newSingleThreadExecutor() }
    val capturedOnce = remember { AtomicBoolean(false) }

    val scanner = remember {
        BarcodeScanning.getClient(
            BarcodeScannerOptions.Builder()
                .setBarcodeFormats(Barcode.FORMAT_QR_CODE)
                .build()
        )
    }

    DisposableEffect(Unit) {
        onDispose {
            capturedOnce.set(true)
            runCatching { ProcessCameraProvider.getInstance(context).get().unbindAll() }
            executor.shutdown()
            runCatching { scanner.close() }
        }
    }

    AndroidView(
        factory = { ctx ->
            val previewView = PreviewView(ctx)
            val cameraProviderFuture = ProcessCameraProvider.getInstance(ctx)
            cameraProviderFuture.addListener({
                val cameraProvider = cameraProviderFuture.get()
                val preview = Preview.Builder().build().also {
                    it.surfaceProvider = previewView.surfaceProvider
                }
                val analysis = ImageAnalysis.Builder()
                    .setBackpressureStrategy(ImageAnalysis.STRATEGY_KEEP_ONLY_LATEST)
                    .build()

                analysis.setAnalyzer(executor) { imageProxy ->
                    val mediaImage = imageProxy.image
                    if (mediaImage != null && !capturedOnce.get()) {
                        val inputImage = InputImage.fromMediaImage(mediaImage, imageProxy.imageInfo.rotationDegrees)
                        scanner.process(inputImage)
                            .addOnSuccessListener { barcodes ->
                                val raw = barcodes.firstOrNull()?.rawValue
                                if (raw != null && capturedOnce.compareAndSet(false, true)) {
                                    val bytes = imageProxyToJpegBytes(imageProxy)
                                    previewView.post { onQrDetected(bytes, raw) }
                                }
                            }
                            .addOnCompleteListener {
                                imageProxy.close()
                            }
                    } else {
                        imageProxy.close()
                    }
                }

                runCatching {
                    cameraProvider.unbindAll()
                    cameraProvider.bindToLifecycle(
                        lifecycleOwner,
                        CameraSelector.DEFAULT_BACK_CAMERA,
                        preview,
                        analysis
                    )
                }
            }, ContextCompat.getMainExecutor(ctx))
            previewView
        },
        modifier = Modifier.fillMaxSize()
    )
}

private fun imageProxyToJpegBytes(imageProxy: ImageProxy): ByteArray {
    return try {
        // toBitmap() handles row/pixel strides and the YUV->RGB conversion correctly.
        val raw = imageProxy.toBitmap()
        val rotation = imageProxy.imageInfo.rotationDegrees
        val bitmap = if (rotation != 0) {
            val m = android.graphics.Matrix().apply { postRotate(rotation.toFloat()) }
            Bitmap.createBitmap(raw, 0, 0, raw.width, raw.height, m, true)
        } else raw
        val out = ByteArrayOutputStream()
        bitmap.compress(Bitmap.CompressFormat.JPEG, 85, out)
        out.toByteArray()
    } catch (_: Exception) {
        val bmp = Bitmap.createBitmap(16, 16, Bitmap.Config.ARGB_8888)
        val out = ByteArrayOutputStream()
        bmp.compress(Bitmap.CompressFormat.JPEG, 80, out)
        out.toByteArray()
    }
}
