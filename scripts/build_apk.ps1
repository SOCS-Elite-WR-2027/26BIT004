$ErrorActionPreference = "Stop"

$Root = Split-Path -Parent $PSScriptRoot
$AndroidDir = Join-Path $Root "android"
$BuildDir = Join-Path $Root "build\apk-work"
$ApkOutDir = Join-Path $Root "apk"
$ApkOut = Join-Path $ApkOutDir "Connecta.apk"

$JdkBin = "C:\Users\a17ks\tools\jdk17\bin"
$SdkDir = "C:\Users\a17ks\android-sdk"
$BuildTools = Join-Path $SdkDir "build-tools\34.0.0"
$AndroidJar = Join-Path $SdkDir "platforms\android-34\android.jar"

$Javac = Join-Path $JdkBin "javac.exe"
$Keytool = Join-Path $JdkBin "keytool.exe"
$Aapt2 = Join-Path $BuildTools "aapt2.exe"
$D8 = Join-Path $BuildTools "d8.bat"
$Zipalign = Join-Path $BuildTools "zipalign.exe"
$Apksigner = Join-Path $BuildTools "apksigner.bat"

$KeystorePath = Join-Path $env:USERPROFILE ".android\connecta-release.jks"
$KeyAlias = "connecta"
$StorePass = "Connecta@2026"

$env:JAVA_HOME = "C:\Users\a17ks\tools\jdk17"
$env:PATH = "$JdkBin;$BuildTools;$env:PATH"

if (Test-Path $BuildDir) { Remove-Item -Recurse -Force $BuildDir }
New-Item -ItemType Directory -Force -Path $BuildDir, "$BuildDir\gen", "$BuildDir\classes", "$BuildDir\dex", "$BuildDir\assets\www", $ApkOutDir | Out-Null

# 1. Copy Connecta web app assets into staging directory
Copy-Item (Join-Path $Root "index.html") "$BuildDir\assets\www\index.html" -Force
Copy-Item -Recurse (Join-Path $Root "css") "$BuildDir\assets\www\css" -Force
Copy-Item -Recurse (Join-Path $Root "js") "$BuildDir\assets\www\js" -Force
Copy-Item -Recurse (Join-Path $Root "assets") "$BuildDir\assets\www\assets" -Force

# 2. Compile Android resources with aapt2
$CompiledZip = Join-Path $BuildDir "res.zip"
& $Aapt2 compile --dir (Join-Path $AndroidDir "res") -o $CompiledZip

# 3. Link resources + manifest into base APK (do NOT pass -A on Windows because aapt2 emits '\' in asset paths)
$UnsignedApk = Join-Path $BuildDir "unsigned.apk"
& $Aapt2 link `
  -I $AndroidJar `
  --manifest (Join-Path $AndroidDir "AndroidManifest.xml") `
  -o $UnsignedApk `
  --java (Join-Path $BuildDir "gen") `
  $CompiledZip

# 4. Compile Java sources (MainActivity + R.java)
$JavaFiles = Get-ChildItem -Recurse -Filter "*.java" -Path (Join-Path $AndroidDir "src"), (Join-Path $BuildDir "gen") | ForEach-Object { $_.FullName }
& $Javac -source 1.8 -target 1.8 -bootclasspath $AndroidJar -classpath $AndroidJar -d (Join-Path $BuildDir "classes") $JavaFiles

# 5. Convert class files to classes.dex with d8
$ClassFiles = Get-ChildItem -Recurse -Filter "*.class" -Path (Join-Path $BuildDir "classes") | ForEach-Object { $_.FullName }
& $D8 --lib $AndroidJar --output (Join-Path $BuildDir "dex") $ClassFiles

# 6. Pack classes.dex and assets/www/* with strict POSIX forward slashes ('/')
$PackScript = @'
import pathlib, sys, zipfile

apk_path = pathlib.Path(sys.argv[1])
dex_path = pathlib.Path(sys.argv[2])
assets_root = pathlib.Path(sys.argv[3])

with zipfile.ZipFile(apk_path, "a") as zf:
    zf.write(dex_path, "classes.dex", compress_type=zipfile.ZIP_DEFLATED)
    for file_path in sorted(assets_root.rglob("*")):
        if file_path.is_file():
            rel = file_path.relative_to(assets_root).as_posix()
            arcname = f"assets/{rel}"
            zf.write(file_path, arcname, compress_type=zipfile.ZIP_STORED)
'@
$PackScriptPath = Join-Path $BuildDir "pack_apk.py"
Set-Content -Path $PackScriptPath -Value $PackScript -Encoding UTF8
& python $PackScriptPath $UnsignedApk (Join-Path $BuildDir "dex\classes.dex") (Join-Path $BuildDir "assets")

# 7. Align APK
$AlignedApk = Join-Path $BuildDir "aligned.apk"
& $Zipalign -f -p 4 $UnsignedApk $AlignedApk

# 8. Create release keystore outside repo if not present
if (-not (Test-Path $KeystorePath)) {
  New-Item -ItemType Directory -Force -Path (Split-Path -Parent $KeystorePath) | Out-Null
  & $Keytool -genkeypair -v `
    -keystore $KeystorePath `
    -alias $KeyAlias `
    -keyalg RSA -keysize 2048 -validity 10000 `
    -storepass $StorePass -keypass $StorePass `
    -dname "CN=Connecta Local Community, OU=26BIT004, O=Connecta, L=Coimbatore, S=TN, C=IN"
}

# 9. Sign APK with apksigner (v1 + v2 + v3)
& $Apksigner sign `
  --ks $KeystorePath `
  --ks-key-alias $KeyAlias `
  --ks-pass "pass:$StorePass" `
  --key-pass "pass:$StorePass" `
  --out $ApkOut `
  $AlignedApk

# 10. Verify signed APK and assert zero backslashes in ZIP entries
& $Apksigner verify --verbose --print-certs $ApkOut

$Jar = Join-Path $JdkBin "jar.exe"
$Entries = & $Jar tf $ApkOut
$BadEntries = $Entries | Where-Object { $_ -match '\\' }
if ($BadEntries) {
  throw "APK contains invalid backslash paths: $($BadEntries -join ', ')"
}

$Info = Get-Item $ApkOut
Write-Output "`nSUCCESS: Signed release APK saved at $($Info.FullName) ($($Info.Length) bytes)"
