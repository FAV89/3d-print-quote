package com.fav89.printquote;
import android.provider.Settings;
import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.os.Environment;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.util.Base64;
import android.webkit.DownloadListener;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;

public class MainActivity extends Activity {

    private WebView wv;
    private ValueCallback<Uri[]> filePathCallback;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        wv = new WebView(this);
        setContentView(wv);

        WebSettings s = wv.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);

        wv.addJavascriptInterface(new AndroidBridge(), "AndroidApp");

       wv.setWebViewClient(new WebViewClient() {

    @Override
    public void onPageFinished(WebView view, String url) {
        super.onPageFinished(view, url);

        String androidId =
                Settings.Secure.getString(
                        getContentResolver(),
                        Settings.Secure.ANDROID_ID
                );

        view.evaluateJavascript(
                "window.NATIVE_DEVICE_ID='" +
                        androidId +
                        "';",
                null
        );
    }

    @Override
    public boolean shouldOverrideUrlLoading(
            WebView view,
            WebResourceRequest request) {

        String url = request.getUrl().toString();

        if (url.startsWith("http://") ||
                url.startsWith("https://")) {

            Intent intent =
                    new Intent(
                            Intent.ACTION_VIEW,
                            Uri.parse(url)
                    );

            startActivity(intent);
            return true;
        }

        return false;
    }

    @Override
    public boolean shouldOverrideUrlLoading(
            WebView view,
            String url) {

        if (url.startsWith("http://") ||
                url.startsWith("https://")) {

            Intent intent =
                    new Intent(
                            Intent.ACTION_VIEW,
                            Uri.parse(url)
                    );

            startActivity(intent);
            return true;
        }

        return false;
    }
});


            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                if (url.startsWith("http://") || url.startsWith("https://")) {
                    Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
                    startActivity(intent);
                    return true;
                }
                return false;
            }
        });
wv.setWebChromeClient(
    new WebChromeClient() {

        @Override
        public boolean onShowFileChooser(
                WebView webView,
                ValueCallback<Uri[]> filePathCallback,
                FileChooserParams fileChooserParams) {

            MainActivity.this.filePathCallback =
                    filePathCallback;

            Intent intent =
        new Intent(Intent.ACTION_OPEN_DOCUMENT);

intent.addCategory(
        Intent.CATEGORY_OPENABLE
);

intent.setType("*/*");

startActivityForResult(
        intent,
        1001
);


            return true;
        }
    }
);
        wv.setDownloadListener(new DownloadListener() {
            @Override
            public void onDownloadStart(String url, String userAgent, String contentDisposition, String mimetype, long contentLength) {
                Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
                startActivity(intent);
            }
        });

        wv.loadUrl("file:///android_asset/index.html");
    }

    @Override
protected void onActivityResult(
        int requestCode,
        int resultCode,
        Intent data) {

    super.onActivityResult(
            requestCode,
            resultCode,
            data
    );

    if (requestCode == 1001) {

        if (filePathCallback == null)
            return;

        Uri[] results = null;

        if (resultCode == RESULT_OK &&
                data != null &&
                data.getData() != null) {

            results = new Uri[]{
                    data.getData()
            };
        }

        filePathCallback.onReceiveValue(
                results
        );

        filePathCallback = null;
    }
}
    public class AndroidBridge {
        @JavascriptInterface
        public void printPage() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    PrintManager printManager = (PrintManager) getSystemService(Context.PRINT_SERVICE);
                    if (printManager != null) {
                        PrintDocumentAdapter adapter = wv.createPrintDocumentAdapter("3D Print Quote");
                        printManager.print("3D_Print_Quote", adapter, new PrintAttributes.Builder().build());
                    }
                }
            });
        }
        @JavascriptInterface
        public void showToast(final String msg) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    Toast.makeText(MainActivity.this, msg, Toast.LENGTH_SHORT).show();
                }
            });
        }

        @JavascriptInterface
        public void saveTextFile(final String filename, final String content) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        File downloads = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
                        if (!downloads.exists()) {
                            downloads.mkdirs();
                        }
                        File outFile = new File(downloads, filename);
                        FileOutputStream fos = new FileOutputStream(outFile);
                        fos.write(content.getBytes("UTF-8"));
                        fos.flush();
                        fos.close();
                        Toast.makeText(MainActivity.this, "Salvat în Downloads: " + filename, Toast.LENGTH_SHORT).show();
                    } catch (IOException e) {
                        Toast.makeText(MainActivity.this, "Eroare la salvare: " + e.getMessage(), Toast.LENGTH_LONG).show();
                    }
                }
            });
        }

        @JavascriptInterface
        public void saveBase64File(final String filename, final String base64Data) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        String cleanBase64 = base64Data.contains(",")
                                ? base64Data.substring(base64Data.indexOf(",") + 1)
                                : base64Data;
                        byte[] bytes = Base64.decode(cleanBase64, Base64.DEFAULT);
                        File downloads = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
                        if (!downloads.exists()) {
                            downloads.mkdirs();
                        }
                        File outFile = new File(downloads, filename);
                        FileOutputStream fos = new FileOutputStream(outFile);
                        fos.write(bytes);
                        fos.flush();
                        fos.close();
                        Toast.makeText(MainActivity.this, "Salvat în Downloads: " + filename, Toast.LENGTH_SHORT).show();
                    } catch (Exception e) {
                        Toast.makeText(MainActivity.this, "Eroare la salvare: " + e.getMessage(), Toast.LENGTH_LONG).show();
                    }
                }
            });
        }
    }
}
