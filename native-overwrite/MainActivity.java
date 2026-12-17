package com.guangying.camp;

import android.Manifest;
import android.content.pm.PackageManager;
import android.os.Bundle;

import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;

import com.getcapacitor.BridgeActivity;

/**
 * 光影训练营 - Android 主 Activity
 * Capacitor 默认使用 https://localhost 作为 WebView 源（安全上下文），
 * 因此页面里的 navigator.mediaDevices.getUserMedia() 可以正常调用摄像头。
 * 这里额外在系统层申请 CAMERA 危险权限（Android 6.0+ 必需）。
 */
public class MainActivity extends BridgeActivity {
    private static final int CAMERA_REQ = 1001;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        requestCameraPermission();
    }

    private void requestCameraPermission() {
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA)
                != PackageManager.PERMISSION_GRANTED) {
            ActivityCompat.requestPermissions(
                    this,
                    new String[]{Manifest.permission.CAMERA},
                    CAMERA_REQ
            );
        }
    }
}
