param(
  [Parameter(Mandatory)][string]$StartUrl,
  [string]$Jdk = $env:JAVA_HOME,
  [string]$Platform = "$env:ANDROID_HOME\platforms\android-35",
  [string]$Tools = "$env:ANDROID_HOME\build-tools\35.0.0"
)
$ErrorActionPreference = 'Stop'
$uri = [Uri]$StartUrl
if (!$uri.IsAbsoluteUri -or $uri.UserInfo -or $uri.Fragment) { throw 'StartUrl must be an absolute URL without credentials or fragments.' }
$local = $uri.Scheme -eq 'http' -and $uri.HostNameType -eq 'IPv4' -and $uri.Host -match '^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)'
if (!$local -and $uri.Scheme -ne 'https') { throw 'Use HTTPS or a local Wi-Fi test IP.' }
$root = (Resolve-Path "$PSScriptRoot\..\..").Path
$build = Join-Path $root 'build\mobile'
$out = Join-Path $build ([guid]::NewGuid().ToString('N'))
$null = New-Item -ItemType Directory -Force -Path "$out\classes","$out\dex","$out\res\drawable","$out\res\xml"
$env:JAVA_HOME = (Resolve-Path $Jdk).Path
$env:Path = "$env:JAVA_HOME\bin;$env:Path"
$android = (Resolve-Path "$Platform\android.jar").Path
$bin = (Resolve-Path $Tools).Path
function Invoke-BuildTool([string]$File, [string[]]$Arguments) {
  & $File @Arguments
  if ($LASTEXITCODE -ne 0) { throw "$File failed ($LASTEXITCODE)" }
}

Copy-Item "$PSScriptRoot\res\drawable\sayr.xml" "$out\res\drawable"
$manifest = Get-Content "$PSScriptRoot\AndroidManifest.xml" -Raw
if ($local) {
  $manifest = $manifest.Replace('android:usesCleartextTraffic="false"', 'android:networkSecurityConfig="@xml/lan"').Replace('package="uz.sayr.app"', 'package="uz.sayr.preview"').Replace('android:label="SAYR"','android:label="SAYR Test"')
  $xml = '<network-security-config><base-config cleartextTrafficPermitted="false"/><domain-config cleartextTrafficPermitted="true"><domain>' + $uri.Host + '</domain></domain-config></network-security-config>'
  [IO.File]::WriteAllText("$out\res\xml\lan.xml",$xml)
}
[IO.File]::WriteAllText("$out\AndroidManifest.xml",$manifest)
$javaUrl = $uri.AbsoluteUri.Replace('\','\\').Replace('"','\"')
[IO.File]::WriteAllText("$out\BuildSettings.java",'package uz.sayr.app; final class BuildSettings { static final String START_URL = "' + $javaUrl + '"; }')
Invoke-BuildTool "$bin\aapt2.exe" @('compile','--dir',"$out\res",'-o',"$out\res.zip")
Invoke-BuildTool "$bin\aapt2.exe" @('link','-I',$android,'--manifest',"$out\AndroidManifest.xml",'-o',"$out\unsigned.apk","$out\res.zip")
$sources = (Get-ChildItem "$PSScriptRoot\src" -Recurse -Filter '*.java').FullName
Invoke-BuildTool 'javac.exe' (@('-encoding','UTF-8','--release','8','-cp',$android,'-d',"$out\classes","$out\BuildSettings.java") + $sources)
Invoke-BuildTool 'javac.exe' @('--release','8','-cp',"$out\classes",'-d',"$out\test","$PSScriptRoot\test\MapPointTest.java")
Invoke-BuildTool 'java.exe' @('-cp',"$out\classes;$out\test",'uz.sayr.app.MapPointTest')
Invoke-BuildTool 'jar.exe' @('cf',"$out\classes.jar",'-C',"$out\classes",'.')
Invoke-BuildTool 'java.exe' @('-cp',"$bin\lib\d8.jar",'com.android.tools.r8.D8','--min-api','26','--lib',$android,'--output',"$out\dex","$out\classes.jar")
Invoke-BuildTool 'jar.exe' @('uf',"$out\unsigned.apk",'-C',"$out\dex",'classes.dex')
Invoke-BuildTool "$bin\zipalign.exe" @('-f','4',"$out\unsigned.apk","$out\aligned.apk")
$key = "$build\debug.keystore"
if (!(Test-Path -LiteralPath $key)) {
  Invoke-BuildTool 'keytool.exe' @('-genkeypair','-keystore',$key,'-alias','androiddebugkey','-storepass','android','-keypass','android','-keyalg','RSA','-keysize','2048','-validity','3650','-dname','CN=SAYR Local Test')
}
$apk = "$build\SAYR-test.apk"
Invoke-BuildTool 'java.exe' @('-jar',"$bin\lib\apksigner.jar",'sign','--ks',$key,'--ks-pass','pass:android','--out',$apk,"$out\aligned.apk")
Invoke-BuildTool 'java.exe' @('-jar',"$bin\lib\apksigner.jar",'verify','--verbose',$apk)
Get-FileHash $apk
