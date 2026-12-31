param(
  [ValidateSet("browser","test","minute","replica","powershell","lines","all","preview","preview-check")]
  [string]$Suite = "browser",
  [string]$Project = "E:\WEB\Khao Piyo Pro"
)
$ErrorActionPreference = 'Stop'
$qa = Join-Path $Project 'qa'
if ((Resolve-Path $qa).Drive.Name -ne 'E') { throw "Use the installation on E." }
$base = 'E:\WEB\KhaoPiyo-QA-Data'
$cache = Join-Path $base 'mongo'
$bin = Join-Path $cache 'mongod-8.0.12.exe'
$expected = 'BCEDFD096AF9C15F9C046AA83011F0D32B33D57C08A80426E87AFC70A0ABC67E'
$vars = @{
  TEMP="$base\temp"
  TMP="$base\temp"
  TMPDIR="$base\temp"
  MONGOMS_DOWNLOAD_DIR=$cache
  NODE_COMPILE_CACHE="$base\node"
  npm_config_cache="$base\npm"
  PLAYWRIGHT_BROWSERS_PATH="$base\browsers"
  KP_CHROME_CACHE="$base\chrome-cache"
}
foreach($path in $vars.Values){$null=New-Item -ItemType Directory -Force -Path $path}
if (!(Test-Path -LiteralPath $bin)) {
  $prior = Join-Path $qa 'node_modules\.cache\kp-mongo\mongod-8.0.12.exe'
  if ((Get-FileHash -LiteralPath $prior).Hash -ne $expected){throw "Check the local MongoDB test executable."}
  Copy-Item -LiteralPath $prior -Destination $bin
}
if ((Get-FileHash -LiteralPath $bin).Hash -ne $expected){throw "Unexpected test binary."}
$vars.MONGOMS_SYSTEM_BINARY=$bin
$vars.RAYON_NUM_THREADS='1'
$vars.GOMAXPROCS='1'
$vars.UV_THREADPOOL_SIZE='2'
$vars.NODE_OPTIONS='--max-old-space-size=160'
$priorVars=@{}
Push-Location $qa
try {
  foreach($key in $vars.Keys){
    $priorVars[$key]=[Environment]::GetEnvironmentVariable($key,'Process')
    [Environment]::SetEnvironmentVariable($key,$vars[$key],'Process')
  }
  $list=if($Suite -eq 'all'){'lines','test','replica','powershell','minute','browser'}else{$Suite}
  foreach($entry in $list){
    Write-Host "Running $entry with test storage in $base"
    if ($entry -eq 'lines'){node line-check.mjs}
    elseif ($entry -eq 'test'){
      node ../backend/tests/sender.js
      if ($LASTEXITCODE -ne 0){throw 'Sender check failed'}
      node ../backend/tests/integration.js
    }else{node ../backend/tests/integration.js "--$entry"}
    if ($LASTEXITCODE -ne 0){throw "Failed suite $entry"}
  }
  Write-Host "All requested checks passed."
} finally {
  Pop-Location
  foreach($key in $priorVars.Keys){[Environment]::SetEnvironmentVariable($key,$priorVars[$key],'Process')}
}
