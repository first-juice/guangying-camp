package com.guangying.camp;

import android.Manifest;
import android.content.pm.PackageManager;
import android.os.Bundle;
import android.webkit.WebView;
import androidx.activity.OnBackPressedCallback;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import com.getcapacitor.BridgeActivity;

/**
 * 光影训练营 - Android 主 Activity
 *
 * 1. 申请 CAMERA 危险权限（Android 6.0+）。
 * 2. 接管系统返回键 / 手势返回：
 *    网页使用 History API 维护“首页 → 关卡 → 拍摄 → 结果”和弹层状态。
 *    当 WebView 还能后退时交给 WebView 触发 popstate，由前端逐级关闭弹层/返回页面；
 *    已经位于首页根记录时再退出 Activity。
 */
public class MainActivity extends BridgeActivity {
    private static final int CAMERA_REQ = 1001;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        requestCameraPermission();
        bindWebBackNavigation();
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

    private void bindWebBackNavigation() {
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                WebView webView = (bridge != null) ? bridge.getWebView() : null;
                if (webView != null && webView.canGoBack()) {
                    webView.goBack();
                    return;
                }
                // 首页根状态：交还系统默认行为并结束当前 Activity
                setEnabled(false);
                getOnBackPressedDispatcher().onBackPressed();
            }
        });
    }
}
