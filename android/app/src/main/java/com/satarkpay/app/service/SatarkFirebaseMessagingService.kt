package com.satarkpay.app.service

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import androidx.core.app.NotificationCompat
import com.google.firebase.messaging.FirebaseMessagingService
import com.google.firebase.messaging.RemoteMessage
import com.satarkpay.app.MainActivity
import com.satarkpay.app.R

class SatarkFirebaseMessagingService : FirebaseMessagingService() {

    override fun onMessageReceived(message: RemoteMessage) {
        super.onMessageReceived(message)
        val title = message.notification?.title
            ?: message.data["title"]
            ?: getString(R.string.family_alert_title)
        val body = message.notification?.body
            ?: message.data["body"]
            ?: "A family member checked a high-risk item. Recommended: Do not pay."
        val analysisId = message.data["analysis_id"] ?: "family-shared-qr-94"
        showFamilyShieldNotification(this, title, body, analysisId)
    }

    companion object {
        const val CHANNEL_ID = "family_shield_alerts"
        const val EXTRA_FAMILY_ANALYSIS_ID = "extra_family_analysis_id"

        fun ensureChannel(context: Context) {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
                val channel = NotificationChannel(
                    CHANNEL_ID,
                    "Family Shield",
                    NotificationManager.IMPORTANCE_HIGH
                ).apply {
                    description = "High-risk scam check alerts shared by family members"
                }
                manager.createNotificationChannel(channel)
            }
        }

        fun showFamilyShieldNotification(
            context: Context,
            title: String,
            body: String,
            analysisId: String
        ) {
            ensureChannel(context)
            val intent = Intent(context, MainActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP
                putExtra(EXTRA_FAMILY_ANALYSIS_ID, analysisId)
            }
            val pendingIntent = PendingIntent.getActivity(
                context,
                analysisId.hashCode(),
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            val notification = NotificationCompat.Builder(context, CHANNEL_ID)
                .setSmallIcon(R.drawable.ic_launcher_foreground)
                .setContentTitle(title)
                .setContentText(body)
                .setStyle(NotificationCompat.BigTextStyle().bigText(body))
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setAutoCancel(true)
                .setContentIntent(pendingIntent)
                .build()

            val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            manager.notify(analysisId.hashCode(), notification)
        }
    }
}
