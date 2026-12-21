package com.kanegame.kira;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;
import java.nio.charset.StandardCharsets;

public final class MainActivity extends Activity {
    private static final String START = "https://appassets.androidplatform.net/index.html";
    private WebView game;
    private ValueCallback<Uri[]> fileCallback;
    private String pendingSave;

    private void fullscreen() {
        getWindow().getDecorView().setSystemUiVisibility(5894);
    }
    @Override public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (focus) fullscreen();
    }
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        fullscreen();
        game = new WebView(this);
        game.setBackgroundColor(0xff193631);
        setContentView(game);
        WebSettings settings = game.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMediaPlaybackRequiresUserGesture(false);
        game.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                return !START.equals(req.getUrl().toString());
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
                Uri url=req.getUrl();
                if (!"https".equals(url.getScheme()) || !"appassets.androidplatform.net".equals(url.getAuthority()))
                    return new WebResourceResponse("text/plain","UTF-8",null);
                String path=url.getPath().substring(1);
                if (!path.matches("index[.]html|assets/packed/[a-f0-9]{24}[.]bin|data/vn-(portraits|rooms)-[123][.]json|assets/interiors/[a-zA-Z0-9_-]+[.]png"))
                    return new WebResourceResponse("text/plain","UTF-8",null);
                String type=path.endsWith(".html")?"text/html":path.endsWith(".json")?"application/json":path.endsWith(".png")?"image/png":"application/octet-stream";
                try {
                    return new WebResourceResponse(type,type.startsWith("text")?"UTF-8":null,getAssets().open(path));
                } catch(IOException ex) {return new WebResourceResponse(type,null,null);}
            }
        });
        game.setWebChromeClient(new WebChromeClient(){
            @Override public boolean onShowFileChooser(WebView view,ValueCallback<Uri[]> cb,FileChooserParams params){
                if(fileCallback!=null)fileCallback.onReceiveValue(null);
                fileCallback=cb;
                try {startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"),1);}
                catch(Exception ex){cb.onReceiveValue(null);fileCallback=null;}
                return true;
            }
        });
        game.addJavascriptInterface(new Backup(),"KiraBackup");
        game.loadUrl(START);
    }
    public final class Backup {
        @JavascriptInterface public void exportJson(final String json) {
            if(json==null || json.getBytes(StandardCharsets.UTF_8).length>2000000)return;
            runOnUiThread(()->{
                if(pendingSave!=null || !START.equals(game.getUrl()))return;
                pendingSave=json;
                try {startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE,"Kira-"+System.currentTimeMillis()+".json"),2);}
                catch(Exception ex){pendingSave=null;notice("백업 위치를 열 수 없습니다.");}
            });
        }
    }
    private void notice(String message){Toast.makeText(this,message,Toast.LENGTH_SHORT).show();}
    @Override protected void onActivityResult(int code,int result,Intent data){
        super.onActivityResult(code,result,data);
        Uri uri=result==RESULT_OK&&data!=null?data.getData():null;
        if(uri!=null&&!"content".equals(uri.getScheme()))uri=null;
        if(code==1&&fileCallback!=null){
            fileCallback.onReceiveValue(uri==null?null:new Uri[]{uri});fileCallback=null;
        }else if(code==2){
            String json=pendingSave;pendingSave=null;
            if(uri==null||json==null)return;
            final Uri dest=uri;
            new Thread(()->{
                try(OutputStream stream=getContentResolver().openOutputStream(dest,"wt")){
                    stream.write(json.getBytes(StandardCharsets.UTF_8));
                }catch(Exception ex){runOnUiThread(()->notice("백업에 실패했습니다."));return;}
                runOnUiThread(()->notice("저장 파일을 내보냈습니다."));
            }).start();
        }
    }
    @Override protected void onPause(){
        game.evaluateJavascript("window.dispatchEvent(new Event('kira-pause'))",null);
        game.onPause();super.onPause();
    }
    @Override protected void onResume(){super.onResume();game.onResume();fullscreen();}
    @Override protected void onDestroy(){game.destroy();super.onDestroy();}
}
