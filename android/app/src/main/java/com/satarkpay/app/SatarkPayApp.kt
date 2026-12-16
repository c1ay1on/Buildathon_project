package com.satarkpay.app

import android.app.Application
import com.satarkpay.app.di.AppContainer
import com.satarkpay.app.service.SatarkFirebaseMessagingService

class SatarkPayApp : Application() {
    lateinit var container: AppContainer
        private set

    override fun onCreate() {
        super.onCreate()
        container = AppContainer(this)
        container.onAppStart()
        SatarkFirebaseMessagingService.ensureChannel(this)
    }
}
