$ErrorActionPreference='Stop'
$root=Split-Path $PSScriptRoot
$env:JAVA_HOME='C:\Program Files\Android\Android Studio\jbr'
$env:Path="$env:JAVA_HOME\bin;$env:Path"
$sdk="$env:LOCALAPPDATA\Android\Sdk"
$tools="$sdk\build-tools\35.0.0"
$api="$sdk\platforms\android-35\android.jar"
$dir="$root\dist\apk"
$apk="$root\dist\Kira-1.0.0.apk"
$keys="$env:USERPROFILE\.android\kira-release"
function Check-Run { if ($LASTEXITCODE -ne 0) { throw "Build tool exit $LASTEXITCODE" } }
New-Item -ItemType Directory -Force "$dir\classes",$keys |Out-Null
Push-Location $root
try {
 node tools/build.cjs; Check-Run
 node tools/check-assets.cjs; Check-Run
 & "$tools\aapt.exe" package -f -M android/AndroidManifest.xml -S android/res -I $api -A dist/web -0 bin -F "$dir\base.apk"; Check-Run
 javac -encoding UTF-8 --release 8 -cp $api -d "$dir\classes" android/MainActivity.java; Check-Run
 jar cf "$dir\game.jar" -C "$dir\classes" .; Check-Run
 & "$tools\d8.bat" --release --min-api 26 --lib $api --output $dir "$dir\game.jar"; Check-Run
 Push-Location $dir
 try { & "$tools\aapt.exe" add base.apk classes.dex; Check-Run } finally { Pop-Location }
 & "$tools\zipalign.exe" -f 4 "$dir\base.apk" "$dir\aligned.apk"; Check-Run
 $store="$keys\kira.p12"
 $pass="$keys\password.dpapi"
 if(!(Test-Path $store)){
  if(!(Test-Path $pass)){
   $bytes=New-Object byte[] 36
   [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
   ConvertTo-SecureString ([Convert]::ToBase64String($bytes)) -AsPlainText -Force | ConvertFrom-SecureString | Set-Content $pass
  }
  $env:KIRA_APK_PW=[System.Net.NetworkCredential]::new('',(Get-Content $pass|ConvertTo-SecureString)).Password
  keytool -genkeypair -alias kira -keystore $store -storetype PKCS12 -storepass:env KIRA_APK_PW -keyalg RSA -keysize 3072 -validity 15000 -dname "CN=Kira Workshop,O=Kane Game"; Check-Run
 }
 $env:KIRA_APK_PW=[System.Net.NetworkCredential]::new('',(Get-Content $pass|ConvertTo-SecureString)).Password
 & "$tools\apksigner.bat" sign --ks $store --ks-pass env:KIRA_APK_PW --out $apk "$dir\aligned.apk"; Check-Run
 & "$tools\apksigner.bat" verify --verbose $apk; Check-Run
 & "$tools\zipalign.exe" -c 4 $apk; Check-Run
 Get-Item $apk|Select-Object Length
}finally { Remove-Item Env:KIRA_APK_PW -ErrorAction SilentlyContinue; Pop-Location }
